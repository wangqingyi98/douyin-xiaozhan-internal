"""Extract replayable pen paths from the original 288 px portrait tiles.

Run python tools/compile_score.py from the project, or add --tiles AVATAR_DIR
to use the matching zero-indexed WebP cache. Only numerical scores are written.
Dependencies: numpy and opencv-python-headless. No external models or downloads.
"""
from pathlib import Path
import argparse
import base64
from concurrent.futures import ProcessPoolExecutor
import json
import math
import os
import time

import cv2 as cv
import numpy as np

DATA = Path(__file__).resolve().parents[1] / 'games' / 'cappuccino'
cv.setNumThreads(1)
S, C, R = 288, 144, 131.2
Y, X = np.mgrid[:S, :S].astype(np.float32)
CIRCLE = (X-C)**2 + (Y-C)**2 < R**2



# These ten tiles contain a mask, an animal face, a profile, or an obscured
# face. Their visible landmarks were traced directly on the supplied tiles
# and kept as anchors instead of treating them as two front-facing eyes.
LANDMARKS = {
    116: [
        ('面纱','latte',2.2,[(101,149),(115,149),(116,161),(131,162),(132,177),(145,178),(149,191)]),
        ('面纱','latte',2.2,[(112,125),(130,141),(151,157),(167,172),(183,186)]),
        ('鼻尖','latte',2,[(143,191),(142,196),(138,199)]),
        ('嘴角','ink',2.4,[(110,191),(115,198),(120,201),(126,204)]),
    ],
    137: [
        ('面罩','ink',3.7,[(83,181),(102,202),(124,213),(144,214),(161,206),(182,194)]),
        ('面罩','ink',3.4,[(110,217),(117,228),(122,222)]),
        ('面罩','ink',3.4,[(122,222),(132,245),(140,223)]),
        ('面罩','ink',3.4,[(140,223),(152,239),(158,211)]),
        ('面罩','ink',3.4,[(158,211),(165,224),(171,205)]),
        ('眼线','ink',3.2,[(182,266),(191,258),(201,257),(210,260)]),
    ],
    229: [
        ('面甲','ink',3.2,[(85,89),(108,96),(127,119),(142,140)]),
        ('面甲','ink',3.2,[(142,140),(159,114),(175,92),(193,83)]),
        ('甲纹','latte',2.3,[(119,139),(135,155),(144,182),(151,216),(164,238)]),
        ('甲纹','latte',2.3,[(194,104),(179,130),(165,143),(158,157)]),
    ],
    230: [
        ('面甲','ink',3,[(93,157),(113,167),(134,198),(153,209),(168,231)]),
        ('面甲','ink',3,[(168,231),(171,203),(183,176),(189,142)]),
        ('目镜','ink',4.8,[(97,195),(101,200),(108,205),(113,207)]),
        ('目镜','ink',5,[(139,198),(146,188),(155,185)]),
        ('目镜','latte',3,[(139,198),(149,194),(155,185)]),
    ],
    238: [
        ('面甲','ink',3.6,[(106,137),(130,168),(147,198),(153,204),(168,186),(189,148)]),
        ('甲纹','latte',2.5,[(105,123),(135,145),(147,159),(160,149),(188,123)]),
        ('目镜','ink',4.2,[(114,174),(118,181),(123,187)]),
        ('目镜','ink',4.2,[(178,178),(183,171),(186,161)]),
    ],
    248: [
        ('眼线','ink',4,[(99,137),(106,131),(114,130),(122,135)]),
        ('眼线','ink',3.8,[(160,132),(171,124),(181,124),(189,129)]),
        ('目镜','latte',4,[(109,143),(113,137),(119,138),(122,143),(120,148),(114,150),(110,147)]),
        ('目镜','latte',4,[(148,141),(151,135),(157,135),(161,140),(159,146),(154,149),(149,146)]),
        ('鼻尖','ink',8,[(126,145),(132,143),(140,143),(145,146)]),
        ('鼻尖','ink',5,[(127,146),(134,153),(136,157),(144,146)]),
        ('嘴角','ink',3.1,[(136,156),(136,167),(128,172),(121,169)]),
        ('嘴角','ink',3.1,[(136,167),(144,170),(155,167),(166,159)]),
        ('唇线','latte',3.2,[(121,169),(127,179),(139,182),(151,178),(162,166),(166,159)]),
    ],
    252: [
        ('面罩','ink',3.3,[(78,128),(88,152),(95,177),(105,193),(117,185),(127,175),(140,175),(163,183)]),
        ('面罩','latte',2.1,[(89,112),(101,121),(111,149),(117,175)]),
        ('嘴角','ink',2.5,[(134,204),(140,206),(147,205),(152,201)]),
        ('下颌线','ink',2.6,[(101,201),(118,211),(139,223),(149,221),(164,214)]),
    ],
    273: [
        ('眼线','ink',5.8,[(92,130),(100,130),(112,124),(117,121)]),
        ('眼线','ink',4.6,[(160,112),(168,115),(175,119)]),
        ('鼻尖','ink',9,[(124,127),(130,123),(137,122),(144,125)]),
        ('鼻尖','ink',5.6,[(124,127),(132,133),(137,133),(145,125)]),
        ('鼻线','ink',2.7,[(134,133),(136,143),(140,149)]),
        ('嘴角','ink',2.6,[(116,163),(122,158),(132,152),(141,150),(156,152),(173,155)]),
    ],
    280: [
        ('面甲','ink',3,[(104,136),(119,147),(131,159),(136,178),(153,197),(164,207)]),
        ('面甲','ink',3,[(164,207),(166,185),(188,161),(194,144)]),
        ('目镜','ink',4.1,[(123,174),(136,179),(147,190)]),
        ('目镜','latte',3.1,[(123,174),(131,185),(147,190)]),
        ('目镜','ink',4.2,[(177,188),(185,181),(192,170)]),
    ],
    396: [
        ('眼线','ink',3.4,[(112,129),(123,130),(135,125),(140,121)]),
        ('虹膜','latte',2.5,[(116,130),(119,135),(124,137),(129,134),(131,128)]),
        ('瞳孔','ink',5.8,[(123,130),(125,134)]),
        ('侧脸','ink',3.1,[(119,139),(113,158),(106,178),(115,182),(124,184)]),
        ('嘴角','ink',2.7,[(126,192),(134,191),(144,187)]),
        ('下颌线','ink',2.8,[(132,201),(143,205),(151,219),(155,229),(162,229),(184,214),(199,197)]),
    ],
}



