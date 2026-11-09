# -*- coding: utf-8 -*-
"""
厚生 HOUSHENG — 火山方舟 Seedream 生图脚本
用法:
  set ARK_API_KEY=xxx
  py -3 seedream_gen.py            # 生成全部
  py -3 seedream_gen.py --only 05 # 只生成编号 05
  py -3 seedream_gen.py --probe    # 探测可用模型
"""
import os, sys, json, time, argparse, urllib.request, urllib.error

BASE = 'https://ark.cn-beijing.volces.com/api/v3'
KEY = os.environ.get('ARK_API_KEY', '')

ROOT = r'C:\Users\64549\.minimax\大健康公司'
OUT = os.path.join(ROOT, 'website', 'assets', 'generated')
os.makedirs(OUT, exist_ok=True)

# 候选模型（/models 实测:key 有效,以下为 Published 状态）
# 注意:ark-f27eb716-... 是 API Key 本身,不是模型 id
MODELS = [
    'doubao-seedream-5-0-pro-260628',
    'ep-m-20261027092059-mw567',
    'doubao-seedream-5-0-flash-260915',
    'doubao-seedream-4-0-20260415',
]

# 统一风格:真实摄影感,禁止插画/3D渲染/文字
STYLE = (
    'realistic documentary photography, authentic candid moment, natural available light, '
    'true-to-life colors, realistic skin texture and fabric weave, 35mm lens, shallow depth of field, '
    'subtle film grain, editorial commercial photography for a premium health brand, '
    'photorealistic, shot on Canon EOS R5, no illustration, no 3d render, no cartoon, '
    'no text, no letters, no watermark, no logo'
)

