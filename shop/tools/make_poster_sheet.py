# -*- coding: utf-8 -*-
"""原海报联表:看清每张供应商宣传图的完整构图,便于重设裁切框"""
import os, glob
from PIL import Image, ImageDraw

ROOT = r'C:\Users\64549\.minimax\大健康公司'
SRC = os.path.join(ROOT, 'website', 'shop', 'assets', 'products')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'poster_sheet.jpg')

IDS = ['aalkidz-d3k2', 'aalkidz-liver', 'aalkidz-vd3-calcium', 'synutra-milk-white',
       'synutra-protein-red', 'xiandao-seabass', 'yixian-inulin', 'yuewo-oat',
       'geben-protein-bar', 'aalkidz-d3-senior', 'aalkidz-lutein', 'flord-lutein']

COLS, CELL, PAD, LBL = 4, 330, 12, 28
rows = (len(IDS) + COLS - 1) // COLS
W = COLS * (CELL + PAD) + PAD
H = rows * (CELL + PAD + LBL) + PAD
s = Image.new('RGB', (W, H), (240, 240, 240))
d = ImageDraw.Draw(s)

for i, pid in enumerate(IDS):
    p = os.path.join(SRC, pid + '.jpg')
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert('RGB')
    w, h = im.size
    sc = min(CELL / w, CELL / h)
    im2 = im.resize((int(w * sc), int(h * sc)), Image.LANCZOS)
    c, r = i % COLS, i // COLS
    x = PAD + c * (CELL + PAD); y = PAD + r * (CELL + PAD + LBL)
    s.paste(im2, (x + (CELL - im2.size[0]) // 2, y + (CELL - im2.size[1]) // 2))
    d.rectangle([x, y, x + CELL, y + CELL], outline=(160, 160, 160))
    d.text((x + 2, y + CELL + 6), f'{pid}  {w}x{h}', fill=(15, 15, 15))

s.save(OUT, 'JPEG', quality=88)
print('saved', OUT, s.size)