# Verified small landmarks that the automatic ridge search misses on low-
# contrast, tilted or partially covered faces. Positions are measured on the
# same source tiles. Covered features are omitted, never mirrored in.
DETAILS = {
    4: [
        ('嘴角',[(129,185),(136,190),(149,195),(160,199),(165,198)]),
        ('鼻尖',[(182,174),(185,188),(178,190),(168,189)]),
        ('下颌线',[(84,153),(87,174),(98,190),(116,211),(133,226),(147,228),(155,223),(168,201),(179,192)]),
    ],
    27: [
        ('嘴角',[(119,196),(124,197),(136,193),(141,191)]),
        ('侧脸',[(119,143),(111,163),(100,176),(111,182),(115,191),(119,196)]),
        ('下颌线',[(121,199),(128,209),(135,223),(140,228),(152,226),(176,214)]),
    ],
    48: [
        ('嘴角',[(154,193),(158,192),(165,194),(168,193)]),
        ('鼻尖',[(179,159),(183,169),(178,177)]),
        ('下颌线',[(103,204),(126,215),(144,221),(161,225),(168,221),(180,199),(186,180)]),
    ],
    52: [
        ('面罩',[(80,151),(88,163),(107,171),(132,179),(145,187),(149,196)]),
        ('面罩',[(149,196),(164,187),(191,181),(200,178)]),
        ('面罩',[(78,174),(95,197),(106,201),(114,197),(130,211),(145,212),(150,218),(169,216),(189,203)]),
        ('面罩',[(81,185),(93,210),(107,222),(126,234),(145,229),(169,216),(186,207)]),
    ],
    61: [
        ('嘴角',[(169,202),(169,197),(172,191),(174,190),(178,195),(177,201)]),
        ('唇线',[(169,202),(171,205),(174,205),(177,201)]),
        ('鼻尖',[(169,170),(173,172),(175,176)]),
    ],
    107: [
        ('嘴角',[(125,197),(131,199),(141,198),(152,199)]),
        ('侧脸',[(111,151),(102,180),(109,186),(123,196)]),
        ('下颌线',[(116,194),(132,212),(141,222),(149,225),(157,222),(173,209),(195,184),(210,164)]),
    ],
    161: [
        ('嘴角',[(156,195),(157,190),(160,187),(163,188)]),
        ('鼻尖',[(163,157),(170,162),(167,168)]),
    ],
    253: [
        ('面罩',[(103,147),(117,156),(126,152),(153,167),(168,168),(175,186)]),
        ('面罩',[(104,152),(103,182),(112,205),(127,210),(140,209),(153,202)]),
        ('甲纹',[(109,165),(133,167),(154,168),(165,182)]),
        ('甲纹',[(134,169),(126,190),(114,201)]),
    ],
    258: [
        ('嘴角',[(131,194),(140,193),(150,194),(157,196)]),
        ('唇线',[(131,194),(137,199),(145,200),(152,199),(157,196)]),
        ('鼻尖',[(140,167),(144,177),(138,182)]),
        ('下颌线',[(97,181),(115,199),(136,219),(146,224),(155,224),(168,213),(184,188),(193,161)]),
    ],
    266: [
        ('嘴角',[(136,199),(140,199),(143,201)]),
        ('下颌线',[(81,163),(90,186),(104,205),(123,214),(143,219)]),
        ('衣饰',[(132,237),(152,211),(159,209),(178,221),(191,240)]),
    ],
    268: [
        ('嘴角',[(129,194),(133,192),(138,192)]),
        ('下颌线',[(95,176),(107,201),(119,214),(142,226),(152,225),(184,205)]),
    ],
    272: [
        ('眨眼',[(161,156),(166,149),(175,144),(187,142),(195,136)]),
        ('嘴角',[(141,192),(145,193),(153,191),(158,188)]),
        ('唇线',[(141,192),(144,200),(148,202),(152,201),(156,195),(158,188)]),
        ('下颌线',[(85,179),(99,194),(118,207),(137,215),(147,216),(170,205),(193,187)]),
    ],
    281: [
        ('嘴角',[(144,174),(154,181),(163,186)]),
        ('唇线',[(144,174),(137,187),(136,197),(140,203),(146,201),(159,190),(163,186)]),
        ('下颌线',[(97,192),(117,214),(132,222),(143,221),(163,212),(179,203)]),
    ],
    297: [
        ('嘴角',[(119,190),(130,195),(145,200),(153,202)]),
        ('唇线',[(119,190),(128,199),(137,202),(146,203),(153,202)]),
        ('鼻尖',[(151,165),(153,174),(147,179)]),
    ],
    316: [('嘴角',[(132,203),(135,200),(140,199)])],
    327: [
        ('鼻尖',[(126,178),(121,190),(126,201)]),
        ('衣领',[(93,220),(101,213),(114,210),(134,213),(169,216),(190,215),(212,208)]),
        ('衣领',[(94,219),(107,237),(133,249),(165,265)]),
    ],
    359: [
        ('嘴角',[(148,206),(159,207),(170,210)]),
        ('鼻尖',[(168,183),(174,185),(171,188)]),
        ('衣领',[(97,209),(125,208),(146,209),(169,215),(194,225),(208,232)]),
    ],
    391: [
        ('嘴角',[(149,188),(158,190),(166,195)]),
        ('鼻尖',[(172,164),(177,174),(172,181)]),
        ('下颌线',[(100,165),(105,188),(120,209),(138,224),(146,227),(153,223),(175,197),(185,170)]),
    ],
    399: [
        ('嘴角',[(129,171),(137,177),(149,184),(158,195)]),
        ('唇线',[(129,171),(130,182),(136,193),(145,199),(152,197),(158,195)]),
        ('鼻尖',[(165,172),(157,176),(160,182)]),
        ('下颌线',[(88,191),(104,203),(120,217),(128,224),(135,222),(154,209),(178,194),(186,178)]),
        ('眼缘',[(171,162),(177,156),(183,155),(191,161)]),
        ('虹膜边',[(171,162),(175,169),(183,176),(190,170)]),
        ('眼眸',[(179,160),(185,169)]),
    ],
    402: [
        ('泡泡糖',[(60,138),(79,146),(88,161),(88,177),(81,188),(64,197),(48,193),(34,183),(29,168)]),
        ('泡泡糖',[(29,168),(33,153),(43,143),(60,138)]),
        ('反光',[(42,159),(45,151),(56,147)]),
        ('下颌线',[(88,187),(85,207),(94,212),(130,216),(164,219),(176,214)]),
    ],
    409: [
        ('嘴角',[(127,197),(140,196),(155,197)]),
        ('鼻尖',[(152,150),(154,176),(146,187)]),
        ('镜框',[(95,140),(104,151),(122,154),(144,151),(157,153),(179,157),(196,153)]),
        ('下颌线',[(97,178),(109,198),(130,218),(139,226),(150,226),(169,208),(188,183)]),
    ],
    412: [
        ('嘴角',[(131,180),(138,185),(149,190),(165,195)]),
        ('唇线',[(131,180),(138,191),(147,199),(155,203),(165,195)]),
        ('鼻尖',[(164,180),(179,184),(174,187)]),
        ('下颌线',[(90,153),(92,176),(100,194),(122,215),(139,225),(148,219),(157,204)]),
    ],
    415: [
        ('嘴角',[(117,191),(122,190),(126,190)]),
        ('下颌线',[(100,178),(110,196),(126,208),(136,216),(146,214),(161,201),(179,178)]),
    ],
}

