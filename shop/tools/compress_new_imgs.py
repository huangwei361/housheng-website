# -*- coding: utf-8 -*-
"""把新生成的图压到与 website/assets/generated 现有素材一致的规格 (1024x768, q82)。"""
import os
from PIL import Image

ROOT = r'C:\Users\64549\.minimax\大健康公司'
D = os.path.join(ROOT, 'website', 'assets', 'generated')

NAMES = [
    'corp-service-pack', 'corp-renew-risk', 'corp-chronic-mgmt', 'corp-eap',
    'corp-screening', 'corp-claim-continuity', 'corp-pilot', 'corp-data',
    'corp-annual', 'consult-step1', 'consult-step2', 'consult-step3',
    'consult-step4', 'consult-step5', 'brand-scene', 'shop-service-cta',
]

TW, TH = 1024, 768
for n in NAMES:
    p = os.path.join(D, n + '.jpg')
    if not os.path.exists(p):
        print('MISSING', n)
        continue
    before = os.path.getsize(p)
    im = Image.open(p).convert('RGB')
    # 居中裁切到 4:3 再缩放
    w, h = im.size
    target = TW / TH
    if w / h > target:
        nw = int(h * target)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w / target)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize((TW, TH), Image.LANCZOS)
    im.save(p, 'JPEG', quality=82, optimize=True, progressive=True)
    after = os.path.getsize(p)
    print('%-24s %6.0fKB -> %6.0fKB  %dx%d' % (n, before / 1024, after / 1024, TW, TH))
