# -*- coding: utf-8 -*-
"""截出各海报的右下角(页码角标)与右上角(关闭按钮),用于定位抹除区域"""
import os
from PIL import Image, ImageDraw

ROOT = r'C:\Users\64549\.minimax\大健康公司'
SRC = os.path.join(ROOT, 'website', 'shop', 'assets', 'products')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'corners.jpg')

IDS = ['aalkidz-d3k2', 'aalkidz-liver', 'aalkidz-vd3-calcium', 'synutra-milk-white',
       'synutra-protein-red', 'xiandao-seabass', 'yixian-inulin', 'yuewo-oat',
       'geben-protein-bar', 'aalkidz-d3-senior', 'aalkidz-lutein', 'flord-lutein']

# 裁剪区域(原图 720x627): 右下角 160x70 / 右上角 80x80
ZONES = [('右下角', (560, 557, 720, 627)), ('右上角', (640, 0, 720, 80))]

SC = 2  # 放大倍数
CW, CH = 160 * SC, 70 * SC
CELLW = CW + 20
H = len(IDS) * (CH + 30) + 20
W = CELLW * 2 + 30
s = Image.new('RGB', (W, H), (30, 30, 30))
d = ImageDraw.Draw(s)

for i, pid in enumerate(IDS):
    p = os.path.join(SRC, pid + '.jpg')
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert('RGB')
    for j, (label, z) in enumerate(ZONES):
        x0, y0, x1, y1 = z
        c = im.crop((x0, y0, min(x1, im.width), min(y1, im.height))).resize(
            (CW, int((min(y1, im.height) - min(y0, im.height)) * SC)), Image.LANCZOS)
        x = 10 + j * (CELLW + 10)
        y = 10 + i * (CH + 30)
        s.paste(c, (x, y))
        d.text((x + 4, y + CH + 4), f'{pid} {label} {z}', fill=(255, 255, 255))

s.save(OUT, 'JPEG', quality=90)
print('saved', OUT, s.size)
