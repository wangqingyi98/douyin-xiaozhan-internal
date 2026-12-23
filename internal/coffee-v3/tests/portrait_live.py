"""Offline Chrome regression for live portrait pours.

python tests/portrait_live.py GAME.html [DIRECTORY_FOR_FRAMES]
Touch input goes through Chrome, never through synthetic JS events or game
callbacks. The probe reads the live colour field and the painted #cup surface.
A screenshot alone could mistake a moving pointer or a guide for fresh milk.
"""
from math import hypot
from pathlib import Path
import argparse
import json
import struct

from playwright.sync_api import sync_playwright


PROBE = r"""() => {
  const frames = new Map(), events = [];
  const display = document.querySelector('#cup');
  const tmp = document.createElement('canvas');
  tmp.width = tmp.height = N;
  const g = tmp.getContext('2d', {willReadFrequently: true});
  for (const type of ['pointerdown','pointermove','pointerup']) {
    display.addEventListener(type, e => events.push([type, e.pointerType, e.isTrusted]), true);
  }

  // Put the on-screen cup, 1000px photo and magnified view on the same grid.
  function record(key, src = display, scale = display.width / 500,
                  x = 239 * scale, y = 370 * scale) {
    g.clearRect(0, 0, N, N);
    const radius = R * scale;
    g.drawImage(src,x-radius,y-radius,radius*2,radius*2,0,0,N,N);
    frames.set(key,{dye:color.slice(),ink:trail.slice(),pic:g.getImageData(0,0,N,N).data,
                    tip:{x:pos.x,y:pos.y}});
    return {index:strokeIndex,traced,done,waitingLift,up:pointer===null,
            served:done && !$('results').hidden,finite:color.every(Number.isFinite)};
  }
  function compare(first, second, path=[], remote=false) {
    const a = frames.get(first), b = frames.get(second);
    let area=0,dye=0,ink=0,changed=0,sum=0,coincident=0,hits=0;
    const wet = new Uint8Array(N*N);
    for(let y=0; y<N; y++)for(let x=0; x<N; x++) {
      const u=x-C,v=y-C,k=x+y*N,j=4*k;
      if(u*u+v*v>(C-7)**2)continue;
      // On a held stroke the steel jug extends up and right from the tip.
      // Exclude it and the short remaining stroke, but keep the rest of the cup.
      if(remote && ((u>a.tip.x-20 && v<a.tip.y+20) ||
         ((u-a.tip.x)**2+(v-a.tip.y)**2<38**2))) continue;
      const rgb=(Math.abs(a.pic[j]-b.pic[j])+Math.abs(a.pic[j+1]-b.pic[j+1])+
                 Math.abs(a.pic[j+2]-b.pic[j+2]))/3;
      const d=Math.abs(a.dye[k]-b.dye[k]);
      area++;
      if(d>1e-6)dye++;
      if(a.ink[k]!==b.ink[k])ink++;
      if(rgb>12)changed++;
      if(d>.025 && rgb>8){wet[k]=1;coincident++}
      sum+=rgb;
    }
    // Require changes along the path itself, including tiny eyelash strokes.
    for(const q of path) {
      const x=Math.round(C+q.x),y=Math.round(C+q.y);
      let hit=false;
      for(let j=-9;j<=9&&!hit;j++)for(let i=-9;i<=9;i++) {
        if(i*i+j*j<=81 && wet[x+i+(y+j)*N]){hit=true;break}
      }
      if(hit)hits++;
    }
    return {area,dye,ink,coincident,rgbMean:sum/area,changed:changed/area,
            coverage:hits/Math.max(1,path.length)};
  }
  window.portraitTest = {
    record, compare,
    zoom(key) {
      const c=$('closeView');
      record(key,c,c.width/310,c.width/2,c.height/2);
    },
    async photo() {
      const image=new Image();
      image.src=$('save').href;
      await image.decode();
      record('png',image,2,478,500);
      return compare('served','png');
    },
    realStroke() {
      const group=events.splice(0);
      return group[0]?.[0]==='pointerdown' && group.at(-1)?.[0]==='pointerup' &&
        group.some(e=>e[0]==='pointermove') &&
        group.every(e=>e[1]==='touch' && e[2]);
    }
  };
}"""