# (编号, 文件名, 宽高, 提示词)
JOBS = [
    # ---------- 内容站首页主视觉 ----------
    ('01', 'hero-family.jpg', '1280x720',
     'A warm Asian family of three generations - grandmother, parents and a child - in a bright modern '
     'apartment living room at golden hour, casually doing gentle stretching together, relaxed genuine '
     'smiles, healthy lifestyle, ' + STYLE),

    # ---------- 公共营养学 ----------
    ('02', 'biz-nutrition-consult.jpg', '1024x768',
     'A certified Asian nutritionist in a white coat sitting across a light wood table from a middle-aged '
     'client, showing a nutrition plan on a tablet, bright clean consultation room with plants, '
     'natural window light, ' + STYLE),
    ('03', 'biz-nutrition-ingredients.jpg', '1024x768',
     'Close-up overhead shot of fresh whole food ingredients on a light stone counter - salmon fillet, '
     'quinoa, blueberries, broccoli, eggs, olive oil, almonds - soft daylight, vibrant natural colors, '
     'food editorial photography, ' + STYLE),

    # ---------- 运动健康 ----------
    ('04', 'biz-fitness-yoga.jpg', '1024x768',
     'A small group yoga class in a bright airy studio, three middle-aged Asian women and one man on mats '
     'doing a warrior pose, instructor guiding in background, big windows with soft morning light, '
     'wooden floor, ' + STYLE),
    ('05', 'biz-fitness-pt.jpg', '1024x768',
     'Personal training session in a modern gym, a coach in athletic wear spotting a client doing a dumbbell '
     'strength exercise, natural window light, clean equipment, energetic but calm atmosphere, ' + STYLE),
    ('06', 'biz-fitness-outdoor.jpg', '1024x768',
     'Two Asian adults jogging on a riverside park path in early morning golden light, mist over the water, '
     'trees, genuine relaxed running posture, candid documentary style, ' + STYLE),

    # ---------- 传统功法 ----------
    ('07', 'biz-gongfa-morning.jpg', '1024x768',
     'Elderly Asian people practicing slow tai chi and baduanjin exercises together in a city park at dawn, '
     'misty morning light, trees and a pavilion behind, calm meditative atmosphere, real documentary '
     'photography, ' + STYLE),
    ('08', 'biz-gongfa-teacher.jpg', '1024x768',
     'An elderly Asian tai chi master teaching a small group of students outdoors, demonstrating a slow '
     'posture with raised arms, warm early morning sunlight, park setting, ' + STYLE),

    # ---------- 中医理疗 ----------
    ('09', 'biz-tcm-massage.jpg', '1024x768',
     'A Chinese medicine therapist performing a tuina back massage on a client lying face down on a treatment '
     'bed in a warm traditional Chinese medicine clinic, soft warm lighting, clean towels, wooden accents, '
     'calm professional atmosphere, ' + STYLE),
    ('10', 'biz-tcm-moxa.jpg', '1024x768',
     'Close-up of a moxibustion treatment in a Chinese medicine clinic - a practitioner holding a lit moxa '
     'stick near a patients back, thin gentle smoke curling up, warm amber lighting, authentic clinical '
     'detail, ' + STYLE),
    ('11', 'biz-tcm-consult.jpg', '1024x768',
     'A Chinese medicine doctor in a traditional clinic taking the pulse of a patient, three fingers on '
     'the wrist, herb cabinet softly blurred in background, warm natural light, ' + STYLE),

    # ---------- 心理 + 睡眠 ----------
    ('12', 'biz-mind-therapy.jpg', '1024x768',
     'A counseling session in a calm private therapy room, a female Asian therapist sitting facing a client '
     'on a comfortable sofa, soft daylight through sheer curtains, plants, muted warm tones, safe and '
     'trustworthy atmosphere, ' + STYLE),
    ('13', 'biz-mind-sleep.jpg', '1024x768',
     'A peaceful bedroom in early dawn, an adult sleeping peacefully under a light linen duvet, soft blue '
     'morning light through the window, minimal calm bedroom, restful mood, ' + STYLE),
    ('14', 'biz-mind-meditation.jpg', '1024x768',
     'A person sitting cross-legged on a cushion with eyes closed in a quiet sunlit room, morning light '
     'forming soft shadows, minimal interior, serene meditative mood, ' + STYLE),

    # ---------- 健康检测 + 慢病 ----------
    ('15', 'biz-checkup-device.jpg', '1024x768',
     'A modern body composition analyzer in a clean bright health screening room, a middle-aged client '
     'stepping on the machine while a health consultant guides them, medical grade equipment, soft clinical '
     'lighting, ' + STYLE),
    ('16', 'biz-checkup-consult.jpg', '1024x768',
     'A health professional reviewing a health report on a tablet with a middle-aged client across a desk, '
     'genuine engaged conversation, bright modern clinic room, ' + STYLE),
    ('17', 'biz-checkup-team.jpg', '1024x768',
     'A multidisciplinary health management team of four Asian professionals - nutritionist, physician, '
     'therapist, coach - standing and discussing in a bright meeting room, mixed age group, '
     'professional but approachable, ' + STYLE),

    # ---------- 商城 / 门店 ----------
    ('18', 'shop-banner.jpg', '1280x720',
     'Elegant product still life of premium health supplements and functional foods on a warm off-white '
     'stone surface - a glass supplement bottle, a box of oat products, omega-3 softgels, a bag of oat '
     'grains - soft directional daylight, subtle shadows, minimal composition, luxury wellness brand '
     'advertising shot, ' + STYLE),
    ('19', 'store-front.jpg', '1280x960',
     'The bright welcoming interior of a modern wellness boutique storefront, light wood and white counters, '
     'neat shelves of health products, a consultation desk, plants, large windows with daylight, '
     'clean minimal design, ' + STYLE),
    ('20', 'consult-room.jpg', '1280x960',
     'A bright private 1-on-1 nutrition consultation room, comfortable seating, a table with a tablet and '
     'a glass of water, warm wood accents, potted plants, large window with soft daylight, ' + STYLE),

    # ---------- 资讯配图 ----------
    ('21', 'news-tcm.jpg', '1024x768',
     'Traditional Chinese medicine herbs arranged on a wooden surface - dried goji berries, astragalus, '
     'angelica slices - with a small ceramic mortar and pestle, warm side light, rich natural earth tones, '
     'still life photography, ' + STYLE),
    ('22', 'news-sleep.jpg', '1024x768',
     'A cozy bedroom detail at night - a book on the bedside table, a cup of herbal tea with steam rising, '
     'soft warm lamp light, calm restful mood, ' + STYLE),
    ('23', 'news-protein.jpg', '1024x768',
     'A protein shake in a clear glass bottle on a kitchen counter next to a bowl of greek yogurt, almonds '
     'and a banana, bright morning light, healthy breakfast scene, natural lifestyle photography, ' + STYLE),

    # ---------- 详情页品类图(按业务复用) ----------
    ('24', 'cat-nutrition.jpg', '800x600',
     'A flat lay of assorted health supplement bottles and boxes arranged neatly on a pale linen surface, '
     'soft daylight, minimal clean composition, ' + STYLE),
    ('25', 'cat-fitness.jpg', '800x600',
     'Yoga and fitness equipment neatly arranged on a light wooden floor - rolled mat, resistance band, '
     'yoga blocks, dumbbells, foam roller - bright airy studio, soft shadows, ' + STYLE),
    ('26', 'cat-gongfa.jpg', '800x600',
     'A pair of traditional Chinese practice shoes and a folded tai chi uniform neatly placed on a wooden '
     'surface beside a window with soft morning light, calm minimal composition, ' + STYLE),
    ('27', 'cat-tcm.jpg', '800x600',
     'Traditional Chinese medicine tools neatly arranged on a dark wood table - a ceramic cupping set, a '
     'gua sha stone, a moxa box, dried herbs - soft directional light, ' + STYLE),
    ('28', 'cat-mind.jpg', '800x600',
     'Calming wellness objects on a light shelf - a lavender sachet, a small diffuser with mist, a '
     'meditation cushion, a sleep mask - soft morning light, minimal serene composition, ' + STYLE),
    ('29', 'cat-checkup.jpg', '800x600',
     'Modern health monitoring devices neatly arranged on a white clinic counter - a blood pressure monitor, '
     'a pulse oximeter, a body composition scale - clean clinical lighting, ' + STYLE),

    # ---------- 品牌 ----------
    ('30', 'brand-team.jpg', '1280x720',
     'Four Asian wellness professionals standing together in a bright modern space - a founder, a yoga '
     'coach, a Chinese medicine doctor, a nutritionist - in simple smart casual clothing, natural confident '
     'postures, warm daylight, authentic candid team portrait, ' + STYLE),

    # ---------- 补充:每个业务页 feature 块一一对应 ----------
    ('31', 'biz-nutrition-family.jpg', '1024x1536',
     'A middle-aged Asian couple and their child preparing a healthy home dinner together in a bright modern '
     'kitchen, fresh vegetables and fish on the counter, genuine collaborative moment, warm evening '
     'daylight, candid family lifestyle photography, ' + STYLE),

    ('32', 'biz-nutrition-kids.jpg', '1024x1536',
     'A happy Asian child around six years old sitting at a dining table eating colorful healthy food, '
     'whole grains and vegetables in bowls, mother helping in soft background, bright natural daylight, '
     'candid lifestyle photography, ' + STYLE),

    ('33', 'biz-fitness-pilates.jpg', '1024x1536',
     'A woman doing a pilates reformer exercise in a bright airy pilates studio, focused calm posture, '
     'instructor adjusting her form in the background, wooden equipment, soft window light, '
     'clean premium fitness photography, ' + STYLE),

    ('34', 'biz-fitness-postpartum.jpg', '1024x1536',
     'A female fitness coach guiding a young mother through a gentle core rehabilitation exercise in a '
     'bright studio with mats and small weights, supportive reassuring atmosphere, soft natural light, '
     'realistic candid photography, ' + STYLE),

    ('35', 'biz-gongfa-baduanjin.jpg', '1024x1536',
     'A group of older Asian adults practicing the eight brocade silk reeling exercises in a park at dawn, '
     'arms slowly extended, mist and soft golden morning light through trees, calm disciplined movement, '
     'real documentary photography, ' + STYLE),

    ('36', 'biz-gongfa-meditation.jpg', '1024x1536',
     'An older Asian man sitting quietly cross legged on a wooden stool in a sunlit traditional room, '
     'hands resting on knees, eyes closed, soft dust motes in a window light beam, serene contemplative '
     'mood, realistic photography, ' + STYLE),

    ('37', 'biz-tcm-family.jpg', '1024x1536',
     'A Chinese medicine practitioner in a traditional clinic giving a warm traditional health consultation '
     'to a family, mother and child sitting across the desk, herb cabinet and ceramic mortar in background, '
     'warm natural light, documentary photography, ' + STYLE),

    ('38', 'biz-mind-youth.jpg', '1024x1536',
     'A teenage Asian student sitting on a comfortable chair in a calm counseling room talking openly with '
     'a counselor, notebook on the table, soft daylight through sheer curtains, plants, safe supportive '
     'atmosphere, realistic documentary photography, ' + STYLE),

    # ---------- 商城自有品牌商品实拍(替换 SVG 插画) ----------
    ('39', 'prod-d3k2.jpg', '1024x1024',
     'Product photography of a plain white supplement bottle with a completely blank matte label standing on '
     'a soft cream stone surface, a few small golden translucent softgel capsules scattered beside it, '
     'soft directional daylight, clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('40', 'prod-bcomplex.jpg', '1024x1024',
     'Product photography of a plain amber glass supplement bottle with a completely blank label on a light '
     'wood surface, a few small yellow-orange round tablets beside it, soft window light, '
     'clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('41', 'prod-omega3.jpg', '1024x1024',
     'Product photography of a plain dark amber glass bottle with a completely blank label on a pale grey '
     'stone surface, several translucent golden oval fish oil softgels in front catching the light, '
     'soft directional daylight, clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('42', 'prod-magnesium.jpg', '1024x1024',
     'Product photography of a plain white supplement bottle with a completely blank matte label on a pale '
     'linen surface, a few white round tablets beside it and a small pile of fine white powder, '
     'soft diffused daylight, clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('43', 'prod-natto.jpg', '1024x1024',
     'Product photography of a plain white supplement bottle with a completely blank label on a warm sand '
     'coloured surface, several reddish-brown capsules scattered in front, soft directional light, '
     'clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('44', 'prod-balsam.jpg', '1024x1024',
     'Product photography of a plain sage green supplement bottle with a completely blank label on a light '
     'stone surface, a few green herbal tablets and a small sprig of green leaves beside it, '
     'soft natural daylight, clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('45', 'prod-sleeptime.jpg', '1024x1024',
     'Product photography of a plain kraft paper box with a completely blank face beside several small '
     'unprinted beige sachets and a simple glass cup of herbal tea, on a warm wooden bedside surface, '
     'soft dim evening light, calm minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('46', 'prod-jointcare.jpg', '1024x1024',
     'Product photography of a plain white supplement bottle with a completely blank matte label on a soft '
     'grey surface, several white and pale blue capsules in front, soft directional daylight, '
     'clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('47', 'prod-probiotic.jpg', '1024x1024',
     'Product photography of a plain white cylindrical tub with a completely blank lid and blank label beside '
     'several small unprinted white sachets and a small glass of white powder, on a pale grey surface, '
     'soft diffused daylight, clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('48', 'prod-protein.jpg', '1024x1024',
     'Product photography of a plain white protein powder canister with a completely blank label, the lid '
     'resting beside it with a metal scoop of pale vanilla powder and a clear glass of milk nearby, on a '
     'light wood counter, soft morning daylight, clean minimal premium sports nutrition packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('49', 'prod-liver.jpg', '1024x1024',
     'Product photography of a plain white supplement bottle with a completely blank matte label on a light '
     'warm grey surface, a few dark green round tablets in front and a small fresh green leaf, '
     'soft directional daylight, clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    ('50', 'prod-coq10.jpg', '1024x1024',
     'Product photography of a plain white supplement bottle with a completely blank matte label on a soft '
     'cream surface, several soft pink-red oval capsules in front, soft directional daylight, '
     'clean minimal premium wellness packaging shot, '
     'no text, no label writing, no letters, no branding, no watermark, no logo'),

    # ---------- 商城轮播专用(干净实拍,避免供应商海报文字被截断) ----------
    ('51', 'banner-bone.jpg', '1024x1536',
     'Vertical product still life for a health supplement banner: a plain white dropper bottle of vitamin '
     'supplement and a white tub of calcium tablets standing on a warm off-white stone surface, several '
     'white round tablets scattered in front, a soft teal and cream cloth draped at the side, '
     'soft directional daylight from the left, gentle shadows, minimal premium wellness advertising '
     'photography, vertical composition, '
     'no text, no letters, no labels, no branding, no watermark, no logo, no packaging print'),

    ('52', 'banner-gut.jpg', '1024x1536',
     'Vertical product still life for a health supplement banner: a plain white resealable pouch of white '
     'fiber powder and a small glass of fine white powder beside it on a pale grey stone surface, a few '
     'fresh green leaves and a soft blue cloth accent, soft directional daylight, minimal premium wellness '
     'advertising photography, vertical composition, '
     'no text, no letters, no labels, no branding, no watermark, no logo, no packaging print'),

    # ---------- 商城空状态图 ----------
    ('53', 'empty-cart.jpg', '1024x1024',
     'A clean empty woven shopping basket on a light wood table in a bright minimal room, soft daylight '
     'from a window, calm quiet composition, no people, realistic lifestyle photography, '
     'no text, no letters, no watermark, no logo'),

    ('54', 'empty-chat.jpg', '1024x1024',
     'A calm minimal customer service corner: an empty chair beside a small desk with a notebook and a '
     'cup of tea, a plant in the corner, soft daylight, warm neutral tones, no people, '
     'realistic interior photography, no text, no letters, no watermark, no logo'),

    ('55', 'empty-search.jpg', '1024x1024',
     'A neatly arranged row of plain unlabelled supplement jars on a pale shelf in a bright minimal '
     'wellness shop, soft daylight, shallow depth of field, calm orderly composition, no people, '
     'realistic commercial photography, no text, no letters, no labels, no watermark, no logo'),

    ('56', 'empty-order.jpg', '1024x1024',
     'A calm minimal still life: a closed kraft paper box on a light wood desk next to a small green plant '
     'and a cup of warm tea, soft morning daylight, no people, realistic lifestyle photography, '
     'no text, no letters, no watermark, no logo'),

    # ---------- 业务页商品卡实拍(每张对应一个真实商品) ----------
    ('57', 'p-herb-tea.jpg', '1280x960',
     'Product photography of several small unprinted kraft paper sachets of loose dried herbal tea '
     'standing and lying on a pale linen surface, a few dried chamomile and goji berries scattered '
     'beside them, soft daylight, clean minimal premium wellness packaging shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('58', 'p-fish-oil.jpg', '1280x960',
     'Product photography of a plain dark amber glass bottle with a completely blank label on a light grey '
     'stone surface, several translucent golden oval fish oil softgels in front, soft directional daylight, '
     'clean minimal premium wellness packaging shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('59', 'p-vitd3k2.jpg', '1280x960',
     'Product photography of a plain white supplement bottle with a completely blank matte label on a warm '
     'cream surface, a few small golden softgel capsules and a dropper beside it, soft directional daylight, '
     'clean minimal premium wellness packaging shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('60', 'p-probiotic.jpg', '1280x960',
     'Product photography of a plain white cylindrical tub with a completely blank lid and label beside '
     'several small unprinted white sachets and a small glass of fine white powder, pale grey surface, '
     'soft diffused daylight, clean minimal premium wellness packaging shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('61', 'p-chrysanthemum-tea.jpg', '1280x960',
     'Product photography of small unprinted kraft sachets of dried chrysanthemum flowers and cassia seed '
     'tea on a pale wooden surface with a scatter of dried yellow chrysanthemum blossoms, soft daylight, '
     'clean minimal premium wellness packaging shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('62', 'p-bazhen-powder.jpg', '1280x960',
     'Product photography of several small unprinted kraft sachets of fine beige herbal powder beside a '
     'small glass bowl of the powder and a wooden spoon on a warm light wood surface, soft daylight, '
     'clean minimal premium wellness packaging shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('63', 'p-honey.jpg', '1280x960',
     'Product photography of a clear glass jar of golden honey with a plain wooden lid on a warm wood '
     'surface, a wooden honey dipper resting beside it and a drizzle of honey, soft morning daylight, '
     'clean minimal premium food packaging shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('64', 'p-body-scale.jpg', '1280x960',
     'Product photography of a modern minimalist white digital body composition scale with a glass top '
     'platform on a light wooden floor, soft daylight, clean premium wellness technology shot, '
     'no text, no letters, no numbers, no display readout, no branding, no watermark, no logo'),

    ('65', 'p-slow-cooker.jpg', '1280x960',
     'Product photography of a modern ceramic slow cooker with a plain white glazed body and a light wood '
     'lid on a kitchen counter, steam rising gently, bright soft daylight, clean premium home appliance '
     'shot, no text, no letters, no branding, no watermark, no logo'),

    ('66', 'p-pilates-ring.jpg', '1280x960',
     'Product photography of a single wooden pilates resistance ring standing upright on a pale studio '
     'surface, soft directional daylight, minimal premium fitness equipment shot, '
     'no text, no letters, no branding, no watermark, no logo'),

    ('67', 'p-yoga-block.jpg', '1280x960',
     'Product photography of two dense foam yoga blocks, one sage green and one pale beige, stacked on a '
     'light wooden floor, soft daylight, minimal premium fitness equipment shot, '
     'no text, no letters, no branding, no watermark, no logo'),

    ('68', 'p-dumbbell.jpg', '1280x960',
     'Product photography of a pair of adjustable dumbbells with matte black plates and brushed steel '
     'handles on a light concrete floor, soft directional daylight, minimal premium fitness equipment shot, '
     'no text, no letters, no numbers, no branding, no watermark, no logo'),

    ('69', 'p-resistance-band.jpg', '1280x960',
     'Product photography of five rolled resistance bands in muted earth tones arranged in a row beside a '
     'soft fabric pouch on a pale studio surface, soft daylight, minimal premium fitness equipment shot, '
     'no text, no letters, no branding, no watermark, no logo'),

    ('70', 'p-foam-roller.jpg', '1280x960',
     'Product photography of a single dark grey textured EVA foam roller lying on a light wooden floor, '
     'soft directional daylight, minimal premium fitness equipment shot, '
     'no text, no letters, no branding, no watermark, no logo'),

    ('71', 'p-taiji-uniform.jpg', '1280x960',
     'Product photography of a neatly folded plain off-white cotton linen traditional tai chi training '
     'uniform with frog button closures on a light wood surface, soft daylight, minimal premium apparel '
     'shot, no text, no letters, no embroidery, no branding, no watermark, no logo'),

    ('72', 'p-taiji-shoes.jpg', '1280x960',
     'Product photography of a pair of plain white soft-soled canvas tai chi shoes with black rubber soles '
     'on a light wood floor, soft daylight, minimal premium footwear shot, '
     'no text, no letters, no logos, no branding, no watermark'),

    ('73', 'p-taiji-socks.jpg', '1280x960',
     'Product photography of neatly folded plain beige bamboo fibre socks with subtle grip dots, stacked '
     'on a light wood surface, soft daylight, minimal premium apparel shot, '
     'no text, no letters, no logos, no branding, no watermark'),

    ('74', 'p-meditation-cushion.jpg', '1280x960',
     'Product photography of a round beige buckwheat meditation cushion with a cotton cover and a small '
     'handle, placed on a pale linen surface, soft daylight, minimal premium wellness product shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('75', 'p-taiji-book.jpg', '1280x960',
     'Product photography of two hardcover books stacked on a light wood desk, plain blank solid cover '
     'covers in deep teal and warm sand, soft daylight, minimal premium editorial shot, '
     'no text, no letters, no titles, no branding, no watermark, no logo'),

    ('76', 'p-moxa-stick.jpg', '1280x960',
     'Product photography of a bundle of plain dried mugwort moxa sticks tied with a simple cotton string, '
     'on a dark wood surface with a few loose dried leaves, warm soft light, authentic traditional '
     'craft still life, no text, no letters, no labels, no branding, no watermark, no logo'),

    ('77', 'p-moxa-box-portable.jpg', '1280x960',
     'Product photography of a small plain copper moxibustion box with an open lid, a few short moxa '
     'sticks beside it on a dark wood tray, warm soft light, authentic traditional craft still life, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('78', 'p-foot-moxa-box.jpg', '1280x960',
     'Product photography of a small wooden foot moxibustion box with a hinged lid, warm honey-toned wood, '
     'on a soft grey surface, soft daylight, minimal premium wellness product shot, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('79', 'p-gua-sha-board.jpg', '1280x960',
     'Product photography of a smooth dark green natural bian stone gua sha board on a linen cloth beside '
     'a small unlabelled glass bottle of massage oil, soft daylight, authentic traditional wellness still '
     'life, no text, no letters, no labels, no branding, no watermark, no logo'),

    ('80', 'p-cupping-set.jpg', '1280x960',
     'Product photography of a set of twelve plain glass cupping jars in a row with a small hand pump, on a '
     'pale clinical surface, soft daylight, authentic traditional wellness still life, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('81', 'p-massage-hammer.jpg', '1280x960',
     'Product photography of a wooden meridian massage hammer with eight rounded wooden heads resting on a '
     'soft linen cloth, warm wood tone, soft daylight, authentic traditional wellness still life, '
     'no text, no letters, no labels, no branding, no watermark, no logo'),

    ('82', 'p-sleep-tea.jpg', '1280x960',
     'Product photography of small unprinted kraft sachets of dried lavender and chamomile herbal tea '
     'beside a ceramic cup of pale tea on a soft bedside table, warm dim evening light, calm restful mood, '
     'realistic lifestyle photography, no text, no letters, no labels, no branding, no watermark, no logo'),

    ('83', 'p-sleep-band.jpg', '1280x960',
     'Product photography of a slim matte black smart sleep wristband with a blank screen resting on a '
     'light wood surface, soft directional daylight, clean premium wellness technology shot, '
     'no text, no letters, no numbers, no display readout, no branding, no watermark, no logo'),

    ('84', 'p-lavender-diffuser.jpg', '1280x960',
     'Product photography of a small white ceramic reed diffuser with a thin diffuser rod beside a bottle of '
     'pale golden essential oil on a pale linen surface, soft daylight, calm minimal wellness product '
     'shot, no text, no letters, no labels, no branding, no watermark, no logo'),

    ('85', 'p-sleep-headphone.jpg', '1280x960',
     'Product photography of a pair of plush cream wireless sleep headphones beside a soft grey silk eye '
     'mask on a light wood bedside table, soft evening light, calm restful mood, realistic lifestyle '
     'photography, no text, no letters, no logos, no branding, no watermark'),

    ('86', 'p-blood-pressure.jpg', '1280x960',
     'Product photography of a modern white digital upper arm blood pressure monitor with a blank grey '
     'display and a grey cuff, on a light clinical surface, soft daylight, clean premium medical device '
     'shot, no text, no letters, no numbers, no display readout, no branding, no watermark, no logo'),

    ('87', 'p-glucometer.jpg', '1280x960',
     'Product photography of a small white and grey blood glucose meter with a blank screen beside a '
     'vial of test strips and a small lancing device on a light clinical surface, soft daylight, clean '
     'premium medical device shot, no text, no letters, no numbers, no display readout, no branding, '
     'no watermark, no logo'),

    ('88', 'p-oximeter.jpg', '1280x960',
     'Product photography of a small white fingertip pulse oximeter with a blank display and a soft '
     'fingertip sensor, on a light clinical surface, soft daylight, clean premium medical device shot, '
     'no text, no letters, no numbers, no display readout, no branding, no watermark, no logo'),

    ('89', 'p-dna-kit.jpg', '1280x960',
     'Product photography of a plain white at-home health test kit box with a blank face, opened beside a '
     'sterile swab tube and a small sample tube on a clean light grey surface, soft daylight, clean '
     'premium wellness product shot, no text, no letters, no labels, no branding, no watermark, no logo'),

    ('90', 'p-consult-nutrition.jpg', '1280x960',
     'A certified Asian nutritionist in a white coat sitting across a light wood table from a middle-aged '
     'client, showing a nutrition plan on a tablet, bright clean consultation room with plants, natural '
     'window light, realistic documentary photography, no text, no watermark, no logo'),

    ('91', 'p-consult-nutrition-pack.jpg', '1280x960',
     'A nutritionist reviewing a set of meal plans and progress charts on a tablet with an engaged '
     'middle-aged client in a bright modern consultation room, natural daylight, realistic documentary '
     'photography, no text, no watermark, no logo'),

    ('92', 'p-consult-psych.jpg', '1280x960',
     'A counseling session in a calm private therapy room, a female Asian therapist sitting facing a '
     'client on a comfortable sofa, soft daylight through sheer curtains, plants, muted warm tones, safe '
     'and trustworthy atmosphere, realistic documentary photography, no text, no watermark, no logo'),

    ('93', 'p-consult-psych-pack.jpg', '1280x960',
     'A quiet counselling room prepared for a series of sessions, two comfortable armchairs facing each '
     'other beside a small side table with a notebook and a plant, soft morning daylight, calm minimal '
     'interior, realistic photography, no text, no watermark, no logo'),

    # ---------- 补图:瑜伽垫(业务页卡位) ----------
    ('94', 'p-yoga-mat.jpg', '1280x960',
     'A rolled-up TPE yoga mat in dark teal lying on a light oak wood floor next to a cork yoga block, '
     'natural daylight from a window, minimal studio product photography, subtle shadow, '
     'realistic documentary photography, no illustration, no 3d render, no text, no letters, '
     'no watermark, no logo'),
]


