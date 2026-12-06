"""Assemble a showcase video: intro clip -> real-UI scenes (slow camera zoom) -> end card.
usage: python compose.py <slug> <intro.mp4|keyframes> <out_master.mp4>"""
import subprocess, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import shutil; FF = shutil.which("ffmpeg")
W, H, FPS = 1920, 1080, 30
slug, intro, out = sys.argv[1], sys.argv[2], sys.argv[3]
SCENES = {
    "nexus": ["03-projects", "05-tasks-done", "07-reports"],
    "fleetos": ["02-vehicles", "04-map-route", "05-deliveries"],
    "insightiq": ["03-revenue", "05-departments", "06-alerts"],
    "aurel": ["concierge-chat", "climate", "lighting"],
}[slug]
INTRO_S, SCENE_S, END_S = 5.0, 2.6, 2.6
XF = [0.5, 0.4, 0.4, 0.5]  # crossfades between consecutive segments

def ease(t): return 0.5 - 0.5 * math.cos(math.pi * min(max(t, 0), 1))

def backdrop(w, h):
    top, bot = np.array([244, 245, 247.]), np.array([233, 235, 239.])
    g = np.linspace(0, 1, h)[:, None, None]
    return Image.fromarray(np.broadcast_to(top + (bot - top) * g, (h, w, 3)).astype(np.uint8))

def ui_plate(path):
    """Real screenshot at native pixels on a soft studio backdrop, 16:9."""
    shot = Image.open(path).convert("RGB")
    shot = shot.crop((0, 0, 2400, min(shot.height, 1248)))
    cw = round(2400 / 0.86); ch = round(cw * 9 / 16)
    canvas = backdrop(cw, ch)
    x, y = (cw - shot.width) // 2, (ch - shot.height) // 2
    mask = Image.new("L", shot.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, *shot.size), 28, fill=255)
    shadow = Image.new("L", (cw, ch), 0); ImageDraw.Draw(shadow).rounded_rectangle((x, y + 30, x + shot.width, y + shot.height + 30), 28, fill=60)
    canvas.paste((20, 24, 32), (0, 0), shadow.filter(ImageFilter.GaussianBlur(50)))
    canvas.paste(shot, (x, y), mask)
    return canvas

def zoom_frame(img, z, cx=0.5, cy=0.5):
    """Crop a 16:9 window 1/z of the image around (cx,cy), resample to WxH with subpixel precision."""
    w, h = img.width / z, img.height / z
    x0 = (img.width - w) * cx; y0 = (img.height - h) * cy
    return img.transform((W, H), Image.EXTENT, (x0, y0, x0 + w, y0 + h), Image.BICUBIC)

def studio_plate():
    """AI studio photo (blank monitor) with the real UI screenshot perspective-warped onto the screen, at 1.5x."""
    S = 1.5
    studio = Image.open("studio.png").convert("RGB")
    studio = studio.resize((round(studio.width * S), round(studio.height * S)), Image.LANCZOS)
    quad = [(431, 101), (2271, 134), (2271, 1121), (431, 1136)]  # TL TR BR BL, measured on studio.png
    quad = [(x * S, y * S) for x, y in quad]
    shot = Image.open(f"frames/{slug}/01-overview.png").convert("RGB")
    shot = shot.crop((0, 0, 2400, round(2400 / 1.822)))
    w, h = shot.size
    src = [(0, 0), (w, 0), (w, h), (0, h)]
    A, b = [], []
    for (X, Y), (x, y) in zip(quad, src):  # output (X,Y) -> input (x,y)
        A += [[X, Y, 1, 0, 0, 0, -x * X, -x * Y], [0, 0, 0, X, Y, 1, -y * X, -y * Y]]; b += [x, y]
    coeffs = np.linalg.solve(np.array(A, float), np.array(b, float))
    warped = shot.transform(studio.size, Image.PERSPECTIVE, tuple(coeffs), Image.BICUBIC)
    mask = Image.new("L", studio.size, 0); ImageDraw.Draw(mask).polygon(quad, fill=255)
    studio.paste(warped, (0, 0), mask.filter(ImageFilter.GaussianBlur(1.2)))
    return studio.crop((0, round(4 * S), studio.width, round(1516 * S)))

def push_frame(img, z, cx, cy):
    w, h = img.width / z, img.height / z
    x0 = min(max(cx * img.width - w / 2, 0), img.width - w); y0 = min(max(cy * img.height - h / 2, 0), img.height - h)
    return img.transform((W, H), Image.EXTENT, (x0, y0, x0 + w, y0 + h), Image.BICUBIC)

def segment_frames(kind, src, dur, t0=0.0, t1=1.0):
    n = round(dur * FPS)
    if kind == "intro":
        if src.endswith(".mp4"):
            raw = subprocess.run([FF, "-v", "error", "-i", src, "-vf", f"fps={FPS},scale={W}:{H}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
            fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
            return [fr[min(i, len(fr) - 1)] for i in range(n)]
        # fallback: camera push-in over the composite keyframe (no AI motion)
        img = studio_plate()
        out = []
        for i in range(n):
            e = ease(i / (n - 1))
            out.append(np.asarray(push_frame(img, 1 + 0.45 * e, 0.5 + (1351 / 2688 - 0.5) * e, 0.5 + (616 / 1512 - 0.5) * e)))
        return out
    if kind == "ui":
        plate = ui_plate(f"frames/{slug}/{src}.png")
        # one continuous camera move across all UI scenes, so crossfades only change the content
        return [np.asarray(zoom_frame(plate, 1.0 + 0.08 * ease(t0 + (t1 - t0) * i / (n - 1)), 0.5, 0.45)) for i in range(n)]
    card = np.asarray(Image.open(src).convert("RGB"))
    return [card] * n

step = SCENE_S - XF[1]; span = step * (len(SCENES) - 1) + SCENE_S
segs = [segment_frames("intro", intro, INTRO_S)] + [segment_frames("ui", s, SCENE_S, k * step / span, (k * step + SCENE_S) / span) for k, s in enumerate(SCENES)] + [segment_frames("card", f"cards/{slug}-end.png", END_S)]

enc = subprocess.Popen([FF, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
count = 0
prev_tail = None
for k, seg in enumerate(segs):
    xf_in = round(XF[k - 1] * FPS) if k > 0 else 0
    xf_out = round(XF[k] * FPS) if k < len(segs) - 1 else 0
    for i in range(xf_in):  # blend previous tail into this head
        a = ease((i + 1) / (xf_in + 1))
        f = (prev_tail[i].astype(np.float32) * (1 - a) + seg[i].astype(np.float32) * a).astype(np.uint8)
        enc.stdin.write(f.tobytes()); count += 1
    body = seg[xf_in: len(seg) - xf_out]
    for f in body: enc.stdin.write(np.ascontiguousarray(f).tobytes()); count += 1
    prev_tail = seg[len(seg) - xf_out:]
enc.stdin.close(); enc.wait()
assert enc.returncode == 0
print(out, count, "frames", round(count / FPS, 2), "s")
