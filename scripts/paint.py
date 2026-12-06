"""Van-Gogh-ish brushstroke painter.

Paints scenes as thousands of short curved strokes that follow a flow field:
swirling vortices in the sky, contour-following strokes on hills, concentric
rings around the moon/sun. Output: WebP images.
"""
import math, random, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SS = 2  # supersampling for anti-aliasing


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def jitter(rgb, rnd, amt=18):
    return tuple(max(0, min(255, c + rnd.randint(-amt, amt))) for c in rgb)


class Scene:
    def __init__(self, w, h, seed, sky, hills, celestial=None, vortices=None, stars=0, sky_dir=0.0, extras=None):
        self.w, self.h = w, h
        self.rnd = random.Random(seed)
        self.sky = [hexrgb(c) for c in sky]          # list of colours, top -> bottom
        self.hills = hills                            # list of (base_y, amp, freq, phase, [colours])
        self.celestial = celestial                    # (x, y, r, [colours]) or None
        self.vortices = vortices or []                # (x, y, strength, radius)
        self.stars = stars
        self.sky_dir = sky_dir
        self.extras = extras or []

    # ---------- geometry ----------
    def hill_y(self, i, x):
        base, amp, freq, phase, _ = self.hills[i]
        return base + amp * math.sin(x / self.w * freq * 2 * math.pi + phase) + amp * 0.35 * math.sin(x / self.w * freq * 5.3 + phase * 2)

    def region(self, x, y):
        """-1 = sky, i = hill layer i (front-most wins)."""
        r = -1
        for i in range(len(self.hills)):
            if y >= self.hill_y(i, x):
                r = i
        return r

    def field(self, x, y):
        reg = self.region(x, y)
        if reg >= 0:
            # follow the hill contour
            dx = 1.0
            dy = (self.hill_y(reg, x + 1) - self.hill_y(reg, x - 1)) / 2
            a = math.atan2(dy, dx) + 0.15 * math.sin(y * 0.05)
            return a
        a = self.sky_dir + 0.35 * math.sin(y / self.h * 9 + x / self.w * 4)
        vx, vy = math.cos(a), math.sin(a)
        for (cx, cy, s, rad) in self.vortices:
            dx, dy = x - cx, y - cy
            d = math.hypot(dx, dy) + 1e-3
            f = s * math.exp(-(d / rad) ** 2) * 2.2
            vx += -dy / d * f
            vy += dx / d * f
        if self.celestial:
            cx, cy, cr, _ = self.celestial
            dx, dy = x - cx, y - cy
            d = math.hypot(dx, dy) + 1e-3
            f = 2.5 * math.exp(-((d - cr * 1.6) / (cr * 1.2)) ** 2)
            vx += -dy / d * f
            vy += dx / d * f
        return math.atan2(vy, vx)

    def colour_at(self, x, y):
        reg = self.region(x, y)
        if reg >= 0:
            cols = self.hills[reg][4]
            t = (y - self.hill_y(reg, x)) / max(1, self.h - self.hill_y(reg, x))
            return hexrgb(cols[min(len(cols) - 1, int(t * len(cols) + self.rnd.random() * 1.2))])
        t = y / self.h
        idx = min(len(self.sky) - 1, int(t * len(self.sky) + self.rnd.uniform(-0.6, 0.6)))
        return self.sky[max(0, idx)]

    # ---------- painting ----------
    def stroke(self, draw, x, y, colour, length, width, field=None):
        pts = [(x, y)]
        for _ in range(length):
            a = field(x, y) if field else self.field(x, y)
            x += math.cos(a) * 3
            y += math.sin(a) * 3
            pts.append((x, y))
        sp = [(px * SS, py * SS) for px, py in pts]
        # darker underside then the colour: gives a thick "impasto" feel
        shade = tuple(int(c * 0.72) for c in colour)
        off = [(px + 1.5 * SS, py + 1.5 * SS) for px, py in sp]
        draw.line(off, fill=shade + (110,), width=int(width * SS), joint="curve")
        draw.line(sp, fill=colour + (255,), width=int(width * SS), joint="curve")
        hi = tuple(min(255, int(c * 1.18 + 12)) for c in colour)
        draw.line(sp[: max(2, len(sp) // 2)], fill=hi + (120,), width=max(1, int(width * SS * 0.35)), joint="curve")

    def ring_strokes(self, draw, cx, cy, r_in, r_out, colours, n, width, spiral=0.0):
        rnd = self.rnd
        for _ in range(n):
            rr = rnd.uniform(r_in, r_out)
            a0 = rnd.uniform(0, 2 * math.pi)
            span = rnd.uniform(0.25, 0.6) * (30 / max(rr, 30))
            pts = []
            for k in range(8):
                a = a0 + span * k / 7
                r2 = rr - spiral * k
                pts.append(((cx + r2 * math.cos(a)) * SS, (cy + r2 * math.sin(a)) * SS))
            c = jitter(hexrgb(rnd.choice(colours)), rnd, 14)
            draw.line([(px + 1.5 * SS, py + 1.5 * SS) for px, py in pts], fill=tuple(int(v * 0.75) for v in c) + (90,), width=int(width * SS), joint="curve")
            draw.line(pts, fill=c + (255,), width=int(width * SS), joint="curve")

    def disc(self, draw, cx, cy, r, colours, width=5):
        # filled disc built from short curved strokes
        rnd = self.rnd
        draw.ellipse([(cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS], fill=hexrgb(colours[0]) + (255,))
        self.ring_strokes(draw, cx, cy, 2, r - 2, colours, int(r * 3.2), width)

    def render(self, path, density=1.0):
        rnd = self.rnd
        W, H = self.w * SS, self.h * SS
        img = Image.new("RGBA", (W, H), self.sky[len(self.sky) // 2] + (255,))
        # base washes so no gaps show
        base = ImageDraw.Draw(img)
        for y in range(self.h):
            c = self.sky[min(len(self.sky) - 1, int(y / self.h * len(self.sky)))]
            base.line([(0, y * SS), (W, y * SS)], fill=c + (255,), width=SS)
        for i, (b, amp, fr, ph, cols) in enumerate(self.hills):
            poly = [(x * SS, self.hill_y(i, x) * SS) for x in range(0, self.w + 4, 4)] + [(W, H), (0, H)]
            base.polygon(poly, fill=hexrgb(cols[0]) + (255,))
        img = img.filter(ImageFilter.GaussianBlur(6 * SS))
        draw = ImageDraw.Draw(img, "RGBA")

        n = int(self.w * self.h / 80 * density)
        order = list(range(n))
        for _ in order:
            x = rnd.uniform(-10, self.w + 10)
            y = rnd.uniform(-10, self.h + 10)
            reg = self.region(x, y)
            colour = jitter(self.colour_at(x, y), rnd, 16)
            length = rnd.randint(4, 8) if reg >= 0 else rnd.randint(7, 15)
            width = rnd.uniform(3.4, 5.4) if reg >= 0 else rnd.uniform(2.8, 4.6)
            self.stroke(draw, x, y, colour, length, width)

        for (cx, cy, s, rad) in self.vortices:
            if s > 0.6:
                cols = ["#8FB3D9", "#C9DDF0", "#5B86C2", "#F2E6B8"]
                self.ring_strokes(draw, cx, cy, rad * 0.1, rad * 0.7, cols, int(rad * 1.3), 3.6, spiral=rad * 0.005)

        if self.celestial:
            cx, cy, cr, cols = self.celestial
            self.ring_strokes(draw, cx, cy, cr * 1.05, cr * 2.3, [cols[-1], cols[0], "#F6E7A8"], int(cr * 9), 4.0)
            self.disc(draw, cx, cy, cr, cols, 4.5)

        for _ in range(self.stars):
            sx, sy = rnd.uniform(20, self.w - 20), rnd.uniform(15, self.h * 0.45)
            if self.region(sx, sy) >= 0:
                continue
            sr = rnd.uniform(5, 11)
            self.ring_strokes(draw, sx, sy, sr * 1.1, sr * 2.2, ["#F2D16B", "#F7E7A1", "#CFE0F2"], int(sr * 5), 2.6)
            self.disc(draw, sx, sy, sr, ["#F6D24A", "#FFF0A8", "#E8B93A"], 2.6)

        for fn in self.extras:
            fn(self, draw)

        out = img.resize((self.w, self.h), Image.LANCZOS).convert("RGB")
        out.save(path, "WEBP", quality=86, method=6)