# Correct only the visible part of the eye on hair-covered portraits, and
# keep a closed lash a single stroke. A covered pupil is never synthesized.
DETAILS.update({
    22: [('眨眼',[(153,149),(160,144),(170,143),(180,145),(189,149)])],
    82: [
        ('眼缘',[(102,173),(111,165),(120,162),(130,162)]),
        ('虹膜边',[(107,174),(112,174),(117,171),(119,165)]),
        ('嘴角',[(148,206),(158,203),(166,201)]),
    ],
    87: [
        ('嘴角',[(144,185),(156,181),(171,180)]),
        ('唇线',[(144,185),(146,193),(153,200),(161,203),(168,198),(172,189),(171,180)]),
    ],
    109: [
        ('眼缘',[(103,121),(104,133),(112,139)]),
        ('嘴角',[(111,185),(112,175),(115,172),(120,174),(123,181)]),
        ('唇线',[(111,185),(114,189),(120,190),(123,186),(123,181)]),
        ('下颌线',[(83,162),(90,192),(100,212),(109,215),(150,218)]),
    ],
    150: [
        ('眨眼',[(104,205),(109,193),(118,185),(128,181)]),
        ('嘴角',[(155,201),(163,192),(177,184)]),
        ('唇线',[(155,201),(164,207),(174,208),(180,202),(180,192),(177,184)]),
        ('下颌线',[(124,206),(138,218),(155,221),(184,225),(193,220),(206,194)]),
    ],
    156: [
        ('眼缘',[(134,103),(142,109),(150,123),(151,134)]),
        ('虹膜边',[(134,130),(141,136),(147,136),(151,131)]),
        ('嘴角',[(178,163),(176,169),(177,176)]),
        ('唇线',[(178,163),(182,169),(181,174),(177,176)]),
        ('下颌线',[(125,213),(144,219),(168,211),(192,196),(200,186),(193,166),(181,143)]),
    ],
    164: [
        ('眨眼',[(84,179),(96,168),(108,160),(118,159)]),
        ('眨眼',[(148,137),(154,124),(164,116),(175,113)]),
    ],
    214: [('眨眼',[(100,133),(113,134),(126,137),(135,145)])],
    216: [
        ('眼缘',[(153,158),(163,145),(178,135),(187,133)]),
        ('眼眸',[(164,146),(168,150)]),
    ],
    228: [('眼缘',[(167,143),(176,140),(193,139)])],
    234: [('眨眼',[(104,162),(111,154),(121,152),(132,155)])],
    237: [('眨眼',[(158,166),(168,161),(183,160),(200,165)])],
    260: [('眨眼',[(94,165),(102,157),(109,155),(121,155)])],
    265: [
        ('眼缘',[(89,166),(102,166),(116,164)]),
        ('眼眸',[(99,167),(111,166)]),
    ],
    290: [
        ('眼缘',[(190,141),(193,151),(200,154)]),
        ('虹膜边',[(189,145),(192,155),(196,158),(201,157)]),
        ('嘴角',[(179,198),(184,195),(194,194)]),
        ('下颌线',[(93,196),(117,207),(153,221),(179,225),(186,222),(194,194),(207,175)]),
    ],
    295: [('眨眼',[(89,152),(103,146),(116,146),(130,149)])],
    302: [('眨眼',[(89,154),(101,155),(111,155)])],
    356: [('眨眼',[(164,147),(173,144),(184,146),(198,152)])],
    384: [
        ('眨眼',[(110,141),(119,139),(132,141),(143,148)]),
        ('眨眼',[(170,161),(179,161),(190,167)]),
    ],
    401: [
        ('眼缘',[(180,135),(189,140),(198,136),(203,131)]),
        ('虹膜边',[(183,139),(184,149),(189,157),(195,155),(199,143)]),
        ('眼眸',[(190,142),(192,150)]),
    ],
    405: [('眨眼',[(165,152),(176,148),(187,149),(198,153)])],
})
DETAILS[107].append(('眼缘',[(83,143),(91,149),(100,150)]))

