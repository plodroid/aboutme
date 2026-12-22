"""Draws the animated Clawds in images/clawd/ as sprite strips (one image pixel = one Clawd pixel).

    python scripts/clawd.py        needs Pillow

Clawd's body is always the official one: 16 x 12 with 2 x 2 eyes, 4 x 4 arms and four 2 x 4 legs.
Only props and poses change. check() stops the build if the standing body is ever off by a pixel.
"""
from pathlib import Path
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "images" / "clawd"
C = {"o": "#d87756", "d": "#bf694d", "#": "#141413", "r": "#d64545", "R": "#a83236", "w": "#ffffff", "g": "#c9c9c9",
     "G": "#7d7d7d", "s": "#a9d3f0", "y": "#f3b34f", "b": "#7a4a26", "B": "#56331a", "n": "#3f3a7c"}

STAND = """
....oooooooooooooooo....
....oooooooooooooooo....
....oo##oooooooo##oo....
....oo##oooooooo##oo....
oooooooooooooooooooooooo
oooooooooooooooooooooooo
oooooooooooooooooooooooo
oooooooooooooooooooooooo
....oooooooooooooooo....
....oooooooooooooooo....
....oooooooooooooooo....
....oooooooooooooooo....
....oo..oo....oo..oo....
....oo..oo....oo..oo....
....oo..oo....oo..oo....
....oo..oo....oo..oo...."""
SQUASH = """
....oooooooooooooooo....
....oooooooooooooooo....
....oooooooooooooooo....
....oooooooooooooooo....
....oooooooooooooooo....
....oo##oooooooo##oo....
oooooo##oooooooo##oooooo
oooooooooooooooooooooooo
oooooooooooooooooooooooo
oooooooooooooooooooooooo
....oooooooooooooooo....
....oooooooooooooooo....
....dd..dd....dd..dd....
....oo..oo....oo..oo...."""
UP = """
.....oooo......oooo.....
.....oooo......oooo.....
.....oooo......oooo.....
.....oooo......oooo.....
....oooooooooooooooo....
....oooooooooooooooo....
....ooo##oooooo##ooo....
....oo#oo#oooo#oo#oo....
""" + "....oooooooooooooooo....\n" * 8 + "....oo..oo....oo..oo....\n" * 4
RISE = """
...oooo..........oooo...
...oooo..........oooo...
...oooo..........oooo...
...oooooooooooooooooo...
....oooooooooooooooo....
....oo##oooooooo##oo....
....oo##oooooooo##oo....
""" + "....oooooooooooooooo....\n" * 8 + "....oo..oo....oo..oo....\n" * 4
WAVE_A = """
................oooo....
................oooo....
................dddd....
............oooooooo....
....oooooooooooooooo....
....oooooooooooo##oo....
....oo##oooooooo##oo....
....oo##oooooooooooo....
....oooooooooooooooo....
""" + "oooooooooooooooooooo....\n" * 4 + "....oooooooooooooooo....\n" * 3 + "....oo..oo....oo..oo....\n" * 4
WAVE_B = """
..................oooo..
..................ooooo.
..................dddoo.
............oooooooodoo.
....oooooooooooooooodooo
....oooooooooooo##oodooo
....oo##oooooooo##oodooo
....oo##oooooooooooodooo
....oooooooooooooooo....
....oooooooooooooooo....
""" + "oooooooooooooooooooo....\n" * 4 + "....oooooooooooooooo....\n" * 2 + "....oo..oo....oo..oo....\n" * 4
SIT = """
.ddddoooooooooooo...........
.ddddoooooooooooo...........
.ddddoooooooooooo...........
.ddddoo##oooooo##...........
.ddddoo##oooooo##...........
"""
FEET = """
ddd.ooo...ooo.ooo%s..gg...
dd..oo....oo..oo..gggggg...."""
TYPE = [SIT + """.ddddoooooooooooo...........
.ddddooooooooooooooo........
.ddddoooooooooooooood......g
.ddddoooooooooooooood.....gg
.ddddoooooooooooooood....gg.
.ddddoooooooooooodddd...gg..
.dd..oo....oo..oo......gg...""" + FEET % ("...",),
        SIT + """.ddddooooooooooooooo........
.ddddooooooooooooooo........
.ddddooooooooooooooo........
.ddddooooooooooooooo.......g
.ddddoooooooooooo.........gg
.ddddoooooooooooodddd....gg.
.dd..oo....oo..oodddd...gg..""" + FEET % ("ddd",),
        SIT + """.ddddoooooooooooodddd.......
.ddddoooooooooooodddd.......
.ddddoooooooooooooood.......
.ddddoooooooooooooood......g
.ddddoooooooooooooood.....gg
.ddddoooooooooooooooo....gg.
.dd..oo....oo..ooooo....gg..""" + FEET % ("...",)]