def size_for(name, fallback):
    """按用途选尺寸:seedream-5-0-pro 要求面积 >= 921600 px"""
    if name.startswith('biz-'):
        return '1024x1536'      # 竖版,适合详情页 200px 宽的竖向图块
    if name.startswith('cat-'):
        return '1024x1024'      # 方版,详情页 .detail-img 是 1:1
    if name.startswith('prod-'):
        return '1024x1024'      # 方版,商城商品图
    if name.startswith('news-'):
        return '1280x960'       # 横版,文章头图
    return fallback


def api(path_, data=None, method='GET'):
    url = BASE + path_
    body = json.dumps(data).encode('utf-8') if data is not None else None
    headers = {'Authorization': f'Bearer {KEY}', 'Content-Type': 'application/json'}
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.status, json.loads(r.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace')
    except Exception as e:
        return None, f'{type(e).__name__}: {e}'


def probe():
    for m in MODELS:
        st, body = api('/images/generations', {
            'model': m, 'prompt': 'A single red apple on a wooden table, natural light',
            'size': '1024x1024', 'response_format': 'url', 'watermark': False,
        }, method='POST')
        print(f'{m:<52} -> {st}')
        if st == 200:
            print('   >>> USABLE:', m)
            return m
        print('   ', str(body)[:220])
    return None


def download(url, path):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=300) as r:
        data = r.read()
    with open(path, 'wb') as f:
        f.write(data)
    return len(data)


