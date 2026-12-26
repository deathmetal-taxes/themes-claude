"""Trace a painting into a flat-color SVG scene (paint-by-numbers look).

usage: python -I trace.py <image> <out.svg> [--colors 16] [--width 960] [--eps 1.2] [--min-area 14] [--budget 100000]

Layers are stacked: layer i covers every color from i on, so neighbours never leave a seam.
If the result is over the character budget, the simplification is loosened and it tries again.
"""
import argparse
import sys

import cv2
import numpy as np


def quantize(img, k, roi):
    """One palette for the whole picture, with the subject box over-sampled so it gets its share of colors.
    Labels come back ordered dark to light, so a median filter on them stays meaningful."""
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    h, w = lab.shape[:2]
    samples = [lab[::3, ::3].reshape(-1, 3)]
    if roi:
        x0, y0, x1, y1 = roi
        box = lab[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)].reshape(-1, 3)
        samples += [box] * 4
    data = np.concatenate(samples)
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.5)
    cv2.setRNGSeed(7)
    _, _, centers = cv2.kmeans(data, k, None, criteria, 4, cv2.KMEANS_PP_CENTERS)
    centers = centers[np.argsort(centers[:, 0])]
    flat = lab.reshape(-1, 3)
    labels = np.empty(len(flat), np.uint8)
    for i in range(0, len(flat), 65536):
        d = ((flat[i:i + 65536, None, :] - centers[None]) ** 2).sum(2)
        labels[i:i + 65536] = d.argmin(1)
    centers_bgr = cv2.cvtColor(centers.reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_LAB2BGR).reshape(-1, 3)
    return labels.reshape(h, w), centers_bgr


def path_data(mask, eps, min_area):
    contours, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    parts = []
    for c in contours:
        if cv2.contourArea(c) < min_area:
            continue
        pts = cv2.approxPolyDP(c, eps, True).reshape(-1, 2)
        if len(pts) < 3:
            continue
        x0, y0 = int(pts[0][0]), int(pts[0][1])
        seg = [f"M{x0} {y0}l"]
        px, py = x0, y0
        steps = []
        for x, y in pts[1:]:
            x, y = int(x), int(y)
            steps.append(f"{x - px} {y - py}")
            px, py = x, y
        seg.append(" ".join(steps).replace(" -", "-"))
        seg.append("z")
        parts.append("".join(seg))
    return "".join(parts)


def trace(img, k, eps, min_area, roi):
    h, w = img.shape[:2]
    labels, colors = quantize(img, k, roi)
    labels = cv2.medianBlur(labels, 5)
    order = sorted(range(k), key=lambda i: -int((labels == i).sum()))
    hexes = ["#%02x%02x%02x" % (int(colors[i][2]), int(colors[i][1]), int(colors[i][0])) for i in order]
    out = [f'<rect width="{w}" height="{h}" fill="{hexes[0]}"></rect>']
    for n in range(1, k):
        mask = np.isin(labels, order[n:]).astype(np.uint8) * 255
        d = path_data(mask, eps, min_area)
        if d:
            out.append(f'<path fill="{hexes[n]}" fill-rule="evenodd" d="{d}"></path>')
    return w, h, "\n".join(out), hexes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("out")
    ap.add_argument("--colors", type=int, default=16)
    ap.add_argument("--width", type=int, default=960)
    ap.add_argument("--eps", type=float, default=1.2)
    ap.add_argument("--min-area", type=float, default=14)
    ap.add_argument("--budget", type=int, default=100000)
    ap.add_argument("--roi", help="subject box as fractions x0,y0,x1,y1: kept sharp and given more colors")
    ap.add_argument("--calm", type=int, default=0, help="median blur size outside the subject box, to drop stars and grain")
    ap.add_argument("--par", default="xMidYMid slice")
    a = ap.parse_args()

    src = cv2.imread(a.image, cv2.IMREAD_COLOR)
    if src is None:
        sys.exit(f"cannot read {a.image}")
    scale = a.width / src.shape[1]
    img = cv2.resize(src, (a.width, round(src.shape[0] * scale)), interpolation=cv2.INTER_AREA)
    roi = tuple(float(v) for v in a.roi.split(",")) if a.roi else None
    if a.calm:
        calm = cv2.medianBlur(img, a.calm | 1)
        if roi:
            h0, w0 = img.shape[:2]
            x0, y0, x1, y1 = roi
            keep = np.zeros((h0, w0), np.float32)
            keep[int(y0 * h0):int(y1 * h0), int(x0 * w0):int(x1 * w0)] = 1
            keep = cv2.GaussianBlur(keep, (0, 0), 12)[..., None]
            img = (img * keep + calm * (1 - keep)).astype(np.uint8)
        else:
            img = calm
    img = cv2.bilateralFilter(img, 7, 40, 5)

    eps, min_area = a.eps, a.min_area
    while True:
        w, h, body, hexes = trace(img, a.colors, eps, min_area, roi)
        if len(body) <= a.budget or eps > 6:
            break
        eps *= 1.15
        min_area *= 1.25
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="{a.par}">\n{body}\n</svg>\n'
    with open(a.out, "w", encoding="utf-8", newline="\n") as f:
        f.write(svg)
    print(f"{a.out}: {len(svg)} chars, {w}x{h}, eps {eps:.2f}, min area {min_area:.0f}")
    print("palette:", " ".join(hexes))


if __name__ == "__main__":
    main()