def rows(art):
    return [r for r in art.split("\n") if r]


class Canvas:
    def __init__(self, w, h):
        self.im = Image.new("RGBA", (w, h))

    def box(self, x, y, w, h, c):
        if w > 0 and h > 0:
            self.im.paste(C[c], (x, y, x + w, y + h))

    def art(self, art, x, y):
        """Pastes art with its bottom row on line y."""
        art = rows(art)
        for j, r in enumerate(art):
            for i, c in enumerate(r):
                if c != ".":
                    self.box(x + i, y - len(art) + 1 + j, 1, 1, c)
        return self


def body(c, x, y, legs=(4, 4, 4, 4), eyes="open"):
    """Head, trunk and legs without arms. x, y is the top left of the trunk."""
    c.box(x, y, 16, 12, "o")
    for lx, n in zip((0, 4, 10, 14), legs):
        c.box(x + lx, y + 12, 2, n, "o")
    for side, ex in enumerate((x + 2, x + 12)):
        if eyes == "open":
            c.box(ex, y + 2, 2, 2, "#")
        elif eyes == "shut":
            c.box(ex, y + 3, 2, 1, "#")
        else:                                       # squeezed: > <
            for j, i in enumerate((0, 1, 0)):
                c.box(ex + (i if side == 0 else 1 - i), y + 1 + j + 1, 1, 1, "#")


def headband(c, x, y, flap):
    c.box(x, y, 16, 1, "r")
    c.box(x, y + 1, 16, 1, "R")
    c.box(x + 16, y, 2, 1, "r")
    c.box(x + 17, y + 1 + flap, 2, 1, "R")


def hop():
    W, H, G = 24, 28, 27
    seq = [(STAND, 0)] * 9 + [("blink", 0)] + [(STAND, 0)] * 5 + [(SQUASH, 0), (RISE, 2), (UP, 5), (UP, 7), (UP, 7), (UP, 5), (RISE, 2), (SQUASH, 0)]
    out = []
    for art, up in seq:
        c = Canvas(W, H)
        c.art(STAND if art == "blink" else art, 0, G - up)
        if art == "blink":
            for ex in (6, 16):
                c.box(ex, G - 13, 2, 1, "o")
        out.append(c)
    return out, 100


def wave():
    seq = [STAND] * 7 + [SQUASH] + [WAVE_B, WAVE_A] * 5 + [SQUASH]
    return [Canvas(24, 21).art(a, 0, 20) for a in seq], 110


def typing():
    order = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 0]
    return [Canvas(28, 14).art(TYPE[i], 0, 13) for i in order], 110


