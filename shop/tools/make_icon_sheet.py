# -*- coding: utf-8 -*-
"""小图位候选图联表(供目视挑选)"""
import os
from PIL import Image, ImageDraw

ROOT = r'C:\Users\64549\.minimax\大健康公司'
GEN = os.path.join(ROOT, 'website', 'assets', 'generated')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'icon_sheet.jpg')

names = ['shop-banner', 'store-front', 'consult-room', 'brand-team',
         'biz-nutrition-consult', 'biz-nutrition-ingredients', 'biz-nutrition-family',
         'biz-fitness-yoga', 'biz-fitness-pt', 'biz-fitness-pilates',
         'biz-gongfa-morning', 'biz-gongfa-baduanjin', 'biz-gongfa-meditation',
         'biz-tcm-massage', 'biz-tcm-moxa', 'biz-tcm-consult',
         'biz-mind-therapy', 'biz-mind-sleep', 'biz-mind-meditation',
         'biz-checkup-device', 'biz-checkup-consult', 'biz-checkup-team',
         'cat-nutrition', 'cat-fitness', 'cat-gongfa', 'cat-tcm', 'cat-mind', 'cat-checkup',
         'empty-cart', 'empty-chat', 'empty-search', 'empty-order']

CELL = 210
COLS = 6
rows = (len(names) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + 26)), 'white')
d = ImageDraw.Draw(sheet)

for i, n in enumerate(names):
    p = os.path.join(GEN, n + '.jpg')
    r, c = divmod(i, COLS)
    x, y = c * CELL, r * (CELL + 26)
    if os.path.exists(p):
        im = Image.open(p).convert('RGB')
        im.thumbnail((CELL - 8, CELL - 8))
        sheet.paste(im, (x + 4, y + 4))
    else:
        d.rectangle([x + 4, y + 4, x + CELL - 4, y + CELL - 4], outline='red', width=2)
        d.text((x + 10, y + 60), 'MISSING', fill='red')
    d.text((x + 6, y + CELL + 6), n, fill='black')

sheet.save(OUT, quality=88)
print('saved', OUT, sheet.size)
