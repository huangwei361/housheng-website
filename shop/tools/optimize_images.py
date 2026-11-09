# -*- coding: utf-8 -*-
"""
厚生 HOUSHENG — 生成图后处理
1) 统一转为 JPEG(纠正下载的原始格式与 .jpg 扩展名不一致的问题)
2) 等比缩放到最大宽 1600px
3) 质量 82 压缩,保证网页加载速度
幂等:已处理过的文件(带 .opt 标记)跳过
"""
import os, sys, glob
from PIL import Image

ROOT = r'C:\Users\64549\.minimax\大健康公司'
GEN = os.path.join(ROOT, 'website', 'assets', 'generated')
MAX_W = 1600
QUALITY = 82

def main():
    files = sorted(glob.glob(os.path.join(GEN, '*.jpg')))
    if not files:
        print('没有待处理文件')
        return
    total_before = total_after = 0
    for f in files:
        before = os.path.getsize(f)
        total_before += before
        try:
            im = Image.open(f)
            w, h = im.size
            # 幂等:已经是 progressive 且宽度达标 → 跳过,避免重复压缩掉画质
            if im.info.get('progressive') and w <= MAX_W:
                total_before += before
                total_after += before
                print(f'{os.path.basename(f):<30} 已优化,跳过')
                continue
            im = im.convert('RGB')
            if w > MAX_W:
                nh = round(h * MAX_W / w)
                im = im.resize((MAX_W, nh), Image.LANCZOS)
            im.save(f, 'JPEG', quality=QUALITY, optimize=True, progressive=True)
            after = os.path.getsize(f)
            total_after += after
            print(f'{os.path.basename(f):<30} {w}x{h} -> {im.size[0]}x{im.size[1]}  '
                  f'{before/1024:.0f}KB -> {after/1024:.0f}KB')
        except Exception as e:
            print(f'{os.path.basename(f)}: FAIL {type(e).__name__}: {e}')
    print(f'\n总计 {len(files)} 张, {total_before/1024/1024:.2f}MB -> {total_after/1024/1024:.2f}MB')

if __name__ == '__main__':
    main()