# The existing upper-lid detector marks both eyes on a wink. Suppress just
# the inappropriate open-eye strokes on the indicated side (image axis).
CLOSED = {22:'R',164:'LR',214:'L',216:'R',237:'R',260:'L',265:'L',
          272:'R',295:'L',356:'R',384:'LR',405:'R'}
NO_AUTO_NOSE = {82,109,150,156,216,234,265,290,384}

def restore_landmarks(key, details, excluded, gray):
    """Protect human-confirmed landmarks from erosion and duplicate edges."""
    extras = DETAILS.get(int(key))
    if extras is None:
        return details
    replace={name for name,_ in extras}
    if '嘴角' in replace:
        replace.add('唇线')
    if '衣领' in replace or '面罩' in replace:
        replace.update(('下颌线','嘴角','唇线','鼻尖'))
    details=[r for r in details if r[0] not in replace]
    if int(key) in NO_AUTO_NOSE:
        details=[r for r in details if r[0]!='鼻尖']
    if '嘴角' in replace and '唇线' not in {n for n,_ in extras}:
        details=[r for r in details if r[0]!='唇线']
    if int(key) in CLOSED:
        hidden=CLOSED[int(key)]
        details=[r for r in details if not
            (r[0] in ('眼线','虹膜','瞳孔','眼神光') and
             ('L' if np.mean(np.asarray(r[-1])[:,0])<144 else 'R') in hidden)]
    zone=np.zeros_like(gray)
    widths={'下颌线':2.85,'鼻尖':2.05,'唇线':2.15,'嘴角':2.35,'面罩':3.1,'眨眼':3.8,
            '眼缘':3.55,'眼眸':5.75,'虹膜边':2.9,'镜框':1.95,'反光':3.8}
    for name,points in extras:
        colour='milk' if name=='反光' else 'latte' if name in ('鼻尖','唇线','虹膜边','甲纹','镜框') else 'ink'
        entry=stroke('瞳孔' if name=='眼眸' else name,colour,widths.get(name,2.65),points)
        details.append(entry)
        cv.polylines(zone,[np.asarray(entry[-1],dtype=np.int32)],False,255,11)
    excluded|=zone>0
    return details



def table(name):
    return json.loads((DATA / name).read_text(encoding='utf8').split('=', 1)[1].strip().rstrip(';'))


def length(p):
    d = np.diff(p, axis=0)
    return np.hypot(d[:, 0], d[:, 1]).sum()


def simplify(p, tol=1.2):
    return cv.approxPolyDP(np.ascontiguousarray(p, dtype=np.float32), tol, False).reshape(-1, 2)


def sample(p, step=2.5):
    d = np.diff(p, axis=0)
    arc = np.r_[0, np.hypot(d[:, 0], d[:, 1]).cumsum()]
    t = np.linspace(0, arc[-1], int(arc[-1]/step)+2)
    return np.stack([np.interp(t, arc, p[:, j]) for j in (0, 1)], axis=1)


def stroke(label, shade, size, pts):
    p = np.asarray(pts, dtype=np.float32)
    v = p-C
    p = C + v * np.minimum(1., R / np.maximum(np.hypot(v[:, 0], v[:, 1]), .01))[:, None]
    p = np.round(p).astype(np.int32)
    p = p[np.r_[True, (np.diff(p, axis=0)!=0).any(1)]]
    if len(p) < 2:
        return None
    if label=='鼻尖' and length(p)<8:
        direction=p[-1]-p[0]
        move=np.sign(direction)
        p[-1]+=move
    return [label, shade, round(float(size), 1), p.tolist()]


def local_frame(lids):
    if len(lids) == 2:
        a, b = [q.mean(0) for q in lids]
        axis = b-a
        scale = np.linalg.norm(axis)
        angle = np.clip(np.arctan2(axis[1],axis[0]), -.7, .7)
        center = (a+b)*.5
    elif lids:
        q = lids[0]
        angle = np.clip(np.arctan2(*(q[-1]-q[0])[::-1]), -.48, .48)
        scale = np.clip(length(q)*1.82, 57, 81)
        center = q.mean(0) + np.array([math.cos(angle),math.sin(angle)]) * np.sign(C-q.mean(0)[0])*scale*.45
    else:
        center, scale, angle = np.array([144,149]), 70., 0.
    ex = np.array([math.cos(angle),math.sin(angle)],dtype=np.float32)
    ey = np.array([-ex[1],ex[0]],dtype=np.float32)
    return center, float(np.clip(scale,46,94)), ex, ey


