#!/usr/bin/env python3
"""فحص بصري للقطات الشاشة: الألوان السائدة والنسبة غير الفارغة والمناطق."""
import sys
from PIL import Image
from collections import Counter

def analyze(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    small = im.resize((min(200, w), min(200, h)))
    px = list(small.getdata())
    n = len(px)

    def bucket(c):
        return (c[0] // 32 * 32, c[1] // 32 * 32, c[2] // 32 * 32)

    counts = Counter(bucket(p) for p in px)
    top = counts.most_common(6)

    # نسبة ألوان العلامة
    def near(p, t, tol=45):
        return all(abs(a - b) <= tol for a, b in zip(p, t))

    midnight = sum(1 for p in px if near(p, (23, 31, 80), 38)) / n
    royal = sum(1 for p in px if near(p, (41, 55, 127), 42)) / n
    gold = sum(1 for p in px if near(p, (197, 160, 74), 55)) / n
    ivory = sum(1 for p in px if near(p, (245, 240, 229), 25)) / n
    white = sum(1 for p in px if p[0] > 240 and p[1] > 240 and p[2] > 235) / n
    black = sum(1 for p in px if p[0] < 18 and p[1] < 18 and p[2] < 18) / n

    # تنوع الألوان = ليس صفحة فارغة
    uniq = len(counts)
    print(f"== {path.split('/')[-1]}  {w}x{h}")
    print(f"   unique-buckets={uniq}  midnight={midnight:.0%} royal={royal:.0%} gold={gold:.0%} ivory={ivory:.0%} white={white:.0%} black={black:.0%}")
    print(f"   top: {top[:4]}")
    # فحص مناطق (أعلى/وسط/أسفل)
    thirds = []
    for i in range(3):
        band = im.crop((0, h * i // 3, w, h * (i + 1) // 3)).resize((60, 20))
        bp = list(band.getdata())
        avg = tuple(sum(c[j] for c in bp) // len(bp) for j in range(3))
        thirds.append(avg)
    print(f"   band-avg RGB: top={thirds[0]} mid={thirds[1]} bottom={thirds[2]}")

for p in sys.argv[1:]:
    analyze(p)
