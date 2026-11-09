# -*- coding: utf-8 -*-
"""测量商城首页各栏目的左右边界,判断是否居中"""
import os
from PIL import Image

ROOT = r'C:\Users\64549\.minimax\大健康公司'
p = os.path.join(ROOT, 'shop', 'smoke', 'v6_shop.png')
if not os.path.exists(p):
    p = os.path.join(ROOT, 'shop', 'smoke', 'v7_shop.png')
im = Image.open(p).convert('RGB')
W, H = im.size
px = im.load()
print('image', W, H)

# 页面背景色(取右上角一块,通常是 body 背景)
bg = px[W - 5, 5]
print('body bg =', bg)

def row_extent(y, tol=26):
    """该行非背景像素的左右范围"""
    xs = [x for x in range(W) if max(abs(px[x, y][c] - bg[c]) for c in range(3)) > tol]
    return (min(xs), max(xs)) if xs else None

# 找几个关键行的内容范围
for label, y in [('导航栏', 62), ('限时秒杀标题', 651), ('秒杀商品图上沿', 700),
                  ('秒杀商品卡标题', 900), ('六大服务标题', 1147), ('服务分类卡', 1250),
                  ('主推产品标题', 1580), ('优惠专区标题', 1700)]:
    if y < H:
        print(f'  y={y:<5} {label:<14} -> {row_extent(y)}')

# 顶部 banner 区(有渐变背景,不适用)
print()
print('对照:  期望居中内容区 = x', (W - 1280) // 2 + 20, '..', (W + 1280) // 2 - 20)