def eyes_and_mouth(rgb, gray, lids, frame, excluded):
    center, scale, ex, ey = frame
    result = []
    # Use the existing upper eyelid annotation. Estimate the iris position
    # and width from the local colour contrast below that lid.
    for lid in lids:
        root = lid[len(lid)//2]
        w = float(np.clip(np.linalg.norm(lid[-1]-lid[0]), 15, 49))
        u = (X-root[0])*ex[0] + (Y-root[1])*ex[1]
        v = (X-root[0])*ey[0] + (Y-root[1])*ey[1]
        zone = (np.abs(u)<w*.55) & (v>w*.04) & (v<.66*w)
        yy, xx = np.where(zone)
        result.append(stroke('眼线','ink',np.clip(w*.116,2.8,4.5),lid))
        if not len(xx):
            continue
        colours = rgb[yy,xx].astype(np.float32)
        chroma = colours.max(1)-colours.min(1)
        level = gray[yy,xx].astype(float)
        axis, down = u[yy,xx]/w, v[yy,xx]/w
        weights = (np.maximum(0,192-level) + .9*np.maximum(0,chroma-27))
        weights *= np.exp(-.5*((axis/.28)**2+((down-.31)/.18)**2))
        if weights.sum() < 100:
            continue
        a = float(np.clip(np.average(axis,weights=weights),-.28,.28))
        b = float(np.clip(np.average(down,weights=weights),.16,.36))
        r = np.clip(1.63*np.sqrt(np.average((axis-a)**2,weights=weights)),.19,.32)*w
        h = r*1.06
        iris = root+ex*(a*w)+ey*(b*w)
        # The curved dark rim, pupil and pinpoint of froth are separate gestures.
        t = np.linspace(-.32,np.pi+.32,11)
        arc = iris+np.cos(t[:,None])*ex*r+np.sin(t[:,None])*ey*h
        result.append(stroke('虹膜','latte', np.clip(w*.098,2.1,3.8), arc))
        result.append(stroke('瞳孔','ink',np.clip(.96*r,5.2,9.6), [iris-ey*h*.55,iris+ey*h*.3]))
        inner = ((axis-a)*w/r)**2+((down-b)*w/h)**2 < .66
        if np.any(inner):
            j = np.argmax(np.where(inner,level-30*(axis-a)-40*(down-b),-1))
            spot = .48*np.array([xx[j],yy[j]],dtype=np.float32)+.52*(iris-.17*r*ex-.25*r*ey)
            result.append(stroke('眼神光','milk',np.clip(.42*r,2.5,4.2),[spot-ex*1.45,spot+ex*1.65]))
        excluded |= (np.abs(u)<w*.56)&(v>-5)&(v<w*.68)
    if not lids:
        return [r for r in result if r]
    # A dark ridge in the local face frame supplies the mouth. The selection
    # favors horizontal chains with skin on both sides of the ridge.
    ux = (X-center[0])*ex[0] + (Y-center[1])*ex[1]
    uy = (X-center[0])*ey[0] + (Y-center[1])*ey[1]
    ridge = cv.morphologyEx(gray,cv.MORPH_BLACKHAT,cv.getStructuringElement(cv.MORPH_ELLIPSE,(9,9)))
    red, green, blue = cv.split(rgb)
    skin = ((gray>115)&(red>=green)&(red>=blue.astype(float)-12)&
            (red.astype(float)-blue<110)&(green>92)).astype(np.float32)
    near_skin = cv.boxFilter(skin,-1,(13,13))
    valid_face = ((np.abs(ux)<.54*scale)&(uy>.38*scale)&
                  (uy<(.98 if len(lids)==1 else .935)*scale)&CIRCLE&
                  (near_skin>.42)&~excluded)
    # For open mouths the contours on both sides of the lips are kept.
    # Measuring the skin under the curve separates a smile from a chin.
    chroma_edge = cv.Canny(cv.GaussianBlur(rgb,(3,3),.74),16,39,L2gradient=True)
    best, mouth, lower = 0, None, None
    for tag,source in enumerate([chroma_edge>0,ridge>15,ridge>6]):
        mask = (source&valid_face).astype(np.uint8)
        mask = cv.morphologyEx(mask,cv.MORPH_CLOSE,np.ones((3,5),np.uint8))
        contours = cv.findContours(mask,cv.RETR_LIST,cv.CHAIN_APPROX_NONE)[0]
        for c in contours:
            p = c.reshape(-1,2)
            x,y = p.T
            u,v = ux[y,x],uy[y,x]
            span = np.ptp(u)
            height = np.ptp(v)
            if span < 6 or span > .76*scale or height > .78*span+4:
                continue
            if abs(v[u.argmin()]-v[u.argmax()])>span*.47+2:
                continue
            width = np.linspace(u.min()+2,u.max()-2,9)
            under = center+(v.max()+6)*ey+width[:,None]*ex
            tx,ty=under.round().astype(int).clip(0,287).T
            face_weight=near_skin[ty,tx].mean()
            score = (min(.56*scale,span)*np.exp(-.5*((u.mean()/(scale*.247))**2
                     +((v.mean()/scale-.668)/.156)**2))
                     *(.16+.84*face_weight)*(.65+.35*near_skin[y,x].mean())
                     *(1-.18*height/(span+4))*(1.07-.065*tag))
            if score <= best:
                continue
            best = score
            groups = np.clip(np.floor((u-u.min())/(span+.01)*10).astype(int),0,9)
            samples = [np.where(groups==j)[0] for j in np.unique(groups)]
            mouth = np.stack([p[g].mean(0) for g in samples])
            thickness = np.mean([np.ptp(v[g]) for g in samples[2:-2]])
            if thickness > max(4.4,.135*span):
                lower = np.stack([p[g[v[g].argmax()]] for g in samples]).astype(np.float32)
                top = np.stack([p[g[v[g].argmin()]] for g in samples]).astype(np.float32)
                for end in [0,-1]:
                    axis_idx = u.argmin() if end==0 else u.argmax()
                    top[end]=lower[end]=p[axis_idx]
                mouth, lower = top, lower
            else:
                lower = None
    valid_mouth = mouth is not None and best>3.15
    if valid_mouth:
        mouth_center=mouth.mean(0) if lower is None else (mouth.mean(0)+lower.mean(0))*.5
        tip=(mouth_center-center)@ex
        depth=(mouth_center-center)@ey
        zone=np.zeros_like(gray)
        for marks in [mouth,lower]:
            if marks is not None:
                cv.polylines(zone,[marks.round().astype(np.int32)],False,255,12)
        excluded|=zone>0
    else:
        tip,depth=0,scale*.70

    # Find the small highlight or shadow on the nose. Ignore regions hidden
    # by a mask, an eyepatch or a sleeve.
    if valid_mouth:
        turn=(length(lids[0])-length(lids[1]))*.45 if len(lids)==2 else 0
        nx=tip+np.clip(turn,-11,11)
        ny=depth-scale*.277
        if lower is not None:
            ny-=2
        dist=((ux-nx)/(scale*.165))**2+((uy-ny)/(scale*.096))**2
        nose_area=(dist<5.5)&(uy>scale*.13)&(uy<depth-8)&(near_skin>.73)&~excluded&CIRCLE
        shade=cv.absdiff(rgb,cv.GaussianBlur(rgb,(11,11),2.8)).max(2)
        strength=np.maximum(shade.astype(float)*1.2,ridge*.56)
        heat = np.where(nose_area,np.minimum(28,strength)*np.exp(-.34*dist),0)
        y,x=np.unravel_index(heat.argmax(),heat.shape)
        if heat[y,x]>=3.1:
            yi,xi=np.where((strength>4)&nose_area&(((X-x)**2+(Y-y)**2)<50))
            if len(xi)>1:
                points=np.stack([xi,yi],axis=1).astype(float)
                spot=np.average(points,axis=0,weights=heat[yi,xi])
                axis=np.linalg.svd(points-spot,full_matrices=False)[2][0]
                if axis@ey<0:
                    axis=-axis
                if abs(axis@ey) < .33:
                    axis=ey
                arm=np.clip(np.linalg.norm(points-spot,axis=1).mean()*1.28,4.2,6.3)
                nose=np.array([spot-axis*arm,spot+ex*1.0,spot+axis*arm])
                x0,y0=np.round(spot).astype(int)
                excluded[y0-6:y0+7,x0-6:x0+7]=True
                result.append(stroke('鼻尖','latte',2.1,nose))
        def lip(q):
            z=q.copy()
            z[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])*.25
            return simplify(z,.67)
        result.append(stroke('嘴角','ink',2.3,lip(mouth)))
        if lower is not None:
            result.append(stroke('唇线','latte',2.15,lip(lower)))

    if len(lids)==2 or valid_mouth:
        chin = jawline(gray,near_skin,center,scale,ex,ey,tip,depth)
        if chin is not None:
            result.insert(0,stroke('下颌线','ink',2.8,chin))
            zone=np.zeros_like(gray)
            cv.polylines(zone,[chin.round().astype(np.int32)],False,255,10)
            excluded|=zone>0
    return [r for r in result if r]


