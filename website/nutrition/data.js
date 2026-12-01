/* 厚生 · 每日营养跟踪 —— 数据文件
 *
 * 这个文件由 Mavis（MiniMax 直连小秘书）维护：你把每天的菜饭发给我，
 * 我把「营养估算 + 分析建议」写进这里，你在页面刷新就能看到。
 *
 * 页面同时支持你自己手动添加食物（存在浏览器本地），
 * 两边按日期合并：本地手动记录优先，同一条目以本地为准。
 *
 * 结构：
 *   days['YYYY-MM-DD'] = {
 *     demo: true,            // 标记为示例数据，可在页面一键隐藏
 *     meals: { breakfast:[], lunch:[], dinner:[], snack:[] },
 *     analysis: { by, summary, tips:[], tags:[] },
 *     metrics: { weight, water, sleep, exercise },
 *     note: '当天备注'
 *   }
 *
 * 单条记录字段：
 *   { id, name, grams, kcal, protein, carbs, fat, fiber, sodium, sugar, source:'ai'|'self', note }
 */
window.NUTRITION_DATA = {
  version: 1,
  updatedAt: '2026-12-01',
  profileHint: {
    note: '页面「我的档案」里的默认值，已按本人情况填好（男 / 47 岁 / 170cm / 75kg / 中等活动 / 维持）。',
    sex: 'male', age: 47, height: 170, weight: 75, activity: 1.55, mode: 'keep'
  },

  days: {
    /* ===== 示例数据：看完可点页面顶部「隐藏示例数据」 ===== */
    '2026-11-20': {
      demo: true,
      meals: {
        breakfast: [
          { id: 'd-b1', name: '小米南瓜粥', grams: 300, kcal: 156, protein: 3.9, carbs: 33.2, fat: 2.1, fiber: 2.4, sodium: 9, sugar: 2.4, source: 'ai' },
          { id: 'd-b2', name: '鸡蛋（煮）', grams: 55, kcal: 79, protein: 7.3, carbs: 0.8, fat: 4.8, fiber: 0, sodium: 72, sugar: 0.4, source: 'ai' },
          { id: 'd-b3', name: '全脂牛奶', grams: 250, kcal: 163, protein: 8.3, carbs: 12.3, fat: 9.0, fiber: 0, sodium: 108, sugar: 12.5, source: 'ai' },
          { id: 'd-b4', name: '全麦面包', grams: 70, kcal: 172.2, protein: 6.3, carbs: 30.1, fat: 2.38, fiber: 4.55, sodium: 315, sugar: 2.8, source: 'ai' }
        ],
        lunch: [
          { id: 'd-l1', name: '杂粮饭', grams: 200, kcal: 233.3, protein: 6.4, carbs: 46.93, fat: 1.87, fiber: 3.47, sodium: 5.3, sugar: 0.53, source: 'ai' },
          { id: 'd-l2', name: '香煎鸡胸肉', grams: 120, kcal: 159.6, protein: 29.52, carbs: 3.0, fat: 6.0, fiber: 0, sodium: 72, sugar: 0, source: 'ai' },
          { id: 'd-l3', name: '清炒西兰花', grams: 200, kcal: 160, protein: 9.0, carbs: 12.0, fat: 8.0, fiber: 4.0, sodium: 500, sugar: 5.0, source: 'ai' },
          { id: 'd-l4', name: '凉拌黄瓜', grams: 150, kcal: 67.5, protein: 1.5, carbs: 6.0, fat: 3.75, fiber: 1.05, sodium: 450, sugar: 3.75, source: 'ai' }
        ],
        dinner: [
          { id: 'd-d1', name: '米饭（熟）', grams: 200, kcal: 232, protein: 5.2, carbs: 51.8, fat: 0.6, fiber: 0.6, sodium: 4, sugar: 0.4, source: 'ai' },
          { id: 'd-d2', name: '清蒸鲈鱼', grams: 150, kcal: 157.5, protein: 27.9, carbs: 0, fat: 5.1, fiber: 0, sodium: 216, sugar: 0, source: 'ai' },
          { id: 'd-d3', name: '蒜蓉菠菜', grams: 150, kcal: 68, protein: 3.9, carbs: 6.8, fat: 2.6, fiber: 2.6, sodium: 128, sugar: 0.6, source: 'ai' },
          { id: 'd-d4', name: '蒸蛋羹', grams: 150, kcal: 127.5, protein: 12.0, carbs: 2.25, fat: 7.5, fiber: 0, sodium: 180, sugar: 0.75, source: 'ai' }
        ],
        snack: [
          { id: 'd-s1', name: '苹果', grams: 200, kcal: 106, protein: 0.4, carbs: 27.0, fat: 0.4, fiber: 3.4, sodium: 6, sugar: 20.8, source: 'ai' },
          { id: 'd-s2', name: '无糖酸奶', grams: 150, kcal: 108, protein: 3.75, carbs: 13.95, fat: 4.05, fiber: 0, sodium: 60, sugar: 9, source: 'ai' },
          { id: 'd-s3', name: '核桃仁', grams: 15, kcal: 98.1, protein: 2.24, carbs: 2.06, fat: 8.82, fiber: 1.43, sodium: 3, sugar: 0.39, source: 'ai' }
        ]
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '结构很干净的一天：三餐定时、每餐都有优质蛋白、没有外食和含糖饮料，蔬菜约 500g 达标。热量 2087 kcal，比目标低一点，整体偏精简；蛋白 128 g、纤维 23.5 g 都很好。小问题只有钠 2128 mg，略超上限。',
        tips: [
          '钠 2128 mg 略超上限，主要来自午餐两道菜的酱汁（950 mg）。同样做法的菜少放蚝油和酱油，能降 300–400 mg。',
          '总糖 59 g 里有 45 g 是水果、牛奶、酸奶的天然糖，不用刻意减。真正要盯的添加糖今天一点都没有，保持住。',
          '纤维 23.5 g，离 25 g 还差一点。加半根玉米或一份秋葵就够。',
          '饮水 1600 ml 偏少，建议补到 1800–2200 ml。'
        ],
        tags: ['结构优秀', '蛋白充足', '纤维接近达标', '钠略超', '无添加糖']
      },
      metrics: { weight: 70.4, water: 1600, sleep: 7.0, exercise: '快走 35 分钟' },
      note: '示例数据，用于展示页面效果'
    },

    /* ===== 2026-11-25（周二）—— 全天外卖：老乡鸡 + 茶百道×2 + 绿茶餐厅 ===== */
    '2026-11-25': {
      meals: {
        breakfast: [],
        lunch: [
          { id: 'd2511', name: '鸡汤清爽冒菜（不含米饭）', grams: 450, kcal: 330, protein: 18.0, carbs: 12.0, fat: 21.0, fiber: 4.0, sodium: 1600, sugar: 2.0, source: 'ai', note: '11:48 下单' },
          { id: 'd2512', name: '小份米饭（180-200g）', grams: 190, kcal: 220, protein: 4.9, carbs: 49.2, fat: 0.6, fiber: 0.6, sodium: 4, sugar: 0.4, source: 'ai' },
          { id: 'd2513', name: '红烧茄子（单人份·不配饭）', grams: 200, kcal: 280, protein: 2.2, carbs: 18.0, fat: 20.0, fiber: 3.5, sodium: 700, sugar: 9.0, source: 'ai' }
        ],
        dinner: [
          { id: 'd2514', name: '东北大米饭', grams: 200, kcal: 232, protein: 5.2, carbs: 51.8, fat: 0.6, fiber: 0.6, sodium: 4, sugar: 0.4, source: 'ai', note: '17:47 下单' },
          { id: 'd2515', name: '番茄炒鸡蛋', grams: 250, kcal: 210, protein: 11.0, carbs: 8.0, fat: 14.0, fiber: 1.5, sodium: 600, sugar: 5.0, source: 'ai' },
          { id: 'd2516', name: '下饭土豆丝', grams: 200, kcal: 200, protein: 3.0, carbs: 32.0, fat: 8.0, fiber: 2.5, sodium: 550, sugar: 2.0, source: 'ai' },
          { id: 'd2517', name: '家烧丝瓜', grams: 250, kcal: 180, protein: 2.5, carbs: 8.0, fat: 14.0, fiber: 2.5, sodium: 500, sugar: 5.0, source: 'ai' },
          { id: 'd2518', name: '梅干菜红烧肉（迷你份）', grams: 100, kcal: 330, protein: 15.0, carbs: 4.0, fat: 27.0, fiber: 0.5, sodium: 800, sugar: 6.0, source: 'ai' }
        ],
        snack: [
          { id: 'd2519', name: '茶百道「富得流油」（常规/小西米/0卡糖）', grams: 500, kcal: 190, protein: 5.0, carbs: 32.0, fat: 3.5, fiber: 0, sodium: 150, sugar: 6.0, source: 'ai', note: '12:01 下单' },
          { id: 'd2520', name: '奶麻薯（分装）', grams: 50, kcal: 100, protein: 1.5, carbs: 17.0, fat: 2.5, fiber: 0, sodium: 40, sugar: 10.0, source: 'ai', note: '12:01 下单' },
          { id: 'd2521', name: '杨枝甘露（大杯/0卡糖）', grams: 700, kcal: 270, protein: 3.0, carbs: 45.0, fat: 9.5, fiber: 0, sodium: 120, sugar: 32.0, source: 'ai', note: '20:48 下单' }
        ]
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '热量 2542 kcal，基本踩在目标上，蔬菜约 600 g 也不少见。但有两个问题：钠 5070 mg，是上限的 2.5 倍（约 13 g 盐）；早餐没吃，蛋白质只有 71 g，离目标 113 g 差不少。热量不用管，盐和吃饭节奏才是问题。',
        tips: [
          '钠 5070 mg 的大头：冒菜汤底 1600 mg、红烧菜酱汁 700 mg、卤汁 800 mg。点餐备注「少盐少油、汤别喝」，一天能降 400–600 mg。',
          '明天早上补一顿：一碗粥 + 1 个蛋 + 1 杯奶，约 300 kcal、蛋白 15 g，全天就稳了。',
          '奶茶一天只留一杯，小料（西米、奶麻薯）去掉，糖 78 g 能降到 40 g 左右。',
          '纤维只有 15.7 g，不到目标 25 g 的一半。把一顿白米饭换成杂粮饭或红薯，能补 5–8 g。'
        ],
        tags: ['全外食', '钠严重超标', '无早餐', '蛋白偏低', '蔬菜充足']
      }
    },

    /* ===== 2026-11-26（周三）—— 德华楼早餐 + 桃兔井晚餐 + 茶百道 ===== */
    '2026-11-26': {
      meals: {
        breakfast: [
          { id: 'd2611', name: '茶叶卤鸡蛋（3个）', grams: 165, kcal: 264, protein: 22.3, carbs: 2.6, fat: 15.2, fiber: 0, sodium: 660, sugar: 1.0, source: 'ai', note: '10:51 下单' },
          { id: 'd2612', name: '高蛋白豆浆拿铁', grams: 500, kcal: 150, protein: 8.0, carbs: 12.0, fat: 6.0, fiber: 0, sodium: 50, sugar: 1.0, source: 'ai' },
          { id: 'd2613', name: '原汤宽粉（1碗·不辣）', grams: 500, kcal: 330, protein: 5.0, carbs: 70.0, fat: 1.5, fiber: 2.0, sodium: 1200, sugar: 3.0, source: 'ai' }
        ],
        lunch: [],
        dinner: [
          { id: 'd2614', name: '肥牛鸡排双拼饭（1人份）', grams: 500, kcal: 700, protein: 40.0, carbs: 75.0, fat: 25.0, fiber: 3.0, sodium: 1200, sugar: 4.0, source: 'ai', note: '18:15 下单' },
          { id: 'd2615', name: '深海鳕鱼排（2个）', grams: 120, kcal: 200, protein: 18.0, carbs: 12.0, fat: 10.0, fiber: 0.5, sodium: 450, sugar: 1.0, source: 'ai' },
          { id: 'd2616', name: '爆浆豆腐（4个）', grams: 160, kcal: 190, protein: 8.5, carbs: 15.0, fat: 10.5, fiber: 1.0, sodium: 520, sugar: 2.0, source: 'ai' },
          { id: 'd2617', name: '温泉蛋（2个）', grams: 110, kcal: 288, protein: 26.6, carbs: 3.0, fat: 17.6, fiber: 0, sodium: 262, sugar: 0.8, source: 'ai' }
        ],
        snack: [
          { id: 'd2618', name: '维斯那苹果奶绿（大杯/常规）', grams: 700, kcal: 310, protein: 5.0, carbs: 50.0, fat: 11.0, fiber: 0, sodium: 130, sugar: 40.0, source: 'ai', note: '20:04 下单' },
          { id: 'd2619', name: '椰果（分装）', grams: 30, kcal: 25, protein: 0, carbs: 6.0, fat: 0, fiber: 0, sodium: 5, sugar: 3.0, source: 'ai', note: '20:04 下单' }
        ]
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '蛋白质 133 g，够用。热量 2457 kcal，正好在目标里。但蔬菜只有约 250 g、纤维 6.5 g，离 25 g 下限差得远；钠 4477 mg，还是上限的 2.2 倍。最该改的是午饭——早餐 10:51 吃完，到 18:15 才有晚饭，中间空着 7 个多小时。',
        tips: [
          '今天最该改的是午饭：中间空着 7 个多小时。加班再忙也塞一口面包或一盒牛奶，别让晚饭硬扛。',
          '钠 4477 mg 的三个大头：原汤宽粉汤底 1200 mg、双拼饭酱汁 1200 mg、茶叶卤蛋 3 个 660 mg。卤蛋换白水蛋省 500 mg，汤别喝光、酱汁少一半。',
          '蔬菜约 250 g、纤维 6.5 g 都偏低。加一份深色蔬菜，或把一半白米饭换成杂粮饭，约能补 3–5 g 纤维。',
          '糖 56 g 几乎全来自那杯苹果奶绿。换无糖茶或纯牛奶，能省下大半。'
        ],
        tags: ['蛋白质充足', '钠严重超标', '纤维很低', '蔬菜偏少', '漏一顿午饭']
      }
    },

    /* ===== 2026-11-27（周五）—— 老乡鸡午餐 + 避风塘晚餐 ===== */
    '2026-11-27': {
      meals: {
        breakfast: [],
        lunch: [
          { id: 'd2701', name: '红米糙米饭（小份）', grams: 180, kcal: 202, protein: 4.9, carbs: 41.4, fat: 1.6, fiber: 2.9, sodium: 5, sugar: 0.4, source: 'ai', note: '11:40 下单 · 老乡鸡' },
          { id: 'd2702', name: '金汤酸菜鱼（单人份·不配饭）', grams: 400, kcal: 260, protein: 20.0, carbs: 5.0, fat: 15.0, fiber: 1.5, sodium: 1600, sugar: 3.0, source: 'ai', note: '11:40 下单 · 老乡鸡' },
          { id: 'd2703', name: '鱼香肉丝（单人份·不配饭）', grams: 200, kcal: 240, protein: 13.0, carbs: 14.0, fat: 15.0, fiber: 2.0, sodium: 900, sugar: 9.0, source: 'ai', note: '11:40 下单 · 老乡鸡' },
          { id: 'd2704', name: '红烧茄子（单人份·不配饭）', grams: 200, kcal: 280, protein: 2.2, carbs: 18.0, fat: 20.0, fiber: 3.5, sodium: 700, sugar: 9.0, source: 'ai', note: '11:40 下单 · 老乡鸡' },
          { id: 'd2705', name: '青椒炒豆芽（单人份·不配饭）', grams: 180, kcal: 90, protein: 5.5, carbs: 6.5, fat: 5.0, fiber: 2.5, sodium: 550, sugar: 2.5, source: 'ai', note: '11:40 下单 · 老乡鸡' }
        ],
        dinner: [
          { id: 'd2706', name: '避风塘八仙腿仔粥', grams: 500, kcal: 330, protein: 16.0, carbs: 48.0, fat: 7.0, fiber: 1.5, sodium: 1100, sugar: 3.0, source: 'ai', note: '18:02 下单 · 避风塘' },
          { id: 'd2707', name: '鲜虾云吞港式汤面（一人食）', grams: 600, kcal: 470, protein: 26.0, carbs: 55.0, fat: 13.0, fiber: 1.5, sodium: 1300, sugar: 4.0, source: 'ai', note: '18:02 下单 · 避风塘' }
        ],
        snack: []
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '热量 1872 kcal，比目标低一点。蛋白只有 87 g、纤维 15 g，都不到目标；糖 31 g 没问题。蔬菜约 450 g 还行，但钠 6155 mg 是上限的 3 倍（约 16 g 盐）。盐重、早餐缺、蛋白纤维都不够，三件事得改。',
        tips: [
          '钠 6155 mg 是上限的 3 倍，大头是金汤酸菜鱼 1600 mg、鲜虾云吞汤面 1300 mg、八仙腿仔粥 1100 mg。点餐备注「少盐少油、汤别喝」，一天能降 600–900 mg。',
          '早餐又没吃，11:40 才有第一餐。明天早上补一顿：粥 + 1 个蛋 + 1 杯奶，约 300 kcal、蛋白 15 g，全天就稳了。',
          '鱼香肉丝和红烧茄子都是油多酱汁重，脂肪占 35 g。只留一道，另一半换成清炒时蔬，能省 200 kcal 和 700 mg 钠。',
          '纤维 15 g 不到目标 25 g 的一半。红米糙米饭保留，再加一份深色蔬菜，约能补 5 g。'
        ],
        tags: ['全外食', '钠严重超标', '无早餐', '纤维偏低', '热量略低']
      }
    },

    /* ===== 2026-11-28（周六）—— 德华楼早餐 + 茶百道 + 南京大牌档晚餐 ===== */
    '2026-11-28': {
      meals: {
        breakfast: [
          { id: 'd2801', name: '茶叶卤鸡蛋（3个）', grams: 165, kcal: 264, protein: 22.3, carbs: 2.6, fat: 15.2, fiber: 0, sodium: 660, sugar: 1.0, source: 'ai', note: '09:34 下单 · 德华楼' },
          { id: 'd2802', name: '原汤宽粉（1碗·不辣）', grams: 500, kcal: 330, protein: 5.0, carbs: 70.0, fat: 1.5, fiber: 2.0, sodium: 1200, sugar: 3.0, source: 'ai', note: '09:34 下单 · 德华楼' },
          { id: 'd2803', name: '高蛋白豆浆拿铁', grams: 500, kcal: 150, protein: 8.0, carbs: 12.0, fat: 6.0, fiber: 0, sodium: 50, sugar: 1.0, source: 'ai', note: '09:34 下单 · 德华楼' },
          { id: 'd2804', name: '黑麦香菇鲜肉饺子（12个）', grams: 240, kcal: 530, protein: 22.0, carbs: 64.0, fat: 19.0, fiber: 4.0, sodium: 1100, sugar: 2.0, source: 'ai', note: '09:34 下单 · 德华楼' }
        ],
        lunch: [],
        snack: [
          { id: 'd2805', name: '维斯那苹果奶绿（大杯/常规）', grams: 700, kcal: 310, protein: 5.0, carbs: 50.0, fat: 11.0, fiber: 0, sodium: 130, sugar: 40.0, source: 'ai', note: '15:56 下单 · 茶百道' },
          { id: 'd2806', name: '椰果（分装）', grams: 30, kcal: 25, protein: 0, carbs: 6.0, fat: 0, fiber: 0, sodium: 5, sugar: 3.0, source: 'ai', note: '15:56 下单 · 茶百道' }
        ],
        dinner: [
          { id: 'd2807', name: '沙葱姜丝拌菜白（清爽开胃）', grams: 200, kcal: 120, protein: 2.5, carbs: 8.0, fat: 7.5, fiber: 2.5, sodium: 650, sugar: 4.0, source: 'ai', note: '16:18 下单 · 南京大牌档' },
          { id: 'd2808', name: '可以喝的鱼汤酸菜鱼', grams: 550, kcal: 380, protein: 30.0, carbs: 9.0, fat: 22.0, fiber: 2.0, sodium: 1500, sugar: 3.0, source: 'ai', note: '16:18 下单 · 南京大牌档' }
        ]
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '热量 2109 kcal、蛋白 95 g，差一点，早餐也吃了。但钠 5295 mg 是上限的 2.6 倍（约 13.6 g 盐），蔬菜只有 280 g、纤维 10.5 g 偏低，糖 57 g 大头是那杯苹果奶绿。盐和菜是主要问题。',
        tips: [
          '钠 5295 mg 的大头：鱼汤酸菜鱼 1500 mg、原汤宽粉 1200 mg、饺子蘸料 1100 mg、茶叶卤蛋 3 个 660 mg。汤不喝光、卤蛋换白水蛋，能降 600–800 mg。',
          '纤维只有 10.5 g，不到目标 25 g 的一半。晚餐那道拌菜白太少了，加一份炒青菜或一份木耳，约补 5 g。',
          '糖 57 g 里 43 g 来自那杯苹果奶绿。换无糖茶或纯牛奶，今天能省 40 g 糖。',
          '蛋白 95 g，接近目标 113 g，保持这个吃饭节奏。'
        ],
        tags: ['午餐未记录', '蛋白达标', '钠严重超标', '纤维很低', '含糖饮料']
      }
    },

    /* ===== 2026-11-29（周日）—— 德华楼早餐 + 避风塘浓汤花胶鸡晚餐（午饭还没记） ===== */
    '2026-11-29': {
      meals: {
        breakfast: [
          { id: 'd2901', name: '五谷玉米汁（1杯）', grams: 300, kcal: 145, protein: 3.0, carbs: 30.0, fat: 0.8, fiber: 1.5, sodium: 25, sugar: 12.0, source: 'ai', note: '10:31 下单 · 德华楼' },
          { id: 'd2902', name: '茶叶卤鸡蛋（3个）', grams: 165, kcal: 264, protein: 22.3, carbs: 2.6, fat: 15.2, fiber: 0, sodium: 660, sugar: 1.0, source: 'ai', note: '10:31 下单 · 德华楼' },
          { id: 'd2903', name: '糊米酒（1杯）', grams: 250, kcal: 130, protein: 2.0, carbs: 28.0, fat: 0.3, fiber: 0.3, sodium: 10, sugar: 22.0, source: 'ai', note: '10:31 下单 · 德华楼' },
          { id: 'd2904', name: '德华小笼包（4个）', grams: 150, kcal: 290, protein: 11.0, carbs: 32.0, fat: 11.0, fiber: 1.2, sodium: 900, sugar: 2.0, source: 'ai', note: '10:31 下单 · 德华楼' },
          { id: 'd2905', name: '原汤宽粉（1碗·不辣）', grams: 500, kcal: 330, protein: 5.0, carbs: 70.0, fat: 1.5, fiber: 2.0, sodium: 1200, sugar: 3.0, source: 'ai', note: '10:31 下单 · 德华楼' },
          { id: 'd2906', name: '现磨豆浆（1杯）', grams: 300, kcal: 165, protein: 7.8, carbs: 25.5, fat: 4.8, fiber: 0.3, sodium: 60, sugar: 21.0, source: 'ai', note: '10:31 下单 · 德华楼' }
        ],
        lunch: [],
        dinner: [
          { id: 'd2907', name: '浓汤花胶鸡（一人份）', grams: 450, kcal: 320, protein: 26.0, carbs: 3.0, fat: 21.0, fiber: 0, sodium: 1700, sugar: 0.3, source: 'ai', note: '17:39 下单 · 避风塘' },
          { id: 'd2908', name: '米饭（熟·1碗）', grams: 150, kcal: 174, protein: 3.9, carbs: 38.9, fat: 0.5, fiber: 0.5, sodium: 3, sugar: 0.3, source: 'ai', note: '17:39 下单 · 避风塘' }
        ],
        snack: []
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '今天只吃两餐，午饭跳过了。钠 4558 mg 是上限 2000 mg 的 2.3 倍（约 11.7 g 盐），糖 62 g 偏高。热量 1818 kcal、蛋白 81 g，都差一点；纤维只有 5.8 g，全天几乎没有菜。',
        tips: [
          '钠 4558 mg 的大头：浓汤花胶鸡 1700 mg、原汤宽粉 1200 mg、茶叶卤蛋 660 mg。汤只喝三口、点餐备注「少盐」，能降 600–800 mg。',
          '糖 62 g 里 43 g 来自糊米酒和甜豆浆。明天这两杯换成白水和无糖豆浆，能省 40 g 糖。',
          '午饭跳过了，这是今天最大的问题。明天中午务必吃：一份鱼或鸡（约 25 g 蛋白）加一份青菜，别让晚餐硬扛。',
          '纤维只有 5.8 g，全天几乎没有菜。明天配餐加一份炒青菜或玉米（约 100 g），能补 3 g。',
          '热量还差 635 kcal、蛋白差 32 g。下午加个苹果加一杯纯牛奶（约 200 kcal），别用奶茶补，糖会更超标。'
        ],
        tags: ['钠严重超标', '糖偏高', '纤维很低', '热量略低', '漏一顿午饭']
      },
      note: '今天只吃两餐：早餐（德华楼）+ 晚餐（避风塘浓汤花胶鸡），午饭没吃'
    },

    /* ===== 2026-11-30（周一）—— 德华楼早餐 + 桃兔井午餐 + 绿茶餐厅晚餐（三餐齐） ===== */
    '2026-11-30': {
      meals: {
        breakfast: [
          { id: 'd3001', name: '茶叶卤鸡蛋（2个）', grams: 110, kcal: 176, protein: 14.9, carbs: 1.8, fat: 10.1, fiber: 0, sodium: 440, sugar: 0.7, source: 'ai', note: '09:56 下单 · 德华楼 青山印象城店' },
          { id: 'd3002', name: '高蛋白普洱豆浆（1杯）', grams: 300, kcal: 111, protein: 8.1, carbs: 12.0, fat: 3.6, fiber: 0.6, sodium: 60, sugar: 3.9, source: 'ai', note: '09:56 下单 · 德华楼 青山印象城店' },
          { id: 'd3003', name: '原汤面（热干面条·1碗·不辣）', grams: 400, kcal: 420, protein: 12.0, carbs: 64.0, fat: 11.2, fiber: 4.0, sodium: 1100, sugar: 4.0, source: 'ai', note: '09:56 下单 · 德华楼 青山印象城店' },
          { id: 'd3004', name: '德华小笼包（4个）', grams: 150, kcal: 290, protein: 11.0, carbs: 32.0, fat: 11.0, fiber: 1.2, sodium: 900, sugar: 2.0, source: 'ai', note: '09:56 下单 · 德华楼 青山印象城店' }
        ],
        lunch: [
          { id: 'd3005', name: '番茄牛丼肥牛饭（1人份）', grams: 500, kcal: 580, protein: 34.0, carbs: 62.0, fat: 21.0, fiber: 3.0, sodium: 1300, sugar: 7.0, source: 'ai', note: '14:10 下单 · 桃兔井·肥牛饭' },
          { id: 'd3006', name: '爆浆豆腐（4个）', grams: 160, kcal: 190, protein: 8.5, carbs: 15.0, fat: 10.5, fiber: 1.0, sodium: 520, sugar: 2.0, source: 'ai', note: '14:10 下单 · 桃兔井·肥牛饭' },
          { id: 'd3007', name: '赠品小菜（1份）', grams: 100, kcal: 45, protein: 1.5, carbs: 5.0, fat: 1.5, fiber: 1.2, sodium: 350, sugar: 1.5, source: 'ai', note: '14:10 下单 · 桃兔井·肥牛饭 · 商家赠送' }
        ],
        dinner: [
          { id: 'd3008', name: '粉丝裹虾单人餐（小份·含米饭）', grams: 450, kcal: 650, protein: 30.0, carbs: 78.0, fat: 21.0, fiber: 2.0, sodium: 1500, sugar: 5.0, source: 'ai', note: '18:37 下单 · 绿茶餐厅（武昌万象城店）' },
          { id: 'd3009', name: '赠品小菜（1份）', grams: 100, kcal: 45, protein: 1.5, carbs: 5.0, fat: 1.5, fiber: 1.2, sodium: 350, sugar: 1.5, source: 'ai', note: '18:37 下单 · 绿茶餐厅（武昌万象城店） · 商家赠送' }
        ],
        snack: []
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '今天三餐齐：德华楼早餐、桃兔井午餐、绿茶餐厅裹虾晚餐。热量 2507 kcal 踩在目标里，蛋白 121.5 g 达标。钠 6520 mg 是上限 2000 mg 的 3.3 倍（约 16.7 g 盐），脂肪 91.4 g 超目标。纤维 14.2 g 不到一半，糖 27.6 g 略超参考线。',
        tips: [
          '钠 6520 mg 的大头：粉丝裹虾 1500 mg、肥牛饭 1300 mg、原汤面 1100 mg、小笼包 900 mg。汤别喝光、菜过一下水，一天能降 1500 mg。',
          '脂肪 91.4 g 超目标 68 g，肥牛饭和裹虾的油是大头。这周红油重的菜别超过 2 次。',
          '纤维 14.2 g，不到目标 25 g 的一半。三顿几乎没菜，明天每顿加一份深色蔬菜，能补 5 g。',
          '糖 27.6 g 略超参考线，肥牛饭的番茄酱汁占 7 g。不喝甜饮料，这一项就能压住。',
          '蛋白 121.5 g 达标，碳水 274.8 g 比目标 347 g 少 72 g。主食加半碗杂粮饭，别用奶茶补。'
        ],
        tags: ['钠严重超标', '脂肪超标', '纤维偏低', '热量达标', '蛋白达标']
      },
      note: '今天三餐都记了：德华楼早餐 + 桃兔井午餐 + 绿茶餐厅晚餐'
    },

    /* ===== 2026-12-01（周二）—— 德华楼早餐（午饭和晚饭还没记） ===== */
    '2026-12-01': {
      meals: {
        breakfast: [
          { id: 'd3101', name: '茶叶卤鸡蛋（1个）', grams: 55, kcal: 88, protein: 7.4, carbs: 0.9, fat: 5.1, fiber: 0, sodium: 220, sugar: 0.3, source: 'ai', note: '09:37 下单 · 德华楼 青山印象城店' },
          { id: 'd3102', name: '德华热干面（拌料现制·1碗）', grams: 350, kcal: 540, protein: 13.0, carbs: 74.0, fat: 20.0, fiber: 3.0, sodium: 1100, sugar: 3.0, source: 'ai', note: '09:37 下单 · 德华楼 青山印象城店' },
          { id: 'd3103', name: '五谷玉米汁（1杯）', grams: 300, kcal: 145, protein: 3.0, carbs: 30.0, fat: 0.8, fiber: 1.5, sodium: 25, sugar: 12.0, source: 'ai', note: '09:37 下单 · 德华楼 青山印象城店' },
          { id: 'd3104', name: '现磨豆浆（甜/1杯）', grams: 300, kcal: 165, protein: 7.8, carbs: 25.5, fat: 4.8, fiber: 0.3, sodium: 60, sugar: 21.0, source: 'ai', note: '09:37 下单 · 德华楼 青山印象城店' },
          { id: 'd3105', name: '荠菜鲜肉馄饨（1碗）', grams: 250, kcal: 380, protein: 16.0, carbs: 45.0, fat: 13.0, fiber: 3.0, sodium: 1100, sugar: 2.0, source: 'ai', note: '09:37 下单 · 德华楼 青山印象城店' }
        ],
        lunch: [],
        dinner: [],
        snack: []
      },
      analysis: {
        by: 'Mavis · MiniMax 直连小秘书',
        summary: '今天只记了早餐（德华楼 09:37 下单）：卤蛋、热干面、玉米汁、甜豆浆、荠菜鲜肉馄饨。热量 1318 kcal，蛋白 47.2 g 不到目标的一半。钠 2505 mg 已超过上限 2000 mg（约 6.4 g 盐）。纤维只有 7.8 g，糖 38.3 g 超参考线。',
        tips: [
          '钠 2505 mg 的大头：热干面 1100 mg、馄饨 1100 mg、卤蛋 220 mg。麻酱少放一半、汤别喝光，能降 800 mg。',
          '糖 38.3 g 超参考线，甜豆浆 21 g、玉米汁 12 g。豆浆换无糖，能省 18 g。',
          '纤维 7.8 g，早餐几乎没菜。馄饨里的荠菜算一点，再加份凉拌黄瓜，能补 3 g。',
          '蛋白 47.2 g 差 66 g。早餐加 1 杯牛奶或 1 个蛋，能补 8 g。',
          '热量 1318 kcal 只到目标的五成。中午补一顿主食加蛋白，别让晚餐硬扛。'
        ],
        tags: ['钠严重超标', '糖偏高', '纤维很低', '热量偏低', '只记了早餐']
      },
      note: '今天只记了早餐（德华楼 09:37 下单），午饭和晚饭还没记'
    }
  },

  /* ===== 爸爸的记录：独立档案、独立数据，页面顶部可切换 ===== */
  father: {
    label: '爸爸',
    profileHint: {
      note: '页面「我的档案」里的默认值，已按爸爸情况填好（男 / 79 岁 / 165cm / 65kg / 轻度活动 / 维持）。',
      sex: 'male', age: 79, height: 165, weight: 65, activity: 1.375, mode: 'keep'
    },
    days: {
      /* ===== 2026-11-29（周日）—— 上午 三镇民生甜食馆 面+豆浆+卤蛋，晚餐 大米先生 炒腊肉+糯米饭 ===== */
      '2026-11-29': {
        meals: {
          breakfast: [
            { id: 'f2901', name: '榨菜肉丝面（1碗）', grams: 550, kcal: 390, protein: 14.0, carbs: 62.0, fat: 8.0, fiber: 2.0, sodium: 1150, sugar: 2.0, source: 'ai', note: '上午 · 三镇民生甜食馆' },
            { id: 'f2902', name: '经典黄豆浆（1杯）', grams: 300, kcal: 100, protein: 4.5, carbs: 14.0, fat: 2.5, fiber: 0.5, sodium: 40, sugar: 10.0, source: 'ai', note: '上午 · 三镇民生甜食馆' },
            { id: 'f2903', name: '香卤鸡蛋（3个）', grams: 165, kcal: 450, protein: 40.5, carbs: 4.8, fat: 27.6, fiber: 0, sodium: 1100, sugar: 1.8, source: 'ai', note: '上午 · 三镇民生甜食馆' }
          ],
          lunch: [],
          dinner: [
            { id: 'f2904', name: '红菜苔炒腊肉（1份）', grams: 220, kcal: 290, protein: 13.0, carbs: 4.0, fat: 24.0, fiber: 4.0, sodium: 950, sugar: 2.0, source: 'ai', note: '晚餐 · 大米先生（武商MALL 众园店）' },
            { id: 'f2905', name: '茭白炒肉（1份）', grams: 200, kcal: 255, protein: 13.0, carbs: 5.0, fat: 20.0, fiber: 2.5, sodium: 700, sugar: 2.0, source: 'ai', note: '晚餐 · 大米先生（武商MALL 众园店）' },
            { id: 'f2906', name: '香糯米饭（1份）', grams: 200, kcal: 270, protein: 5.0, carbs: 60.0, fat: 0.6, fiber: 0.6, sodium: 5, sugar: 0.3, source: 'ai', note: '晚餐 · 大米先生（武商MALL 众园店）' }
          ],
          snack: []
        },
        analysis: {
          by: 'Mavis · MiniMax 直连小秘书',
          summary: '热量 1755 kcal，踩在目标里；蛋白 90 g，差一点。钠 3945 mg 是上限 2000 mg 的 2 倍（约 10 g 盐），脂肪 82.7 g 是目标 49 g 的 1.7 倍。',
          tips: [
            '钠 3945 mg 的大头：榨菜肉丝面 1150 mg、香卤鸡蛋 1100 mg、炒腊肉 950 mg。面汤少喝、卤蛋换白水蛋，能降 600–800 mg。',
            '脂肪 82.7 g 超了：腊肉和两道炒菜的油是大头。这一周腊肉、炒肉合计别超过 2 次，其余日子换清蒸鱼或白灼虾。',
            '纤维 9.6 g，不到目标 25 g 的一半。红菜苔那顿做得对，明天再加一份炒青菜或凉拌黄瓜，能补 4 g。',
            '糖 18 g 在参考线内，主要来自那杯豆浆，不用减。蛋白差 8 g，加 1 个鸡蛋就够了。',
            '午饭还没看到记录。吃了就发我；没吃的话明天中午补一顿，蛋白还能再上 15 g。'
          ],
          tags: ['钠严重超标', '脂肪超标', '纤维很低', '热量达标', '午饭未记']
        },
        note: '今天收到上午和晚餐的订单，午饭还没记'
      },

      /* ===== 2026-11-30（周一）—— 三镇民生甜食馆早餐 + 丽小馆晚餐（两餐制） ===== */
      '2026-11-30': {
        meals: {
          breakfast: [
            { id: 'f3001', name: '牛肉面（1碗）', grams: 500, kcal: 430, protein: 17.0, carbs: 72.0, fat: 8.0, fiber: 2.5, sodium: 1250, sugar: 2.5, source: 'ai', note: '10:52 下单 · 三镇民生甜食馆（工业四路店）' },
            { id: 'f3002', name: '经典黄豆浆（1杯）', grams: 300, kcal: 100, protein: 4.5, carbs: 14.0, fat: 2.5, fiber: 0.5, sodium: 40, sugar: 10.0, source: 'ai', note: '10:52 下单 · 三镇民生甜食馆（工业四路店）' },
            { id: 'f3003', name: '香卤鸡蛋（3个）', grams: 165, kcal: 450, protein: 40.5, carbs: 4.8, fat: 27.6, fiber: 0, sodium: 1100, sugar: 1.8, source: 'ai', note: '10:52 下单 · 三镇民生甜食馆（工业四路店）' }
          ],
          lunch: [],
          dinner: [
            { id: 'f3004', name: '麻辣牛肉（1份）', grams: 350, kcal: 380, protein: 22.0, carbs: 6.0, fat: 28.0, fiber: 2.5, sodium: 1400, sugar: 2.0, source: 'ai', note: '18:43 下单 · 丽小馆·湖北蒸菜大王' },
            { id: 'f3005', name: '酸辣土豆丝（1份）', grams: 200, kcal: 200, protein: 3.0, carbs: 32.0, fat: 8.0, fiber: 2.5, sodium: 600, sugar: 2.0, source: 'ai', note: '18:43 下单 · 丽小馆·湖北蒸菜大王' },
            { id: 'f3006', name: '米饭（熟·1碗）', grams: 150, kcal: 174, protein: 3.9, carbs: 38.9, fat: 0.5, fiber: 0.5, sodium: 3, sugar: 0.3, source: 'ai', note: '18:43 下单 · 丽小馆·湖北蒸菜大王' }
          ],
          snack: []
        },
        analysis: {
          by: 'Mavis · MiniMax 直连小秘书',
          summary: '今天两顿：上午牛肉面加豆浆加卤蛋，晚餐麻辣牛肉、土豆丝加米饭。热量 1734 kcal 踩在目标里，蛋白 91 g 差一点。钠 4393 mg 是上限 2000 mg 的 2.2 倍，脂肪 74.6 g 超目标。纤维只有 8.5 g，糖 18.6 g 在参考线内。',
          tips: [
            '钠 4393 mg 的大头：麻辣牛肉 1400 mg、牛肉面 1250 mg、卤蛋 1100 mg。汤少喝、菜过一下水，能降 1000 mg。',
            '脂肪 74.6 g 超了目标 49 g，麻辣牛肉和卤蛋是大头。这一周红油菜别超过 2 次，其余日子换清蒸鱼。',
            '纤维只有 8.5 g，土豆丝和牛肉那顿都不够。明天加一份炒青菜或凉拌黄瓜（约 200 g），能补 4 g。',
            '蛋白 91 g 差 7 g，糖 18.6 g 在参考线内。加 1 个鸡蛋或 1 杯牛奶就够了，糖不用减。',
            '碳水 168 g 偏少，主食只有半碗米饭。补半碗杂粮饭（约 100 g），油和盐都更可控。'
          ],
          tags: ['钠严重超标', '脂肪超标', '纤维很低', '热量达标', '两餐制']
        },
        note: '今天两顿：上午牛肉面+豆浆+卤蛋（三镇民生甜食馆 10:52），晚餐麻辣牛肉+土豆丝+米饭（丽小馆 18:43）'
      }
    }
  }
};
