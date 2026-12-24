"""Compare every captured and decoded video frame with the live game art."""
import base64
from io import BytesIO
from imageio_ffmpeg import read_frames
import numpy as np
from PIL import Image

# Read the drawing separately from Chrome's composited page. At the end, sample
# the visible crop of the viewer instead of the board behind the dialog.
GET_REFERENCE = """() => {
  const dialog = document.querySelector('#viewer').open;
  const image = document.querySelector(dialog ? '#large' : '#painting');
  const bounds = image.getBoundingClientRect();
  const crop = dialog ? document.querySelector('#frame').getBoundingClientRect() : bounds;
  let small = window.recordProbe;
  if (!small) {
    small = window.recordProbe = document.createElement('canvas');
    small.width = 54;
    small.height = 62;
  }
  const g = small.getContext('2d', {willReadFrequently: true});
  g.clearRect(0,0,54,62);
  g.imageSmoothingQuality = 'high';
  const x = image.width / bounds.width, y = image.height / bounds.height;
  g.drawImage(image, (crop.x-bounds.x)*x, (crop.y-bounds.y)*y,
              crop.width*x, crop.height*y, 0,0,54,62);
  const rgba = g.getImageData(0,0,54,62).data;
  const rect = [crop.left,crop.top,crop.right,crop.bottom];
  return [btoa(String.fromCharCode(...rgba)), rect, dialog ? 'zoom' : workshop.inspect().phase];
}"""


class MovieAudit:
    def __init__(self, viewport, fps):
        self.width, self.height = viewport['width'], viewport['height']
        self.fps = fps
        self.refs = []
        self.retries = 0

    @staticmethod
    def reference(js):
        data, rect, phase = js(GET_REFERENCE)
        ref = np.frombuffer(base64.b64decode(data), dtype=np.uint8).reshape(62, 54, 4)
        # The linen under the transparent pixels is drawn via CSS.
        mask = ref[:, :, 3] > 250
        mask[:4, :] = mask[-6:, :] = False
        mask[:, :4] = mask[:, -4:] = False
        if mask.sum() < 340:
            raise ValueError(f'Empty canvas during {phase}')
        return rect, phase, mask, ref[:, :, :3][mask].astype(np.int16)

    def error(self, frame, reference):
        rect, phase, mask, expected = reference
        scale = frame.width / self.width
        if frame.height != self.height * scale:
            raise ValueError(f'Unexpected frame size {frame.size}')
        box = tuple(round(val * scale) for val in rect)
        board = frame.crop(box).resize((54, 62), Image.Resampling.BOX)
        seen = np.asarray(board)[mask]
        delta = float(np.mean(np.abs(seen - expected)))
        # Plain fabric has very low contrast in the middle of the board.
        green = np.asarray(board)[7:-7, 6:-6, 1]
        if green.std() < 11 or np.mean(green < 178) < .009:
            raise ValueError(f'No board in {phase} frame')
        if delta > 10:
            raise ValueError(f'Canvas mismatch in {phase} (mean error {delta:.2f})')
        return delta

    def capture(self, js, grab):
        # Do not advance game time on a retry or repeat the previous frame.
        for attempt in range(5):
            try:
                reference = self.reference(js)
                jpeg = grab()
                with Image.open(BytesIO(jpeg)) as frame:
                    if frame.size != (self.width*2, self.height*2):
                        raise ValueError(f'Unexpected device scale {frame.size}')
                    self.error(frame, reference)
                self.refs.append(reference)
                return jpeg
            except ValueError as exc:
                self.retries += 1
                if attempt == 4:
                    raise RuntimeError(f'Capture failed at frame {len(self.refs)}') from exc
                print(f'Retry frame {len(self.refs)}: {exc}', flush=True)

    def verify(self, path):
        # Compare decoded frames in display order, after final muxing.
        clip = read_frames(str(path), pix_fmt='rgb24',
                           output_params=['-vf', f'scale={self.width}:{self.height}:flags=area'])
        errors = []
        try:
            meta = next(clip)
            if (tuple(meta['source_size']) != (self.width*2, self.height*2) or
                    abs(meta['fps']-self.fps) > .001):
                raise ValueError(f'Incorrect movie format: {meta}')
            for no, rgb in enumerate(clip):
                if no >= len(self.refs):
                    raise ValueError('Movie has extra frames')
                frame = Image.frombytes('RGB', (self.width, self.height), rgb)
                try:
                    errors.append(self.error(frame, self.refs[no]))
                except ValueError as exc:
                    raise ValueError(f'Decoded frame {no}: {exc}') from exc
        finally:
            clip.close()
        if not errors or len(errors) != len(self.refs):
            raise ValueError(f'Expected {len(self.refs)} frames, decoded {len(errors)}')
        print(f'Checked {len(errors)} decoded frames against live art, '
              f'maximum mean error {max(errors):.2f}/255, capture retries {self.retries}', flush=True)