def jawline(gray,skin,center,scale,ex,ey,tip,depth):
    """Follow the strongest continuous light-to-dark jaw boundary."""
    t=np.linspace(-.86,.86,53,dtype=np.float32)
    u=t*scale+np.clip(tip,-.25*scale,.25*scale)*(1-t*t*.75)
    v=depth+.355*scale-.735*scale*np.abs(t)**1.49
    guess=center+u[:,None]*ex+v[:,None]*ey
    ry=max(11,int(.25*scale))
    offsets=np.arange(-ry,ry+1,dtype=np.float32)
    coords=guess[:,None,:]+offsets[None,:,None]*ey
    def read(src,amount):
        x,y=np.rint(coords+amount*ey).astype(int).clip(0,S-1).transpose(2,0,1)
        return src[y,x].astype(np.float32)
    light=(read(gray,-4)+read(gray,-7))*.5
    inner=read(skin,-6)
    dark=read(gray,0)
    outer=read(gray,3)
    evidence=(np.minimum(115,light-dark)+.35*np.minimum(80,light-outer))
    evidence=np.maximum(0,evidence)*(inner**1.6)
    score=evidence-.21*offsets**2
    score[np.sum((coords-C)**2,2)>R**2]=-500
    penalty=7.*(offsets[:,None]-offsets)**2
    history=[]
    for i in range(1,len(t)):
        costs=score[i-1][:,None]-penalty
        score[i]+=costs.max(0)
        history.append(costs.argmax(0))
    j=score[-1].argmax()
    indices=[j]
    for row in history[::-1]:
        j=row[j]
        indices.append(j)
    indices=np.array(indices[::-1])
    q=coords[np.arange(len(t)),indices]
    support=evidence[np.arange(len(t)),indices]
    mask=(support>19)
    if mask[14:-14].mean()<.60 or mask.mean()<.48:
        return
    for a,b in np.flatnonzero(np.diff(np.r_[True,mask,True])).reshape(-1,2):
        if a and b<len(mask) and b-a<=4:
            mask[a:b]=True
    runs=np.flatnonzero(np.diff(np.r_[False,mask,False])).reshape(-1,2)
    if len(runs)==0:
        return
    i,j=max(runs,key=lambda z:z[1]-z[0])
    if i>21 or j<32 or j-i<24:
        return
    return fair_curve(q[i:j])

