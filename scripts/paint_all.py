import sys, math, random
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paint import Scene, hexrgb, jitter, SS
out = sys.argv[1]

# ---------- extras ----------
def rain(s, d):
    r = s.rnd
    for _ in range(int(s.w * s.h / 900)):
        x, y = r.uniform(0, s.w), r.uniform(0, s.h)
        c = jitter(hexrgb(r.choice(["#CFE0F2", "#A9C6E8", "#E8F0FA"])), r, 8)
        d.line([(x * SS, y * SS), ((x - 7) * SS, (y + 22) * SS)], fill=c + (170,), width=int(2.2 * SS))

def snow(s, d):
    r = s.rnd
    for _ in range(int(s.w * s.h / 1100)):
        x, y, rr = r.uniform(0, s.w), r.uniform(0, s.h), r.uniform(2, 4.5)
        d.ellipse([(x - rr) * SS, (y - rr) * SS, (x + rr) * SS, (y + rr) * SS], fill=(250, 250, 255, 235))

def city(s, d):
    r = s.rnd
    x = -10
    while x < s.w:
        bw, bh = r.randint(36, 70), r.randint(70, 210)
        top = s.h * 0.86 - bh
        for k in range(int(bw * bh / 40)):  # building painted with vertical strokes
            px, py = r.uniform(x, x + bw), r.uniform(top, s.h * 0.86)
            c = jitter(hexrgb("#1A1F45"), r, 10)
            d.line([(px * SS, py * SS), (px * SS, (py + 9) * SS)], fill=c + (255,), width=int(4 * SS))
        for k in range(int(bw * bh / 500)):
            wx, wy = r.uniform(x + 4, x + bw - 8), r.uniform(top + 6, s.h * 0.84)
            c = jitter(hexrgb("#F6D24A"), r, 14)
            d.rectangle([wx * SS, wy * SS, (wx + 6) * SS, (wy + 8) * SS], fill=c + (255,))
        x += bw + r.randint(4, 14)

def code(s, d):
    r = s.rnd
    for _ in range(26):
        x, y, w = r.uniform(30, s.w - 220), r.uniform(30, s.h * 0.8), r.uniform(40, 200)
        c = jitter(hexrgb(r.choice(["#7FD1B9", "#A9C6E8", "#F2D16B"])), r, 12)
        for k in range(int(w / 10)):
            px = x + k * 10
            d.line([(px * SS, y * SS), ((px + 11) * SS, (y + r.uniform(-1, 1)) * SS)], fill=c + (230,), width=int(5 * SS))

def waves(s, d):
    r = s.rnd
    for row in range(6):
        y0 = s.h * 0.66 + row * 24
        for k in range(14):
            x0 = k * 64 + r.uniform(-12, 12) + row * 18
            pts = [((x0 + t * 5) * SS, (y0 - 10 * math.sin(t / 10 * math.pi)) * SS) for t in range(11)]
            d.line(pts, fill=(240, 246, 252, 220), width=int(3.4 * SS), joint="curve")

def steam_cup(s, d):
    cx, cy = s.w * 0.5, s.h * 0.78
    for i in range(3):
        x = cx - 50 + i * 50
        pts = [((x + 12 * math.sin(t / 4)) * SS, (cy - 70 - t * 9) * SS) for t in range(12)]
        d.line(pts, fill=(255, 250, 240, 200), width=int(7 * SS), joint="curve")
    d.rounded_rectangle([(cx - 90) * SS, (cy - 60) * SS, (cx + 90) * SS, (cy + 40) * SS], radius=40 * SS, fill=(248, 238, 214, 255), outline=(34, 48, 90, 255), width=5 * SS)
    d.arc([(cx + 70) * SS, (cy - 40) * SS, (cx + 120) * SS, (cy + 10) * SS], -90, 90, fill=(34, 48, 90, 255), width=5 * SS)

def eyes(s, d):
    for x in (s.w * 0.42, s.w * 0.58):
        y = s.h * 0.42
        d.ellipse([(x - 46) * SS, (y - 32) * SS, (x + 46) * SS, (y + 32) * SS], fill=(252, 246, 234, 255), outline=(34, 48, 90, 255), width=5 * SS)
        d.ellipse([(x - 6) * SS, (y - 12) * SS, (x + 22) * SS, (y + 16) * SS], fill=(34, 48, 90, 255))

def mangoes(s, d):
    r = s.rnd
    for _ in range(12):
        x, y = r.uniform(30, s.w - 30), r.uniform(s.h * 0.45, s.h * 0.72)
        s.disc(d, x, y, r.uniform(10, 15), ["#F2A33A", "#F7C55A", "#E2862A"], 3)

