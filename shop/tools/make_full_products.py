# -*- coding: utf-8 -*-
"""
完整商品宣传图:保留供应商原宣传图整体构图,只抹掉 UI 残留
  1) 右下角页码角标(如 1/11)—— 邻域中位色填充 + 软边融合
  2) 右上角关闭按钮 ×—— 局部中值滤波抹除
输出: website/shop/assets/products/full-<id>.jpg
"""
import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = r'C:\Users\64549\.minimax\大健康公司'
SRC = os.path.join(ROOT, 'website', 'shop', 'assets', 'products')
OUT = os.path.join(ROOT, 'shop', 'smoke', 'full_sheet.jpg')

IDS = ['aalkidz-d3k2', 'aalkidz-liver', 'aalkidz-vd3-calcium', 'synutra-milk-white',
       'synutra-protein-red', 'xiandao-seabass', 'yixian-inulin', 'yuewo-oat',
       'geben-protein-bar', 'aalkidz-d3-senior', 'aalkidz-lutein', 'flord-lutein']

CROSS = {
    'xiandao-seabass': (646, 0, 714, 60),
    'yixian-inulin':   (646, 0, 714, 60),
    'yuewo-oat':       (646, 0, 714, 60),
    'geben-protein-bar': (646, 0, 714, 60),
    'aalkidz-lutein':  (646, 0, 714, 60),
    'flord-lutein':    (646, 0, 714, 60),
}
NO_BADGE = {'xiandao-seabass'}

# 手工标定的页码角标位置(自动检测在照片背景上不稳)
MANUAL_BADGE = {
    'aalkidz-d3k2':        (614, 556, 696, 608),
    'aalkidz-liver':       (598, 551, 684, 602),
    'aalkidz-vd3-calcium': (606, 558, 684, 604),
    'synutra-milk-white':  (606, 558, 698, 606),
    'geben-protein-bar':   (606, 636, 692, 694),
    'flord-lutein':        (610, 555, 692, 602),
}


def find_badge(im):
    """右下角找灰色胶囊页码角标 -> bbox(闭运算 + 连通域)"""
    W, H = im.size
    x0, y0 = int(W * 0.45), int(H * 0.72)
    reg = im.crop((x0, y0, W, H)).convert('RGB')
    w, h = reg.size
    px = reg.load()
    m = Image.new('L', (w, h), 0)
    mp = m.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            mx, mn = max(r, g, b), min(r, g, b)
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if (mx - mn) < 26 and 40 < lum < 170:
                mp[x, y] = 255
    # 闭运算:先膨胀后腐蚀,把胶囊里的白色数字桥接起来
    m = m.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
    mp = m.load()
    seen = [[False] * w for _ in range(h)]
    best = None
    for sy in range(h):
        for sx in range(w):
            if not mp[sx, sy] or seen[sy][sx]:
                continue
            stack = [(sx, sy)]
            seen[sy][sx] = True
            xmin = xmax = sx
            ymin = ymax = sy
            n = 0
            while stack:
                cx, cy = stack.pop()
                n += 1
                if cx < xmin: xmin = cx
                if cx > xmax: xmax = cx
                if cy < ymin: ymin = cy
                if cy > ymax: ymax = cy
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and mp[nx, ny] and not seen[ny][nx]:
                        seen[ny][nx] = True
                        stack.append((nx, ny))
            bw = xmax - xmin + 1
            bh = ymax - ymin + 1
            if n < 900:
                continue
            if not (50 <= bw <= 160 and 18 <= bh <= 56):
                continue
            if not (1.15 <= bw / max(bh, 1) <= 7.0):
                continue
            if best is None or n > best[4]:
                best = (xmin, ymin, xmax, ymax, n)
    if not best:
        return None
    bx0, by0, bx1, by1 = x0 + best[0] - 4, y0 + best[1] - 4, x0 + best[2] + 5, y0 + best[3] + 5
    # 约束:页码角标一定在右下角
    if by0 < H * 0.86 or bx1 < W * 0.78:
        return None
    return (bx0, by0, bx1, by1)


def inpaint_badge(im, box):
    """内容感知修复(cv2.inpaint TELEA),照片背景上也能干净抹掉"""
    import numpy as np
    import cv2
    x0, y0, x1, y1 = box
    arr = np.array(im.convert('RGB'))
    mask = np.zeros(arr.shape[:2], dtype=np.uint8)
    mask[max(0, y0):y1, max(0, x0):x1] = 255
    # 掩膜外扩 2px,覆盖胶囊描边
    mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=2)
    out = cv2.inpaint(arr[:, :, ::-1].copy(), mask, 5, cv2.INPAINT_TELEA)
    return Image.fromarray(out[:, :, ::-1])


def kill_cross(im, box):
    x0, y0, x1, y1 = box
    W, H = im.size
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(W, x1), min(H, y1)
    reg = im.crop((x0, y0, x1, y1)).convert('RGB')
    if min(reg.size) < 9:
        return im
    reg = reg.filter(ImageFilter.MedianFilter(size=9)).filter(ImageFilter.GaussianBlur(0.5))
    im.paste(reg, (x0, y0))
    return im


def main():
    made = []
    for pid in IDS:
        p = os.path.join(SRC, pid + '.jpg')
        if not os.path.exists(p):
            print('SKIP', pid); continue
        im = Image.open(p).convert('RGB')
        note = []
        if pid not in NO_BADGE:
            b = MANUAL_BADGE.get(pid) or find_badge(im)
            if b:
                im = inpaint_badge(im, b); note.append(f'badge{b}')
            else:
                note.append('badge-?')
        if pid in CROSS:
            im = kill_cross(im, CROSS[pid]); note.append('cross')
        dst = os.path.join(SRC, 'full-' + pid + '.jpg')
        im.save(dst, 'JPEG', quality=90, optimize=True, progressive=True)
        made.append((pid, dst, im.size))
        print(f'OK {pid:<24}{str(im.size):<14}{" ".join(note):<40}{os.path.getsize(dst)//1024}KB')

    COLS, CELL, PAD, LBL = 4, 330, 12, 26
    rows = (len(made) + COLS - 1) // COLS
    W = COLS * (CELL + PAD) + PAD
    H = rows * (CELL + PAD + LBL) + PAD
    s = Image.new('RGB', (W, H), (245, 245, 245))
    d = ImageDraw.Draw(s)
    for i, (pid, dst, size) in enumerate(made):
        im = Image.open(dst).convert('RGB')
        w, h = im.size
        sc = min(CELL / w, CELL / h)
        im2 = im.resize((int(w * sc), int(h * sc)), Image.LANCZOS)
        c, r = i % COLS, i // COLS
        x = PAD + c * (CELL + PAD); y = PAD + r * (CELL + PAD + LBL)
        s.paste(im2, (x + (CELL - im2.size[0]) // 2, y + (CELL - im2.size[1]) // 2))
        d.rectangle([x, y, x + CELL, y + CELL], outline=(170, 170, 170))
        d.text((x + 2, y + CELL + 6), f'full-{pid}  {size[0]}x{size[1]}', fill=(20, 20, 20))
    s.save(OUT, 'JPEG', quality=90)
    print('sheet ->', OUT)


if __name__ == '__main__':
    main()