def fair_curve(path):
    """Remove terminal hooks, backtracks and small quantization corners."""
    p = np.array(path,dtype=np.float32)
    while len(p)>4:
        # When a contour doubles back within a few pixels, connect to the
        # nearest return point in that same chain rather than circling a spur.
        norm = ((p[:,None]-p)**2).sum(2)
        i, j = np.where(np.triu(norm<49,k=5))
        if not len(i):
            break
        k = np.argmax(j-i)
        l,h = i[k],j[k]
        p = np.vstack((p[:l], .5*(p[l]+p[h]), p[h+1:]))
    if len(p)<2:
        return None
    # Smooth in path length, with the end tangents extrapolated.
    edge = np.vstack([3*p[0]-2*p[1],2*p[0]-p[1],p,2*p[-1]-p[-2],3*p[-1]-2*p[-2]])
    p = (edge[:-4]+4*edge[1:-3]+6*edge[2:-2]+4*edge[3:-1]+edge[4:])/16
    p = simplify(p,.62)
    if len(p)<2 or length(p)<10:
        return None
    return p


def align_tips(lines):
    """Attach close contours where a sharp hair tip was split into two pours."""
    pts=[np.asarray(item[-1],dtype=np.float32) for _,_,item in lines]
    if not pts:
        return
    total=np.concatenate(pts)
    ids=np.repeat(np.arange(len(pts)),list(map(len,pts)))
    tips=np.concatenate([p[[0,-1]] for p in pts])
    for i,p in enumerate(pts):
        for end,neighbor in [(0,1),(-1,-2)]:
            q=p[end]
            if np.linalg.norm(q-C)>129:
                continue
            direction=q-p[neighbor]
            direction/=max(.01,np.linalg.norm(direction))
            relative=tips-q
            d=np.hypot(relative[:,0],relative[:,1])
            d[2*i:2*i+2]=1000
            d[(relative@direction)<-2.5]=1000
            j=d.argmin()
            if d[j]<=11:
                p[end]=.5*(q+tips[j])
                continue
            relative=total-q
            d=np.hypot(relative[:,0],relative[:,1])
            d[ids==i]=1000
            d[relative@direction<d*.48]=1000
            j=d.argmin()
            if d[j]<10:
                p[end]=total[j]
    for (group,x,item),p in zip(lines,pts):
        order = np.concatenate((p[:1],p[1:-1],p[-1:]))
        # Interior points less than 3px from an endpoint cause tiny reversals.
        while len(order)>2 and np.linalg.norm(order[0]-order[1])<3.6:
            order=np.delete(order,1,axis=0)
        while len(order)>2 and np.linalg.norm(order[-1]-order[-2])<3.6:
            order=np.delete(order,-2,axis=0)
        if length(order)>8.5 and np.linalg.norm(order[-1]-order[0])>7.5:
            item[-1]=stroke(*item[:3],order)[-1]


def chains(edge, used):
    # Split contour walks at sharp reversals. The same outline can be visited
    # twice by the contour follower; spatial selection below removes copies.
    for c in cv.findContours(edge,cv.RETR_LIST,cv.CHAIN_APPROX_SIMPLE)[0]:
        if cv.arcLength(c,False) < 15:
            continue
        p = simplify(c,1.22)
        if len(p)<2:
            continue
        d = np.diff(p,axis=0)
        d /= np.maximum(.01,np.hypot(d[:,0],d[:,1]))[:,None]
        turn = (d[1:]*d[:-1]).sum(1)
        cuts = np.r_[0,1+np.flatnonzero(turn<-.15),len(p)-1]
        for l,r in zip(cuts,cuts[1:]):
            q = p[l:r+1]
            if np.hypot(*(q[0]-q[-1])) < 8:
                continue
            points = sample(q)
            x,y = points.round().astype(int).T
            good = CIRCLE[y,x] & ~used[y,x]
            for i,j in np.flatnonzero(np.diff(np.r_[False,good,False])).reshape(-1,2):
                if j-i < 5:
                    continue
                part = points[i:j]
                for sub in np.array_split(part,math.ceil(len(part)/68)):
                    if len(sub)<5 or np.hypot(*(sub[-1]-sub[0])) < max(8,len(sub)*.93):
                        continue
                    yield sub

