# -*- coding: utf-8 -*-
"""把评价晒单图压到 512x512 q80（页面按 80x80 显示，512 已覆盖 2x 高清屏）。"""
import os
from PIL import Image

ROOT = r'C:\Users\64549\.minimax\大健康公司'
D = os.path.join(ROOT, 'website', 'assets', 'generated')

NAMES = [
    'review-d3k2-1', 'review-d3k2-2', 'review-d3k2-3',
    'review-bcomplex-1', 'review-omega3-1',
    'review-probiotic-1', 'review-probiotic-2',
    'review-protein-1', 'review-sleeptime-1',
]
SZ = 512
for n in NAMES:
    p = os.path.join(D, n + '.jpg')
    if not os.path.exists(p):
        print('MISSING', n)
        continue
    before = os.path.getsize(p)
    im = Image.open(p).convert('RGB')
    w, h = im.size
    if w != h:                      # 居中裁成正方形
        s = min(w, h)
        im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    im = im.resize((SZ, SZ), Image.LANCZOS)
    im.save(p, 'JPEG', quality=80, optimize=True, progressive=True)
    after = os.path.getsize(p)
    print('%-22s %6.0fKB -> %5.0fKB  %dx%d' % (n, before / 1024, after / 1024, SZ, SZ))
