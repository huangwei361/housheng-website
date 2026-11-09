# -*- coding: utf-8 -*-
"""对照联表: 原海报 | 当前 clean 裁图"""
import os
from PIL import Image, ImageDraw

ROOT = r'C:\Users\64549\.minimax\大健康公司'
SRC = os.path.join(ROOT, 'website', 'shop', 'assets', 'products')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'cmp_sheet.jpg')

IDS = ['aalkidz-d3k2', 'aalkidz-liver', 'aalkidz-vd3-calcium', 'synutra-milk-white',
       'synutra-protein-red', 'xiandao-seabass', 'yixian-inulin', 'yuewo-oat', 'geben-protein-bar']

CELL, PAD, LBL = 300, 10, 24
rows = len(IDS)
W = CELL * 2 + PAD * 3
H = rows * (CELL + PAD + LBL) + PAD
s = Image.new('RGB', (W, H), (235, 235, 235))
d = ImageDraw.Draw(s)

for i, pid in enumerate(IDS):
    y = PAD + i * (CELL + PAD + LBL)
    for j, name in enumerate([pid + '.jpg', 'clean-' + pid + '.jpg']):
        p = os.path.join(SRC, name)
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert('RGB')
        w, h = im.size
        sc = min(CELL / w, CELL / h)
        im2 = im.resize((int(w * sc), int(h * sc)), Image.LANCZOS)
        x = PAD + j * (CELL + PAD)
        s.paste(im2, (x + (CELL - im2.size[0]) // 2, y + (CELL - im2.size[1]) // 2))
        d.rectangle([x, y, x + CELL, y + CELL], outline=(150, 150, 150))
        d.text((x + 3, y + CELL + 5), f'{name}  {w}x{h}', fill=(10, 10, 10))

s.save(OUT, 'JPEG', quality=88)
print('saved', OUT, s.size)
