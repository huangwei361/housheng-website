# -*- coding: utf-8 -*-
"""把 shop/assets/products 下的 12 张真实商品实拍拼成带编号的联表,便于确定裁切框"""
import os, glob
from PIL import Image, ImageDraw

ROOT = r'C:\Users\64549\.minimax\大健康公司'
SRC = os.path.join(ROOT, 'website', 'shop', 'assets', 'products')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'real_sheet.jpg')

files = sorted([f for f in glob.glob(os.path.join(SRC, '*.jpg'))])
files = [f for f in files if not os.path.basename(f).startswith('clean-')]

COLS, CELL, PAD, LBL = 4, 300, 10, 26
rows = (len(files) + COLS - 1) // COLS
W = COLS * (CELL + PAD) + PAD
H = rows * (CELL + PAD + LBL) + PAD

sheet = Image.new('RGB', (W, H), (245, 245, 245))
d = ImageDraw.Draw(sheet)

for i, f in enumerate(files):
    im = Image.open(f).convert('RGB')
    w, h = im.size
    # 等比缩放到 CELL
    sc = min(CELL / w, CELL / h)
    im2 = im.resize((max(1, int(w * sc)), max(1, int(h * sc))), Image.LANCZOS)
    c, r = i % COLS, i // COLS
    x = PAD + c * (CELL + PAD)
    y = PAD + r * (CELL + PAD + LBL)
    ox = x + (CELL - im2.size[0]) // 2
    oy = y + (CELL - im2.size[1]) // 2
    sheet.paste(im2, (ox, oy))
    d.rectangle([x, y, x + CELL, y + CELL], outline=(180, 180, 180))
    d.text((x + 2, y + CELL + 6), f'{i}: {os.path.basename(f)} [{w}x{h}]', fill=(20, 20, 20))

sheet.save(OUT, 'JPEG', quality=88)
print('saved', OUT, sheet.size, 'files:', len(files))
for i, f in enumerate(files):
    print(f'  {i} = {os.path.basename(f)}')
