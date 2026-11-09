# -*- coding: utf-8 -*-
"""带坐标网格的右下角放大图,便于手工定位页码角标"""
import os
from PIL import Image, ImageDraw

ROOT = r'C:\Users\64549\.minimax\大健康公司'
SRC = os.path.join(ROOT, 'website', 'shop', 'assets', 'products')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'badge_grid.jpg')

IDS = ['aalkidz-d3k2', 'aalkidz-liver', 'aalkidz-vd3-calcium', 'synutra-milk-white',
       'geben-protein-bar', 'flord-lutein']

SC = 3
CW, CH = 200 * SC, 90 * SC   # 原图右下 200x90 区域放大 3 倍
s = Image.new('RGB', (CW + 20, len(IDS) * (CH + 26) + 10), (25, 25, 25))
d = ImageDraw.Draw(s)

for i, pid in enumerate(IDS):
    p = os.path.join(SRC, pid + '.jpg')
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert('RGB')
    W, H = im.size
    x0, y0 = W - 200, H - 90
    c = im.crop((x0, y0, W, H)).resize((CW, CH), Image.LANCZOS)
    y = 10 + i * (CH + 26)
    s.paste(c, (10, y))
    # 每 20 原图像素一条线(放大后 60px)
    for gx in range(0, 201, 20):
        d.line([(10 + gx * SC, y), (10 + gx * SC, y + CH)], fill=(255, 0, 0), width=1)
        d.text((10 + gx * SC + 2, y + 2), str(x0 + gx), fill=(255, 255, 0))
    for gy in range(0, 91, 20):
        d.line([(10, y + gy * SC), (10 + CW, y + gy * SC)], fill=(255, 0, 0), width=1)
        d.text((12, y + gy * SC + 2), str(y0 + gy), fill=(0, 255, 255))
    d.text((10, y + CH + 6), f'{pid}  ({W}x{H})  区域起点 x0={x0} y0={y0}', fill=(255, 255, 255))

s.save(OUT, 'JPEG', quality=92)
print('saved', OUT, s.size)
