# -*- coding: utf-8 -*-
"""已生成 p-* 商品图联表(目视校验)"""
import os, glob
from PIL import Image, ImageDraw

ROOT = r'C:\Users\64549\.minimax\大健康公司'
GEN = os.path.join(ROOT, 'website', 'assets', 'generated')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'p_sheet.jpg')

files = sorted(glob.glob(os.path.join(GEN, 'p-*.jpg')))
CELL = 210
COLS = 6
rows = (len(files) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + 24)), 'white')
d = ImageDraw.Draw(sheet)

for i, f in enumerate(files):
    r, c = divmod(i, COLS)
    x, y = c * CELL, r * (CELL + 24)
    im = Image.open(f).convert('RGB')
    im.thumbnail((CELL - 8, CELL - 8))
    sheet.paste(im, (x + 4, y + 4))
    d.text((x + 6, y + CELL + 5), os.path.basename(f).replace('.jpg', ''), fill='black')

sheet.save(OUT, quality=86)
print('saved', OUT, sheet.size, len(files), 'images')