def gen(model, prompt, size, out_path):
    st, body = api('/images/generations', {
        'model': model, 'prompt': prompt, 'size': size,
        'response_format': 'url', 'watermark': False,
    }, method='POST')
    if st != 200:
        return None, f'{st}: {str(body)[:300]}'
    url = (body.get('data') or [{}])[0].get('url')
    if not url:
        return None, f'no url: {str(body)[:300]}'
    n = download(url, out_path)
    return n, 'ok'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--probe', action='store_true')
    ap.add_argument('--model', default='')
    args = ap.parse_args()

    if not KEY:
        print('!! ARK_API_KEY 未设置。PowerShell: $env:ARK_API_KEY="你的key"')
        sys.exit(2)

    if args.probe:
        probe()
        return

    model = args.model
    if not model:
        print('探测可用模型...')
        model = probe()
        if not model:
            print('没有可用模型')
            sys.exit(3)

    jobs = JOBS
    if args.only:
        keys = set(args.only.split(','))
        jobs = [j for j in JOBS if j[0] in keys]

    print(f'\n用模型 {model} 生成 {len(jobs)} 张 → {OUT}\n')
    ok = 0
    for num, name, size, prompt in jobs:
        out = os.path.join(OUT, name)
        if os.path.exists(out) and os.path.getsize(out) > 10000:
            print(f'{num} {name}: SKIP (已存在)')
            ok += 1
            continue
        size = size_for(name, size)
        try:
            n, msg = gen(model, prompt, size, out)
            if n:
                print(f'{num} {name}: OK {n/1024:.0f}KB')
                ok += 1
            else:
                print(f'{num} {name}: FAIL {msg}')
        except Exception as e:
            print(f'{num} {name}: EXC {type(e).__name__}: {e}')
        time.sleep(1.5)
    print(f'\n完成 {ok}/{len(jobs)}')


if __name__ == '__main__':
    main()