def lights(s, d):
    r = s.rnd
    pts = [(x * SS, (40 + 26 * math.sin(x / s.w * math.pi * 2)) * SS) for x in range(0, s.w + 10, 10)]
    d.line(pts, fill=(30, 30, 60, 255), width=2 * SS)
    for i in range(0, s.w, 46):
        y = 40 + 26 * math.sin(i / s.w * math.pi * 2) + 10
        s.disc(d, i + 10, y, 7, [r.choice(["#F6D24A", "#F3A6A0", "#A9E0F2", "#C8F0B0"]), "#FFFFFF"], 2.2)

def peaks(s, d):
    pass

# palettes
NIGHT = ["#14224F", "#1B3175", "#24439A", "#2F55A8", "#3D6BB3"]
DUSK = ["#2A3B7A", "#4A5FA6", "#7C8FC9", "#D79A7B", "#F0B97A"]
DAY = ["#5D88C4", "#7FA6D6", "#A6C4E6", "#CFE0F2", "#F2E6B8"]
GOLDEN = ["#F2B45A", "#F5C77A", "#F7D99A", "#F9E6B8"]
WHEAT = ["#E3B23C", "#D9A12E", "#C98A26", "#B5761F"]
MEADOW = ["#7A9B4C", "#6A8A3F", "#5A7834", "#4A672A"]
BLUEHILL = ["#3E6E9E", "#2F5A86", "#24486E"]

def H(b, a, f, p, c): return (b, a, f, p, c)