def curl():
    """Dumbbell curls, one arm at a time. lift 0..3 is how far the weight is up."""
    def arm(c, x, y, side, lift):
        ax = x - 4 if side < 0 else x + 16
        hx, hy = [(0, 0), (2, 0), (2, -3), (0, -4)][lift]
        c.box(ax, y + 4, 4, 4, "o")
        hand = ax + side * hx
        c.box(hand, y + 4 + hy, 4, 4, "o")
        wx, wy = hand + 2 + side * 1, y + 4 + hy + (4 if lift < 2 else -2)
        c.box(wx - 4, wy, 8, 1, "G")
        c.box(wx - 5, wy - 2, 3, 5, "g"); c.box(wx + 2, wy - 2, 3, 5, "g")
        c.box(wx - 5, wy + 2, 3, 1, "G"); c.box(wx + 2, wy + 2, 3, 1, "G")
    up = [0, 1, 2, 3, 3, 2, 1, 0]
    out = []
    for side in (-1, 1):
        for k, lift in enumerate(up):
            c = Canvas(38, 22)
            x, y = 11, 6
            arm(c, x, y, side, lift)
            arm(c, x, y, -side, 0)
            body(c, x, y, eyes="squeeze" if lift >= 2 else "open")
            headband(c, x, y, k // 2 % 2)
            if 3 <= k <= 5:
                sx = x - 1 if side > 0 else x + 18
                c.box(sx, y - 2 - (k - 3), 1, 2, "s")
            out.append(c)
    return out, 120


def boxing():
    """Two jabs to the left (where the bag hangs), one to the right."""
    def glove(c, x, y, side, reach):
        ax = x - 4 - reach if side < 0 else x + 16
        c.box(ax, y + 4, 4 + reach, 4, "o")
        gx = ax - 5 if side < 0 else ax + 4 + reach
        c.box(gx, y + 3, 5, 6, "r")
        c.box(gx, y + 8, 5, 1, "R")
        c.box(ax if side < 0 else gx - 1, y + 4, 1, 4, "w")
        return gx if side < 0 else gx + 4
    seq = [(0, 0, 0), (0, 0, 1), (4, 0, 0), (8, 0, 0), (8, 0, 0), (3, 0, 0), (0, 0, 1), (8, 0, 0), (8, 0, 0), (2, 0, 0), (0, 0, 1), (0, 0, 0),
           (0, 4, 0), (0, 8, 0), (0, 8, 0), (0, 3, 0), (0, 0, 1), (0, 0, 0)]
    out = []
    for k, (l, r, bob) in enumerate(seq):
        c = Canvas(56, 20)
        x, y = 20 + (r > 3) - (l > 3), 4 + bob
        a, b = glove(c, x, y, -1, l), glove(c, x, y, 1, r)
        body(c, x, y, legs=(4 - bob,) * 4)
        headband(c, x, y, k % 2)
        for hit, tip, side in ((l, a, -1), (r, b, 1)):
            if hit == 8:
                for dx, dy in ((2, 0), (1, 3), (1, 8), (2, 10), (3, 5)) if k % 2 else ((1, 1), (3, 3), (3, 8), (1, 9)):
                    c.box(max(0, min(55, tip + side * dx)), y + dy, 1, 1, "y" if dy % 2 else "w")
        out.append(c)
    return out, 90


def boss():
    """Tie, briefcase and a walk that goes places."""
    out = []
    steps = [(4, 3, 3, 4, 0), (4, 4, 4, 4, 1), (3, 4, 4, 3, 0), (4, 4, 4, 4, 1)]
    for k in range(8):
        *legs, bob = steps[k % 4]
        c = Canvas(34, 18)
        x, y = 5, 1 + bob
        sway = 1 if k % 4 == 0 else 0
        c.box(x - 4, y + 4 + sway, 4, 4, "o")
        c.box(x + 16, y + 4 - sway, 4, 4, "o")
        body(c, x, y, legs=[n - bob for n in legs], eyes="shut" if k == 6 else "open")
        c.box(x + 6, y + 4, 4, 1, "w")
        c.box(x + 7, y + 4, 2, 2, "n")
        c.box(x + 7, y + 6, 2, 1, "#")
        c.box(x + 7, y + 7, 2, 2, "n")
        c.box(x + 6, y + 9, 4, 2, "n")
        bx, by = x + 14 + sway, y + 9 - sway
        c.box(bx + 3, by - 1, 5, 1, "G")
        c.box(bx, by, 11, 6, "b"); c.box(bx, by + 5, 11, 1, "B"); c.box(bx, by + 2, 11, 1, "B")
        c.box(bx + 5, by + 2, 1, 1, "y")
        out.append(c)
    return out, 140


def sticker(im):
    """White die-cut border, like the sticker PNGs. Keeps the black eyes and props readable on the black page."""
    big = Image.new("RGBA", (im.width + 2, im.height + 2))
    big.paste(im, (1, 1))
    out = Image.new("RGBA", big.size)
    out.paste(C["w"], (0, 0), big.getchannel("A").filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(big)
    return out


def check():
    a, b = Canvas(24, 16).art(STAND, 0, 15), Canvas(24, 16)
    b.box(0, 4, 4, 4, "o"); b.box(20, 4, 4, 4, "o")
    body(b, 4, 0)
    assert a.im.tobytes() == b.im.tobytes(), "Clawd's body is off the official grid"


if __name__ == "__main__":
    check()
    OUT.mkdir(parents=True, exist_ok=True)
    for f in (hop, wave, typing, curl, boxing, boss):
        frames, ms = f()
        frames = [sticker(c.im) for c in frames]
        w, h = frames[0].size
        strip = Image.new("RGBA", (w * len(frames), h))
        for i, im in enumerate(frames):
            strip.paste(im, (i * w, 0))
        strip.save(OUT / f"{f.__name__}.png", optimize=True)
        print(f"{f.__name__}: --n:{len(frames)};--w:{w};--h:{h};--t:{len(frames) * ms / 1000:g}s")