def exercise(browser, source, query, output):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True,
                            is_mobile=True, offline=True, accept_downloads=True)
    page.set_default_timeout(19000)
    errors, failures = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda req: errors.append(req.url[:100])
            if req.url.startswith(("http:", "https:")) else None)
    js = page.evaluate
    page.clock.install()
    page.goto(source)
    page.wait_for_function("ready")
    page.clock.pause_at(js("new Date(Date.now()+400).toISOString()"))
    cdp = page.context.new_cdp_session(page)
    page.locator("#roles").tap()
    page.fill("#roleQuery", query)
    page.locator("#roleGrid button").first.tap()
    page.wait_for_function("isRole() && !!portraitPath && !done && !strokeIndex")
    page.locator("#roleMenu").wait_for(state="hidden")
    js(PROBE)
    box = page.locator("#cup").bounding_box()
    paths = js("strokes.map(s=>s.path)")
    assert 22 <= len(paths) <= 44 and all(len(line) >= 6 for line in paths)
    report = {"name": js("designName"), "strokes": [], "late": [], "failures": failures}

    def check(ok, reason):
        if not ok:
            failures.append(reason)
            print(query, "FAIL", reason, flush=True)

    def shot(key):
        if output:
            page.screenshot(path=output / f"{query}-{key}.png")

    def snap(key):
        state = js("k=>portraitTest.record(k)", key)
        assert state["finite"], state
        return state

    def delta(a, b, line=(), remote=False):
        return js("args=>portraitTest.compare(...args)", [a, b, line, remote])

    def touch(kind, at=None):
        points = []
        if at is not None:
            x = box["x"] + (239 + .9 * at["x"]) * box["width"] / 500
            y = box["y"] + (370 + .9 * at["y"]) * box["height"] / 620
            points.append(dict(x=x, y=y, id=1, radiusX=2, radiusY=2, force=.6))
        cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": points})

    def drag(line):
        for q in line[2:-1:3] + [line[-1]]:
            touch("Move", q)
            page.clock.fast_forward(24)

    def release():
        touch("End")
        assert js("portraitTest.realStroke()"), "expected trusted Chrome touch events"

    snap("blank")
    first = paths[0]
    touch("Start", first[0])
    drag(first[:len(first)//2])
    release()
    partial = snap("partial")
    assert 0 < partial["traced"] < len(first)-1 and partial["up"] and not partial["done"]
    assert delta("blank", "partial")["coincident"] > 10
    page.clock.run_for(170)
    assert js("traced") == partial["traced"]
    page.locator("#undo").tap()
    cleared = snap("undo")
    undo = delta("blank", "undo")
    check(not cleared["index"] and not cleared["traced"] and not cleared["done"] and
          not undo["dye"] and not undo["ink"] and undo["rgbMean"] < .1,
          f"partial undo did not restore the original cup: {undo}")

    # Deliberately draw inside the cup, far from the active gold ring.
    x, y = max([(92, 42), (-92, -42), (-42, 92), (42, -92)],
               key=lambda p: hypot(p[0]-first[0]["x"], p[1]-first[0]["y"]))
    touch("Start", dict(x=x, y=y))
    drag([dict(x=x+i, y=y+i) for i in range(15)])
    release()
    miss = snap("miss")
    off = delta("undo", "miss")
    check(not miss["index"] and not miss["traced"] and not miss["done"] and
          not off["dye"] and not off["ink"] and js("$('undo').disabled"),
          f"a missed start created ink or advanced the guide: {off}")
    shot("start")

    for n, line in enumerate(paths):
        number = n + 1
        last = number == len(paths)
        assert js("strokeIndex") == n and js("portraitPath") == line
        snap("before")
        touch("Start", line[0])
        middle = max(2, (len(line)-1)//2)
        drag(line[:middle+1])
        held = snap("held")
        live = delta("before", "held", line[:middle+1])
        check(held["traced"] > 0 and not held["up"] and not held["done"] and
              live["coverage"] >= .45 and live["coincident"] >= 6,
              f"stroke {number} no local change while held: {live}")
        if last:
            shot("last-held")
        drag(line[middle:])
        release()
        end = snap("after")
        stroke = delta("before", "after", line)
        check(stroke["coverage"] >= .55 and stroke["coincident"] >= 10,
              f"stroke {number} not visible along the player's path: {stroke}")
        report["strokes"].append(dict(number=number, live=live, end=stroke))
        if not last:
            assert end["index"] == number and not end["traced"] and not end["done"], end
            if number in (1,3,6,12,16,21,28,34):shot(f"stroke-{number}")
            continue

        # No extra animation frame or timer is allowed to supply the portrait.
        check(end["served"] and end["up"], f"not served on final lift: {end}")
        shot("release")
        remote = report["remote"] = delta("held", "after", remote=True)
        check(remote["area"] > 16000 and remote["changed"] < .045 and
              remote["rgbMean"] < 2.5, f"unrelated areas changed at release: {remote}")

    elapsed = 0
    for ms in [120, 420, 1100, 1700]:
        page.clock.run_for(ms-elapsed)
        elapsed = ms
        state = snap("served")
        late = delta("after", "served")
        report["late"].append(dict(ms=ms, **late))
        check(state["served"] and not late["dye"] and not late["ink"] and
              late["changed"] < .002 and late["rgbMean"] < .15,
              f"timed change at {ms} ms: {late}")
    shot("served")

    page.locator("#inspect").tap()
    for button, key in [("rawCup", "raw"), ("finishedCup", "ref"), ("rawCup", "again")]:
        control = page.locator("#" + button)
        control.tap()
        assert control.get_attribute("aria-pressed") == "true"
        js("k=>portraitTest.zoom(k)", key)
        if key != "again":
            shot(key)
    assert delta("raw", "again")["rgbMean"] < .1, "the same view should be reproducible"
    views = report["views"] = delta("raw", "ref")
    check(views["changed"] > .005, f"reference and player's cup look identical: {views}")
    page.locator("#closeCup").tap()
    page.clock.resume()
    page.wait_for_function("$('save').href.startsWith('blob:')")
    with page.expect_download() as event:
        page.locator("#save").tap()
    data = event.value.path().read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n" and struct.unpack(">II", data[16:24]) == (1000, 1000)
    if output:
        (output / f"{query}-saved.png").write_bytes(data)
    photo = report["photo"] = js("portraitTest.photo()")
    check(photo["rgbMean"] < 5 and photo["changed"] < .10,
          f"downloaded photo differs from the served surface: {photo}")
    page.locator("#reset").tap()
    reset = snap("reset")
    clear = delta("blank", "reset")
    check(not reset["done"] and not reset["index"] and not reset["traced"] and
          not clear["dye"] and not clear["ink"] and clear["rgbMean"] < .1 and
          js("portraitPath") == first, f"reset changed the starting cup: {clear}")
    assert not errors, errors
    page.close()
    if output:
        (output / f"{query}-report.json").write_text(
            json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(query, len(paths), "strokes, minimum live coverage",
          round(min(s["live"]["coverage"] for s in report["strokes"]), 3),
          "remote changed", round(report["remote"]["changed"], 4),
          "failures", len(failures), flush=True)
    return failures


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path)
    parser.add_argument("output", type=Path, nargs="?")
    args = parser.parse_args()
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
    source = args.game.resolve(strict=True).as_uri()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        failures = []
        for name in ("芙宁娜", "105325"):
            failures.extend(exercise(browser, source, name, args.output))
        browser.close()
    if failures:
        raise SystemExit(f"{len(failures)} live portrait checks failed")
    print("Live pours, undo, invalid starts, immediate serve, stable details, inspector and PNG OK")


if __name__ == "__main__":
    main()