def make_plan(job):
    key, file, image, prior = job
    buf = Path(file).read_bytes() if file else base64.b64decode(image.split(',',1)[1])
    source = cv.imdecode(np.frombuffer(buf,np.uint8),cv.IMREAD_UNCHANGED)
    if source is None or source.shape[:2] != (S,S):
        raise ValueError(f"{key}: expected a 288 px portrait")
    rgb = source[:,:,:3][:,:,::-1].copy()
    alpha = source[:,:,3] if source.shape[2]==4 else np.full((S,S),255,np.uint8)
    a = alpha.astype(np.float32)[:,:,None]/255
    rgb = (rgb*a + 222*(1-a)).astype(np.uint8)
    gray = cv.cvtColor(rgb,cv.COLOR_RGB2GRAY)
    lids = sorted([np.asarray(p,dtype=np.float32) for name,p in prior if name=='眼线'],key=lambda p:p[:,0].mean())
    frame = local_frame(lids)
    center,scale,ex,ey = frame
    excluded = np.zeros((S,S),dtype=bool)
    if int(key) in LANDMARKS:
        details = [stroke(*item) for item in LANDMARKS[int(key)]]
        reach = np.zeros_like(gray)
        for _,_,_,path in details:
            cv.polylines(reach,[np.asarray(path,dtype=np.int32)],False,255,12)
        excluded|=reach>0
    else:
        details = eyes_and_mouth(rgb,gray,lids,frame,excluded)
    details = restore_landmarks(key,details,excluded,gray)
    blurred = cv.GaussianBlur(gray,(5,5),1.24)
    edges = cv.Canny(blurred,25,59,L2gradient=True)
    silhouette = cv.Canny(cv.GaussianBlur(alpha,(5,5),1),30,70)
    guides = list(chains(edges,excluded))
    guides.extend(chains(silhouette,excluded))
    if len(guides)<125:
        guides.extend(chains(cv.Canny(cv.GaussianBlur(gray,(3,3),.8),19,43),excluded))
    # Score by length, line contrast, and proximity to the main face axes.
    # Greedy selection rewards fresh, separated contours.
    total = min(36, 31+len(guides)//42)-len(details)
    guides = [g for g in guides if len(g)>5]
    sizes = np.array(list(map(len,guides)))
    start = np.r_[0,np.cumsum(sizes)[:-1]]
    def average(v):
        return np.add.reduceat(v,start)/sizes
    allpts = np.concatenate(guides).round().astype(np.int32)
    x,y = allpts.T
    dist = np.hypot(x-C,y-C)
    small = np.ones((5,5),np.uint8)
    contrast = cv.dilate(gray,small)-cv.erode(gray,small)
    border = cv.dilate(alpha,small)-cv.erode(alpha,small)
    ink = average(contrast[y,x])
    boundary = average(border[y,x])/255
    center_x, center_y = average(x), average(y)
    rel = np.column_stack((center_x,center_y))-center
    u, v = rel @ ex, rel @ ey
    face = (np.abs(u)<scale*1.01) & (v>0) & (v<1.3*scale)
    hair = v<scale*.35
    relevance = .59+.39*np.minimum(1,ink/106)+boundary*.12
    score = (np.minimum(58,sizes)**.82)*relevance*(1+face*.19+hair*.09)
    score *= np.clip((139-average(dist))/20,.65,1)
    span = np.linalg.norm(np.array([g[-1]-g[0] for g in guides]),axis=1)
    bend = sizes*2.5/np.maximum(span,1)
    score *= np.clip(.74+(bend-1)*2.2,.76,1.15)
    score *= np.clip(1.48-bend*.27,.56,1)
    used = np.zeros((S,S),np.uint8)
    close = np.zeros((S,S),np.uint8)
    chosen = []
    for k in range(len(guides)):
        if len(chosen)>=total:break
        crowded = average(used[y,x])
        margin = average(close[y,x])
        nearby=close[allpts[start,1],allpts[start,0]]+close[allpts[start+sizes-1,1],allpts[start+sizes-1,0]]
        val = score*(1-crowded)**1.55*(1-.38*margin)*(1+.13*nearby)
        val[crowded>.42]=0
        i = val.argmax()
        if val[i]<.3:
            break
        score[i] = 0
        p = fair_curve(guides[i])
        if p is None:continue
        p = p.round().astype(np.int32)
        cv.polylines(used,[p],False,1,10)
        cv.polylines(close,[p],False,1,20)
        if v[i]<-scale*.12:
            name,group = ('发丝' if lids else '上缘'),0
        elif v[i]<scale*.7 and abs(u[i])>scale*.83:
            name,group = '侧缘',1
        elif v[i]>.74*scale and v[i]<1.3*scale and abs(u[i])<.92*scale:
            name,group = ('脸缘' if lids else '下缘'),2
        elif v[i]>1.09*scale:
            name,group = '衣饰',3
        else:
            name,group = '轮廓',1
        if p[0,1] > p[-1,1] if abs(p[0,1]-p[-1,1])>20 else p[0,0] > p[-1,0]:
            p = p[::-1]
        big = sizes[i]>29 or boundary[i]>.4
        dark = (big and ink[i]>54) or ink[i]>109 or group==2
        width = (3.0 if big else 2.5) if dark else (2.45 if sizes[i]>29 else 2.15)
        chosen.append((group,center_x[i],stroke(name,'ink' if dark else 'latte',width,p)))
    align_tips(chosen)
    picked = [item for g,x,item in sorted(chosen,key=lambda row:row[:2]) if item]
    score=picked+details
    validate_score(key,score)
    return key,score


def validate_score(key, rows):
    if not 26<=len(rows)<=36:
        raise ValueError(f"record {key}: unexpected stroke count {len(rows)}")
    for label, colour, width, points in rows:
        if colour not in ('milk','latte','ink') or not 1.5<=width<=10:
            raise ValueError(f"record {key}: invalid pen")
        if len(points)<2 or any(math.hypot(x-C,y-C)>132 for x,y in points):
            raise ValueError(f"record {key}: invalid points in {label}")
        if any(a==b for a,b in zip(points,points[1:])):
            raise ValueError(f"record {key}: duplicate point in {label}")
        if label not in ('眼线','虹膜','瞳孔','眼神光','嘴角','唇线'):
            if sum(math.dist(a,b) for a,b in zip(points,points[1:]))<8:
                raise ValueError(f"record {key}: short stroke {label} {points}")


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tiles',type=Path)
    parser.add_argument('--output',type=Path,default=DATA/'scores.js')
    parser.add_argument('--workers',type=int,default=min(5,os.cpu_count() or 1))
    parser.add_argument('--records',type=int,nargs='+')
    args=parser.parse_args()
    start=time.monotonic()
    original = table('strokes.js')
    jobs=[]
    for i,row in enumerate(table('portraits.js')):
        key=str(row['record_no'])
        if args.records and int(key) not in args.records:
            continue
        file=args.tiles/f'{i}.webp' if args.tiles else None
        jobs.append((key,file,'' if file else row['image'],original[key]))
    if args.records and args.output.resolve()==(DATA/'scores.js').resolve():
        parser.error('partial compilations need a separate --output path')
    if args.workers>1:
        with ProcessPoolExecutor(max_workers=args.workers) as pool:
            result=dict(pool.map(make_plan,jobs,chunksize=4))
    else:
        result=dict(map(make_plan,jobs))
    payload='const characterScores='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';\n'
    args.output.write_text(payload,encoding='utf8')
    counts=[len(v) for v in result.values()]
    print(f'{len(result)} portraits, {sum(counts)} strokes, range {min(counts)}..{max(counts)}, {len(payload.encode("utf8"))} bytes, {time.monotonic()-start:.2f}s')


if __name__ == '__main__':
    main()