rooms = {
 "rainy-lahore": dict(sky=NIGHT, hills=[H(330, 30, 1.1, 0.2, BLUEHILL), H(410, 20, 1.7, 1.8, ["#28406E", "#1F3358", "#172744"])], celestial=(600, 110, 34, ["#F6D24A", "#FFF0A8", "#E8B93A"]), vortices=[(260, 140, 0.9, 90)], extras=[rain]),
 "chai-dhaba": dict(sky=GOLDEN + ["#E8A86A"], hills=[H(360, 18, 1.2, 0.5, ["#C98A5A", "#B37548", "#9C6038"])], celestial=(150, 110, 40, ["#FFF0C0", "#FFE08A", "#F6C55A"]), extras=[steam_cup]),
 "library-silence": dict(sky=DAY, hills=[H(320, 30, 1.0, 1.2, ["#93B07A", "#7E9C66", "#6A8854"]), H(400, 22, 1.5, 2.6, MEADOW)], celestial=(620, 100, 36, ["#FFF0C0", "#FFE08A", "#F6D24A"]), vortices=[(250, 120, 0.6, 80)]),
 "exam-raat": dict(sky=["#1A1440", "#2A1E5C", "#4A2A6E", "#8A3A5A", "#C2553F"], hills=[H(360, 26, 1.3, 0.8, ["#3A1E3E", "#2C1630", "#1E0F22"])], celestial=(560, 120, 40, ["#F6D24A", "#FFF0A8", "#E8B93A"]), vortices=[(250, 140, 1.0, 100)], stars=6),
 "sea-view": dict(sky=DAY, hills=[H(300, 8, 1.0, 0, ["#3D7FB8", "#2F6CA3", "#25598C", "#1C4876"]), H(440, 14, 2.0, 1.0, ["#E8D29A", "#DCC082", "#CDAE6E"])], celestial=(620, 100, 36, ["#FFF6D0", "#FFE08A", "#F6D24A"]), vortices=[(300, 110, 0.6, 90)], extras=[waves]),
 "hunza-sunrise": dict(sky=["#5D6FB0", "#9C88C0", "#E3A08A", "#F4C38A", "#F8DDA8"], hills=[H(240, 70, 1.6, 0.3, ["#7A86B8", "#6A74A6", "#59628F"]), H(350, 30, 1.2, 2.0, ["#C49A6A", "#A97F55", "#8E6644"]), H(430, 18, 1.8, 3.1, MEADOW)], celestial=(560, 120, 34, ["#FFF6D0", "#FFE7A0", "#F8CF6A"])),
 "lofi-bedroom": dict(sky=["#1E2454", "#2C3474", "#46489A", "#7068B0", "#9C8CC6"], hills=[H(400, 18, 1.2, 0.9, ["#3A2F6A", "#2E2556", "#221B42"])], celestial=(600, 140, 34, ["#FFF0A8", "#F6D24A", "#E8B93A"]), vortices=[(260, 220, 0.8, 90)], stars=5, extras=[lights]),
 "code-cave": dict(sky=["#0E1430", "#141C42", "#1A2554", "#1F2D62"], hills=[H(420, 14, 1.4, 1.2, ["#121836", "#0D122A"])], vortices=[(400, 250, 0.4, 160)], extras=[code]),
 "ammi-watching": dict(sky=["#E9A6A0", "#F0BBA8", "#F4CDB4", "#F7DEC4"], hills=[H(360, 24, 1.3, 0.4, ["#D98A7A", "#C47566", "#AE6254"])], vortices=[(150, 110, 0.6, 70), (650, 110, 0.6, 70)], extras=[eyes]),
 "sketchbook-cafe": dict(sky=GOLDEN, hills=[H(370, 22, 1.4, 1.5, ["#D99A4A", "#C4853A", "#AE702C"])], celestial=(640, 110, 40, ["#FFF6D0", "#FFE7A0", "#F8CF6A"]), vortices=[(250, 150, 0.7, 100)]),
 "metro-bus": dict(sky=NIGHT, hills=[H(445, 6, 1, 0, ["#141936", "#0F132A"])], celestial=(620, 100, 32, ["#F6D24A", "#FFF0A8", "#E8B93A"]), vortices=[(300, 120, 0.9, 90)], stars=5, extras=[city]),
 "mango-orchard": dict(sky=["#9EC0E6", "#BCD4EE", "#E6E4C4", "#F6DFA0"], hills=[H(300, 26, 1.2, 0.3, ["#6E9A48", "#5E8A3C", "#4E7830"]), H(420, 18, 1.8, 2.2, WHEAT)], celestial=(640, 90, 38, ["#FFF0C0", "#FFE08A", "#F6C55A"]), extras=[mangoes]),
 "cyber-lab": dict(sky=["#0C1C2A", "#10283A", "#16384C", "#1E4A5C"], hills=[H(420, 12, 1.2, 0.4, ["#0E2230", "#0A1824"])], vortices=[(560, 200, 0.5, 140)], extras=[code]),
 "monsoon-balcony": dict(sky=["#4E5D86", "#66779E", "#8292B4", "#A3B0C8"], hills=[H(360, 26, 1.1, 1.6, ["#5F7A6A", "#4E6858", "#3E5648"])], vortices=[(200, 120, 0.9, 110), (560, 90, 0.7, 90)], extras=[rain]),
 "starry-rooftop": dict(sky=NIGHT, hills=[H(420, 10, 1.0, 0.2, ["#2A2448", "#1E1A36"])], celestial=(140, 100, 30, ["#F6D24A", "#FFF0A8", "#E8B93A"]), vortices=[(430, 150, 1.0, 120)], stars=14),
 "campus-lawn": dict(sky=DAY, hills=[H(330, 22, 1.1, 0.9, ["#8DB86A", "#7AA65A", "#68944A"]), H(420, 16, 1.6, 2.4, MEADOW)], celestial=(120, 90, 34, ["#FFF6D0", "#FFE7A0", "#F8CF6A"]), vortices=[(500, 110, 0.6, 90)]),
 "writers-desk": dict(sky=DUSK, hills=[H(350, 26, 1.2, 0.5, ["#6A5A8E", "#574A78", "#453A62"]), H(430, 14, 1.8, 2.0, WHEAT)], celestial=(600, 120, 36, ["#FFE7A0", "#F8CF6A", "#F2B45A"]), vortices=[(240, 130, 0.8, 100)]),
 "snowy-murree": dict(sky=["#5D6FA0", "#7C8CB8", "#A3B0D0", "#CCD4E6"], hills=[H(280, 60, 1.8, 0.6, ["#E8ECF6", "#D2D9EC", "#BCC5E0"]), H(400, 20, 1.4, 2.0, ["#F4F6FB", "#E2E7F3"])], celestial=(620, 100, 30, ["#FFFFFF", "#F2F4FA", "#DCE2F0"]), vortices=[(250, 110, 0.7, 90)], extras=[snow]),
}
import os
os.makedirs(out + "/rooms", exist_ok=True)
for i, (rid, cfg) in enumerate(rooms.items()):
    Scene(800, 500, rid, cfg["sky"], cfg["hills"], cfg.get("celestial"), cfg.get("vortices"), cfg.get("stars", 0), 0.05, cfg.get("extras")).render(f"{out}/rooms/{rid}.webp")

# hero + footer
Scene(1600, 720, "hero",
  sky=["#16285E", "#1E3A8A", "#2B55A6", "#3D6BB3", "#5D88C4", "#2B55A6"],
  hills=[H(470, 40, 1.2, 0.6, BLUEHILL), H(560, 30, 1.6, 2.1, WHEAT), H(640, 22, 2.2, 4.0, ["#F2D16B", "#E3B23C", "#CC9A2E"])],
  celestial=(1270, 150, 58, ["#F6D24A", "#FFF0A8", "#E8B93A"]),
  vortices=[(520, 220, 1.0, 140), (850, 160, 0.8, 110), (300, 120, 0.5, 90)], stars=10, sky_dir=0.1).render(f"{out}/hero-night.webp")
Scene(1600, 320, "footer", sky=["#14224F", "#1B3175", "#24439A", "#1B3175"], hills=[],
  vortices=[(300, 160, 0.9, 110), (900, 140, 0.9, 120), (1400, 170, 0.8, 100)], stars=10, sky_dir=0.05).render(f"{out}/footer-night.webp")
print("done")
