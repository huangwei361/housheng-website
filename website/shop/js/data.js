/* 厚生 HOUSHENG · 营养商城 · 数据层（商品/用户/购物车/评价/优惠券/订单/售后） */
window.HS = window.HS || {};

/* ========== 商品数据 ========== */
HS.products = [
  // ===== 严选全球好物（真实商品实拍 · 授权经销）=====
  {id:"synutra-protein-red", cat:"基础营养", name:"圣元老君堂 营养液体蛋白", spec:"红枣味 168ml × 15 瓶 / 整箱", price:168, was:138, stock:120, sales:441, rating:4.8, reviews:186, tags:["爆款","蛋白","0乳糖"], img:"assets/products/full-synutra-protein-red.jpg", blurb:"15g 蛋白质 / 瓶,0 乳糖 0 蔗糖,专利蛋白配方,液态即饮更省心。整箱装,开箱按箱享折扣。", nutrition:["每瓶 15g 蛋白质 + 336mg 钙 + 500mg 植物蛋白肽","0 乳糖 0 蔗糖","专利蛋白配方(GB 5009.8 检测未检出乳糖/蔗糖)"], tagsNote:"圣元为品牌方授权经销"},
  {id:"synutra-milk-white", cat:"基础营养", name:"圣元老君堂 牛奶蛋白乳", spec:"175ml × 15 瓶 / 整箱", price:168, was:138, stock:80, sales:312, rating:4.7, reviews:142, tags:["新品","纯牛奶","乳制品"], img:"assets/products/full-synutra-milk-white.jpg", blurb:"配料表只有生牛乳。牧场直供 400-600ml 冷链锁鲜,3 天新鲜到家,整箱囤更划算。", nutrition:["配料只有生牛乳","每瓶 175ml,蛋白质 ≥ 3.0g / 100ml","超滤工艺物理分离,实现 0 乳糖"], tagsNote:"圣元为品牌方授权经销"},
  {id:"geben-protein-bar", cat:"运动营养", name:"哥本 乳清全麦威化蛋白棒", spec:"5 种口味 / 盒", price:79, was:55, stock:200, sales:1997, rating:4.7, reviews:243, tags:["热卖","代餐","运动"], img:"assets/products/full-geben-protein-bar.jpg", blurb:"高膳食纤维 + 高蛋白的咸化威化基底,0 反式脂肪 0 蔗糖。代餐、加班顶饿、健身后补充都合适。", nutrition:["蛋白质 24-36% / 100g","0 反式脂肪 0 蔗糖","全麦咸化基底,5 种口味"], tagsNote:"哥本为品牌方授权经销"},
  {id:"aalkidz-d3k2", cat:"基础营养", name:"爱奇氏 aalKiDz 地衣 D3 & K2", spec:"6 瓶 / 盒(买 3 送 3)", price:698, was:558, stock:60, sales:452, rating:4.8, reviews:128, tags:["爆款","D3K2","加拿大"], img:"assets/products/full-aalkidz-d3k2.jpg", blurb:"地衣来源天然维生素 D3 + K2 双通路,钙吸收与骨密度形成两不误。全家人日常钙营养。", nutrition:["地衣来源 D3 + MK-7 型 K2","加拿大原罐进口","6 瓶装(买 3 送 3)"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-vd3-calcium", cat:"基础营养", name:"爱奇氏 aalKiDz VD3 钙咀嚼片", spec:"60 片 / 瓶", price:268, was:248, stock:90, sales:386, rating:4.7, reviews:97, tags:["骨骼","儿童","D3"], img:"assets/products/full-aalkidz-vd3-calcium.jpg", blurb:"VD3 + K2 组合,帮助钙吸收与骨密度形成。咀嚼片形态,儿童与成人日常补充都方便。", nutrition:["VD3 + K2 双通路","60 片 / 瓶","加拿大原罐进口"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-d3-senior", cat:"慢病养护", name:"爱奇氏 aalKiDz 中老年钙 滴剂", spec:"1 袋 / 盒", price:298, was:248, stock:70, sales:268, rating:4.6, reviews:74, tags:["中老年","钙","液态"], img:"assets/products/full-aalkidz-d3-senior.jpg", blurb:"液体钙滴剂形态,吸收路径更短。给爸妈的日常骨骼营养,冲一冲就行。", nutrition:["液态钙滴剂","中老年骨骼日常营养","加拿大原罐进口"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-lutein", cat:"基础营养", name:"爱奇氏 aalKiDz 儿童叶黄素", spec:"30ml / 瓶", price:328, was:248, stock:75, sales:298, rating:4.8, reviews:112, tags:["儿童","护眼","加拿大"], img:"assets/products/full-aalkidz-lutein.jpg", blurb:"专利植物原料 FloraGLO® 叶黄素酯,临床数据验证。1 条 = 95% 每日建议量,屏幕时代的眼睛日常营养。", nutrition:["1 条 = 95% 每日建议摄入量","专利原料 FloraGLO®","6 种益生元复配(加拿大原罐进口)"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-liver", cat:"慢病养护", name:"爱奇氏 aalKiDz 核酸护肝片", spec:"60 片 / 瓶", price:328, was:248, stock:85, sales:341, rating:4.7, reviews:106, tags:["应酬","熬夜","日常营养"], img:"assets/products/full-aalkidz-liver.jpg", blurb:"核酸 + 葛根 + 丹参三类成分协同,应酬多、经常熬夜人群的日常营养支持。90 天为一个周期。", nutrition:["核酸 100mg + 葛根提取物 + 丹参","0 添加,温和不刺激","90 天为一个建议周期"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"flord-lutein", cat:"基础营养", name:"Flord 爱可优 天然叶黄素", spec:"月度装 / 盒", price:298, was:245, stock:65, sales:176, rating:4.6, reviews:58, tags:["护眼","天然","加拿大"], img:"assets/products/full-flord-lutein.jpg", blurb:"天然提取类胡萝卜素,川分子自由型设计。长期看屏幕、用眼强度大的人,日常眼睛营养。", nutrition:["天然提取类胡萝卜素","川分子自由型设计","加拿大原罐进口"], tagsNote:"Flord 为品牌方授权经销"},
  {id:"yixian-inulin", cat:"肠胃健康", name:"益显 Inulin 菊粉益生元", spec:"12 盒 / 提", price:368, was:278, stock:140, sales:1543, rating:4.8, reviews:271, tags:["肠道","体重管理","膳食纤维"], img:"assets/products/full-yixian-inulin.jpg", blurb:"荷兰进口 95% 菊粉,1 + 5 复配益生元(菊粉 + 6 种益生元)。肠道代谢双重支持,清爽无负担。", nutrition:["菊粉含量 95%","1 条 = 95% 每日建议摄入量","1 + 5 复配,6 种益生元"], tagsNote:"益显为品牌方授权经销"},
  {id:"yuewo-oat", cat:"肠胃健康", name:"悦沃 燕麦双星", spec:"燕麦粒 400g + 燕麦麸 400g / 双盒", price:99, was:79, stock:180, sales:219, rating:4.6, reviews:83, tags:["代餐","膳食纤维","早餐"], img:"assets/products/full-yuewo-oat.jpg", blurb:"整粒燕麦 + 燕麦麸双组合,一盒冲泡早餐、一盒拌酸奶做代餐。膳食纤维与饱腹感一起搞定。", nutrition:["燕麦粒 400g + 燕麦麸 400g","高膳食纤维","独立小袋,冲泡即食"], tagsNote:"悦沃为品牌方授权经销"},
  {id:"xiandao-seabass", cat:"基础营养", name:"鲜到鲜得 深海海鲈鱼", spec:"1050g / 条(去鳞去腮去内脏)", price:109, was:80, stock:40, sales:97, rating:4.7, reviews:39, tags:["生鲜","冷链","Omega-3"], img:"assets/products/full-xiandao-seabass.jpg", blurb:"挪威冰鲜,产地直发冷链。到手去鳞去腮去内脏已处理,清蒸或香煎都合适。", nutrition:["深海海鲈鱼 1050g","天然 Omega-3","产地直发冷链,全程低温"], tagsNote:"鲜到鲜得为品牌方授权经销"},
  // ===== 厚生自有系列（图片为生成实拍，非在售实物）=====
  {id:"d3k2",     cat:"基础营养", name:"维生素 D3 + K2",    spec:"5000IU · 90 粒 / 瓶",  price:128, was:168, stock:280, sales:1862, rating:4.9, reviews:428, tags:["爆款","骨质","免疫"], img:"../assets/generated/prod-d3k2.jpg",     blurb:"MK-7 型 K2 + D3，促进钙吸收，骨骼免疫双补",nutrition:["每份：5000IU D3 + 90mcg K2","基础营养 6 大类","0 防腐剂 0 添加糖"]},
  {id:"bcomplex", cat:"基础营养", name:"复合 B 族维生素",   spec:"8 种 B 族 · 60 粒 / 瓶", price:98,  was:128, stock:520, sales:2410, rating:4.8, reviews:632, tags:["新品","能量","代谢"], img:"../assets/generated/prod-bcomplex.jpg", blurb:"8 种 B 族协同，缓解疲劳、改善代谢",nutrition:["每份含 B1/B2/B3/B5/B6/B7/B9/B12","1 日 1 粒","全谱配方"]},
  {id:"omega3",   cat:"基础营养", name:"Omega-3 深海鱼油",  spec:"EPA + DHA · 90 粒 / 瓶", price:168, was:228, stock:340, sales:1583, rating:4.9, reviews:374, tags:["心血管","脑健康"], img:"../assets/generated/prod-omega3.jpg",   blurb:"rTG 型高吸收鱼油，心血管 + 脑健康双护",nutrition:["EPA 600mg + DHA 400mg / 2 粒","IFOS 五星认证","无腥味"]},
  {id:"magnesium",cat:"基础营养", name:"镁片 + 甘氨酸",     spec:"60 粒 / 瓶",          price:118, was:158, stock:260, sales:1428, rating:4.7, reviews:286, tags:["助眠","放松"], img:"../assets/generated/prod-magnesium.jpg",blurb:"甘氨酸镁，好吸收，助眠 + 肌肉放松双效",nutrition:["镁 200mg + 甘氨酸 / 粒","无泻剂配方","睡前 1 粒"]},
  {id:"natto",    cat:"慢病养护", name:"纳豆红曲胶囊",     spec:"60 粒 / 瓶",          price:198, was:268, stock:180, sales:986,  rating:4.8, reviews:198, tags:["三高","降脂","蓝帽子"], img:"../assets/generated/prod-natto.jpg",    blurb:"国食健字 · 纳豆激酶 + 红曲，辅助降血脂",nutrition:["纳豆激酶 2000FU / 粒","红曲米 0.3g","蓝帽子认证"]},
  {id:"balsam",   cat:"慢病养护", name:"苦瓜桑叶片",       spec:"60 片 / 瓶",          price:168, was:218, stock:220, sales:754,  rating:4.6, reviews:142, tags:["控糖","蓝帽子"], img:"../assets/generated/prod-balsam.jpg",   blurb:"苦瓜皂苷 + 桑叶生物碱，辅助调节血糖",nutrition:["苦瓜皂苷 100mg + 桑叶 200mg","蓝帽子","无添加蔗糖"]},
  {id:"sleeptime",cat:"慢病养护", name:"酸枣仁 + 茶氨酸",   spec:"30 袋 / 盒",          price:138, was:188, stock:310, sales:1284, rating:4.8, reviews:312, tags:["爆款","助眠","无褪黑素"], img:"../assets/generated/prod-sleeptime.jpg",blurb:"药食同源 · 酸枣仁 + 茶氨酸，温和助眠",nutrition:["酸枣仁 300mg + 茶氨酸 200mg","无褪黑素","无依赖"]},
  {id:"jointcare",cat:"慢病养护", name:"氨糖软骨素",       spec:"90 粒 / 瓶",          price:168, was:228, stock:240, sales:892,  rating:4.7, reviews:201, tags:["关节","中老年"], img:"../assets/generated/prod-jointcare.jpg",blurb:"氨糖 + 软骨素 + MSM 三效，关节灵活",nutrition:["氨糖 1500mg / 3 粒","软骨素 + MSM","中老年专属"]},
  {id:"probiotic",cat:"肠胃健康", name:"益生菌粉",         spec:"30 袋 / 盒 · 2g / 袋", price:138, was:188, stock:260, sales:1126, rating:4.7, reviews:236, tags:["新品","肠胃","免疫"], img:"../assets/generated/prod-probiotic.jpg",blurb:"11 种菌株 + 益生元，便秘腹泻双调节",nutrition:["11 株益生菌 300 亿 CFU","+ 益生元","耐胃酸"]},
  {id:"protein",  cat:"运动营养", name:"乳清蛋白粉",       spec:"1kg / 罐 · 香草味",   price:298, was:368, stock:140, sales:732,  rating:4.8, reviews:168, tags:["热卖","增肌","塑形"], img:"../assets/generated/prod-protein.jpg",  blurb:"新西兰进口乳清，75% 高蛋白含量",nutrition:["每份 30g 含蛋白 22.5g","低脂低糖","运动 30 分钟后饮用"]},
  {id:"liver",    cat:"慢病养护", name:"护肝片",           spec:"60 粒 / 瓶",          price:158, was:198, stock:180, sales:624,  rating:4.6, reviews:124, tags:["应酬","熬夜"], img:"../assets/generated/prod-liver.jpg",    blurb:"水飞蓟 + 葛根 + 丹参，应酬熬夜必备",nutrition:["水飞蓟素 100mg + 葛根 200mg","丹参 50mg","餐后服用"]},
  {id:"coq10",    cat:"基础营养", name:"辅酶 Q10",         spec:"60 粒 / 瓶",          price:178, was:228, stock:200, sales:518,  rating:4.7, reviews:96,  tags:["推荐","心脏","抗氧"], img:"../assets/generated/prod-coq10.jpg",    blurb:"还原型 Q10，吸收率 8 倍，心脏 + 抗氧",nutrition:["辅酶 Q10 100mg / 粒","还原型 (Ubiquinol)","40+ 推荐"]},
  // ===== 厚生个护系列（美容管理中心专题 · 基础清洁 / 修护 / 防晒 / 工具）=====
  {id:"beauty-cleanser",   cat:"个护美妆", name:"厚生 · 氨基酸洁面",       spec:"120ml / 支",     price:68,  was:98,  stock:320, sales:1862, rating:4.8, reviews:428, tags:["爆款","温和","敏感肌"], img:"../assets/generated/p-beauty-cleanser.jpg",  blurb:"弱酸性氨基酸表活，洗完不假滑不紧绷。泡沫多少不代表洗干净，成分表才是。",nutrition:["氨基酸表面活性剂","弱酸性 pH 配方","无皂基、无香精、无酒精"]},
  {id:"beauty-cream",      cat:"个护美妆", name:"厚生 · 神经酰胺修护面霜", spec:"50g / 罐",       price:168, was:238, stock:240, sales:1438, rating:4.9, reviews:356, tags:["爆款","修护","屏障"], img:"../assets/generated/p-beauty-cream.jpg",     blurb:"神经酰胺 + 角鲨烷 + 胆固醇，模拟皮肤自身脂质。刷酸后稳定期首选，也可厚敷。",nutrition:["神经酰胺 + 角鲨烷 + 胆固醇","模拟皮肤脂质结构","无香精、无酒精"]},
  {id:"beauty-sunscreen",  cat:"个护美妆", name:"厚生 · 日常防晒 SPF30+",  spec:"60ml / 支",      price:128, was:178, stock:300, sales:2104, rating:4.8, reviews:512, tags:["爆款","防晒","通勤"], img:"../assets/generated/p-beauty-sunscreen.jpg", blurb:"SPF 防 UVB 晒伤，PA 防 UVA 防晒黑。养儿不一定防老，防晒是真的可以防老。",nutrition:["SPF30+ / PA+++","肤感轻薄不泛白","用量：每次至少一元硬币大小"]},
  {id:"beauty-gua-sha",    cat:"个护美妆", name:"厚生 · 牛角刮痧板（面部）", spec:"小号 / 含收纳袋", price:78,  was:108, stock:180, sales:942,  rating:4.7, reviews:213, tags:["工具","面部"], img:"../assets/generated/p-beauty-gua-sha.jpg",     blurb:"用于面部肌肉交接处的深层放松，不是刮表皮。痘区、破损、炎症期不要用。",nutrition:["天然牛角材质","小号面部款 · 约 8cm","边缘圆润不硌手"]},
  {id:"beauty-roller",     cat:"个护美妆", name:"厚生 · 玉石按摩滚轮",     spec:"双面 / 约 10cm", price:58,  was:88,  stock:220, sales:1268, rating:4.8, reviews:287, tags:["工具","消肿"], img:"../assets/generated/p-beauty-roller.jpg",      blurb:"早晨滚一滚改善晨起浮肿，睡前滚一滚放松面部肌肉。冷藏后更舒适，冬天不建议冰滚。",nutrition:["天然玉石材质","双面设计","轻巧便于手持"]},
  {id:"beauty-yoga-band",  cat:"个护美妆", name:"厚生 · 面部瑜伽弹力带",   spec:"3 档 / 约 40cm", price:39,  was:59,  stock:260, sales:1536, rating:4.7, reviews:298, tags:["工具","3档阻力"], img:"../assets/generated/p-beauty-yoga-band.jpg",  blurb:"提升口角肌群与下颌缘轮廓。动作轻、频率低、有痛感立即停 —— 效果靠坚持不靠用力。",nutrition:["3 档阻力可调","含动作教程卡","轻量便携"]},
];

HS.categories = [
  {key:"all",      name:"全部商品", icon:"🛍️"},
  {key:"基础营养", name:"基础营养", icon:"💊"},
  {key:"慢病养护", name:"慢病养护", icon:"🛡️"},
  {key:"肠胃健康", name:"肠胃健康", icon:"🌿"},
  {key:"运动营养", name:"运动营养", icon:"💪"},
  {key:"个护美妆", name:"个护美妆", icon:"🧴"},
];

/* ========== 评价数据 ========== */
HS.reviews = {
  d3k2:[
    {uid:"U10086",name:"张先生",avatar:"张",rating:5,date:"2026-08-15",content:"吃了 3 瓶了，骨密度检查有改善，膝盖不酸了。客服回复快，会回购。",imgs:["../assets/generated/review-d3k2-1.jpg"],sku:"5000IU · 90 粒",reply:"感谢您的支持！建议每天早餐后 1 粒，搭配晒太阳 15 分钟更佳 ☀️",helpful:48},
    {uid:"U10042",name:"李女士",avatar:"李",rating:5,date:"2026-08-10",content:"医生推荐吃的，比国外品牌便宜一半多，含量也够。",imgs:[],sku:"5000IU · 90 粒",reply:"✅ 蓝帽子认证，含量足，性价比高。",helpful:32},
    {uid:"U10031",name:"王女士",avatar:"王",rating:4,date:"2026-07-28",content:"物流有点慢但是产品本身没问题，颗粒不大好吞咽。",imgs:["../assets/generated/review-d3k2-2.jpg","../assets/generated/review-d3k2-3.jpg"],sku:"5000IU · 90 粒",reply:"下次发货前可备注优先仓，我们会尽量缩短时效~",helpful:18},
  ],
  bcomplex:[
    {uid:"U10092",name:"陈女士",avatar:"陈",rating:5,date:"2026-08-18",content:"吃了 1 个月，不容易累了。早餐后吃效果最好。",imgs:["../assets/generated/review-bcomplex-1.jpg"],sku:"8 种 B 族 · 60 粒",reply:"B 族水溶性建议早餐后服用，吸收最好~",helpful:42},
    {uid:"U10078",name:"刘先生",avatar:"刘",rating:4,date:"2026-08-05",content:"加班族必备，嘴巴不溃疡了。",imgs:[],sku:"8 种 B 族 · 60 粒",reply:"👍",helpful:24},
  ],
  omega3:[
    {uid:"U10102",name:"周先生",avatar:"周",rating:5,date:"2026-08-20",content:"体检甘油三酯降了！会继续吃。",imgs:["../assets/generated/review-omega3-1.jpg"],sku:"EPA + DHA · 90 粒",reply:"恭喜！建议连续服用 3 个月一周期~",helpful:56},
  ],
  probiotic:[
    {uid:"U10105",name:"何女士",avatar:"何",rating:5,date:"2026-08-22",content:"肠胃舒服多了，便秘改善，口气也清新。",imgs:["../assets/generated/review-probiotic-1.jpg","../assets/generated/review-probiotic-2.jpg"],sku:"30 袋 · 2g",reply:"建议餐前 30 分钟温水冲服~",helpful:38},
  ],
  protein:[
    {uid:"U10110",name:"吴先生",avatar:"吴",rating:5,date:"2026-08-25",content:"健身教练推荐的品牌，溶解度好不结块。",imgs:["../assets/generated/review-protein-1.jpg"],sku:"1kg · 香草",reply:"运动 30 分钟后 + 香蕉，效果最佳 🏋️",helpful:62},
  ],
  sleeptime:[
    {uid:"U10115",name:"郑女士",avatar:"郑",rating:5,date:"2026-08-19",content:"终于找到不依赖褪黑素的了，温和不昏睡。",imgs:["../assets/generated/review-sleeptime-1.jpg"],sku:"30 袋 / 盒",reply:"睡前 30 分钟温水冲服，让身体自然放松~",helpful:78},
  ],
  "beauty-cleanser":[
    {uid:"U10201",name:"陈女士",avatar:"陈",rating:5,date:"2026-11-18",content:"之前用皂基洗完紧绷到不行，换这支之后不假滑了也不紧绷。才知道泡沫少不代表洗不干净。",imgs:[],sku:"120ml / 支",reply:"氨基酸表活温和不破坏皮脂膜，用量黄豆大小就够~",helpful:56},
    {uid:"U10202",name:"林女士",avatar:"林",rating:5,date:"2026-11-12",content:"敏感肌用了两个月没泛红，成分表干净没有香精酒精，放心。",imgs:[],sku:"120ml / 支",reply:"建议先在耳后试用 2 天再上脸哦",helpful:31},
    {uid:"U10203",name:"赵先生",avatar:"赵",rating:4,date:"2026-11-05",content:"油皮用着还行，不闷痘。早上只洗 T 区确实没那么干。",imgs:[],sku:"120ml / 支",reply:"混合皮分区清洁是对的 👍",helpful:18},
  ],
  "beauty-cream":[
    {uid:"U10211",name:"周女士",avatar:"周",rating:5,date:"2026-11-20",content:"刷酸翻车之后全靠它救回来的，泛红退了才敢加别的。厚敷确实比面膜管用。",imgs:[],sku:"50g / 罐",reply:"修护期把功效型产品全停掉，稳住最重要~",helpful:72},
    {uid:"U10212",name:"吴女士",avatar:"吴",rating:5,date:"2026-11-14",content:"换季脸颊两边干得起皮，涂了三天就好了。成分简单，用着安心。",imgs:[],sku:"50g / 罐",reply:"屏障修复类，油皮建议局部用在两颊哦",helpful:39},
    {uid:"U10213",name:"孙先生",avatar:"孙",rating:5,date:"2026-11-08",content:"在美容院做项目被推荐了乱七八糟的精华，回家按课程精简完，皮肤反而稳了。",imgs:[],sku:"50g / 罐",reply:"精简比堆产品有用得多 👍",helpful:44},
  ],
  "beauty-sunscreen":[
    {uid:"U10221",name:"刘女士",avatar:"刘",rating:5,date:"2026-11-21",content:"终于用对了 PA 等级，之前一直看 SPF 买错了好几支。质地清爽不泛白，上妆也不搓泥。",imgs:["../assets/generated/review-d3k2-1.jpg"],sku:"60ml / 支",reply:"想防黑看 PA 不看 SPF，出门前 15-30 分钟涂好成膜~",helpful:83},
    {uid:"U10222",name:"黄女士",avatar:"黄",rating:5,date:"2026-11-16",content:"通勤一整天下班没闷痘，户外补涂也不搓泥。",imgs:[],sku:"60ml / 支",reply:"户外每 2-3 小时补涂一次哦",helpful:47},
    {uid:"U10223",name:"马先生",avatar:"马",rating:4,date:"2026-11-09",content:"夏天用有点油，其它季节挺好。",imgs:[],sku:"60ml / 支",reply:"夏天可以叠硬防晒，帽子+防晒衣更扛 👒",helpful:22},
  ],
  "beauty-gua-sha":[
    {uid:"U10231",name:"李女士",avatar:"李",rating:5,date:"2026-11-19",content:"跟着按摩课一起用的，先学手法再买工具这个顺序是对的，不然真会刮伤。",imgs:[],sku:"小号 / 含收纳袋",reply:"沿肌肉走向轻刮，刮到微酸就停~",helpful:35},
    {uid:"U10232",name:"郑先生",avatar:"郑",rating:4,date:"2026-11-11",content:"手感温润，比塑料的手感好。但确实别太用力，我第一天就刮红了。",imgs:[],sku:"小号 / 含收纳袋",reply:"力度宁轻勿重，红了先停几天让皮肤恢复~",helpful:26},
  ],
  "beauty-roller":[
    {uid:"U10241",name:"王女士",avatar:"王",rating:5,date:"2026-11-22",content:"早上滚一滚浮肿消得很快，同事问我是不是没睡好其实是肿。",imgs:[],sku:"双面 / 约 10cm",reply:"轻压慢滚就行，不用太用力~",helpful:41},
    {uid:"U10242",name:"冯女士",avatar:"冯",rating:5,date:"2026-11-15",content:"睡前滚一滚放松面部，第二天上妆服帖多了。",imgs:[],sku:"双面 / 约 10cm",reply:"冷藏后更舒服，冬天常温用就好 👍",helpful:28},
  ],
  "beauty-yoga-band":[
    {uid:"U10251",name:"高女士",avatar:"高",rating:5,date:"2026-11-23",content:"第一次练脸居然不疼，用最小档慢慢来。4 周下来照镜子觉得下颌线清楚了一点。",imgs:["../assets/generated/review-d3k2-2.jpg"],sku:"3 档 / 约 40cm",reply:"从最小阻力开始，动作慢一点找发力感~",helpful:52},
    {uid:"U10252",name:"许女士",avatar:"许",rating:4,date:"2026-11-13",content:"有点后悔买晚了。开始练的时候拉到颧骨有点酸，减到最小档就好了。",imgs:[],sku:"3 档 / 约 40cm",reply:"有酸胀可以，痛感就要立刻停哦",helpful:34},
  ],
};
HS.reviews._default = [
  {uid:"U10000",name:"客户",avatar:"客",rating:5,date:"2026-08-01",content:"东西不错，厚生是大品牌值得信赖。",imgs:[],sku:"默认规格",reply:"感谢您选择厚生 ❤️",helpful:5},
];

/* ========== 优惠券 ========== */
HS.coupons = [
  {id:"NEW50",  name:"新人专享券",  amount:50,  threshold:200, scope:"全场通用",  date:"2026-12-31", status:"available", desc:"新用户首单可用"},
  {id:"FULL100",name:"满减券",      amount:100, threshold:500, scope:"全场通用",  date:"2026-12-31", status:"available", desc:"满 500 减 100"},
  {id:"HEALTH30",name:"健康日专享", amount:30,  threshold:150, scope:"基础营养",  date:"2026-10-31", status:"available", desc:"健康日专享"},
  {id:"VIP200", name:"VIP 专享",    amount:200, threshold:1000,scope:"慢病养护",  date:"2026-12-31", status:"available", desc:"VIP 会员专享"},
  {id:"OLD59",  name:"感恩回馈",    amount:50,  threshold:300, scope:"全店通用",  date:"2026-09-30", status:"used",      desc:"已使用"},
  {id:"EXP10",  name:"体验券",      amount:10,  threshold:80,  scope:"全场",      date:"2026-08-31", status:"expired",   desc:"已过期"},
];

/* ========== 营养师建议 ========== */
HS.advisors = [
  {id:"A01",name:"林悦",title:"注册营养师",avatar:"林",specialty:"慢病营养 · 三高管理",bio:"华中科技大学营养与食品卫生学硕士 · 5 年临床经验",orders:1284,rating:4.9},
  {id:"A02",name:"周易",title:"心理咨询师",avatar:"周",specialty:"睡眠 · 情绪",bio:"国家二级心理咨询师 · 8 年+ 心理疗愈",orders:892,rating:4.8},
  {id:"A03",name:"张驰",title:"运动营养师",avatar:"张",specialty:"增肌 · 减脂 · 体态",bio:"NSCA 国际认证 · 营养 + 训练综合指导",orders:756,rating:4.9},
];

/* ========== 订单示例数据 ========== */
HS.orders = [
  {id:"ORD20260820001", date:"2026-08-20", status:"shipped",   items:[{id:"d3k2",qty:2},{id:"omega3",qty:1}], total:424, address:"武汉市青山区冶金大道松阅 2 号楼"},
  {id:"ORD20260810005", date:"2026-08-10", status:"completed", items:[{id:"bcomplex",qty:1}], total:98, address:"武汉市青山区冶金大道松阅 2 号楼"},
  {id:"ORD20260725002", date:"2026-07-25", status:"completed", items:[{id:"natto",qty:1},{id:"sleeptime",qty:1}], total:336, address:"武汉市青山区冶金大道松阅 2 号楼"},
  {id:"ORD20260705009", date:"2026-07-05", status:"aftersales",items:[{id:"magnesium",qty:2}], total:236, address:"武汉市青山区冶金大道松阅 2 号楼", aftersale:{type:"退款", reason:"包装破损", amount:236, status:"处理中"}},
];

/* ========== 收藏示例 ========== */
HS.favorites = ["d3k2","omega3","probiotic","sleeptime"];

/* ========== 售后示例 ========== */
HS.aftersales = [
  {id:"AS001", orderId:"ORD20260705009", type:"仅退款", reason:"外包装破损", amount:236, status:"处理中", date:"2026-08-25"},
];

/* ========== 搜索热词 ========== */
HS.hotSearches = ["维生素D","鱼油","益生菌","助眠","蛋白粉","护肝"];

/* ========== 地址示例 ========== */
HS.addresses = [
  {id:"A1",name:"黄巍",phone:"13971691656",region:"湖北省 武汉市 青山区",detail:"冶金大道松阅 2 号楼",tag:"家",isDefault:true},
];

/* ========== 帮助 ========== */
HS.faq = [
  {q:"下单后多久发货？",a:"工作日 15:00 前下单当天发出，15:00 后次日发出。顺丰快递，48 小时内送达。"},
  {q:"支持货到付款吗？",a:"支持，详情请咨询客服。"},
  {q:"商品是否正品？",a:"100% 正品，厚生是蓝帽子保健食品备案企业，每批次可溯源。"},
  {q:"如何申请退换货？",a:"收货 7 天内未拆封可无理由退换，详情见『我的 - 售后』。"},
  {q:"蓝帽子产品有副作用吗？",a:"蓝帽子保健食品经国家审批，按推荐量服用安全无副作用；特殊人群（孕妇/慢病/服药）建议咨询营养师。"},
  {q:"营养师咨询怎么收费？",a:"新人首单可免费体验 1 次，单次 ¥498，季度套餐 ¥1280。"},
];

/* ========== 聊天会话 ========== */
HS.chatThreads = [
  {
    id:"t-merchant",
    type:"merchant",
    name:"厚生商城 · 客服小厚",
    avatar:"厚",
    role:"在线客服 · 7×24",
    lastTime:"刚刚",
    unread:2,
    messages:[
      {from:"them", text:"您好,我是厚生客服小厚,请问有什么可以帮您?", time:"09:15"},
      {from:"me",   text:"我想问一下维生素 D3 的食用方法", time:"09:16"},
      {from:"them", text:"建议每日早餐后 1 粒,搭配晒太阳 15 分钟更佳 ☀️", time:"09:17"},
      {from:"them", text:"如果与钙片同服,需间隔 2 小时以上~", time:"09:17"},
      {from:"me",   text:"好的,谢谢!", time:"09:18"},
      {from:"them", text:"亲,有订单 ORD20260820001 提醒您:已发货,顺丰运单 SF1234,预计今天 18:00 前送达📦", time:"10:24"},
      {from:"them", text:"物流有问题随时找我哈~", time:"10:24"}
    ]
  },
  {
    id:"t-advisor",
    type:"advisor",
    name:"林悦 · 注册营养师",
    avatar:"林",
    role:"慢病营养 · 三高管理",
    lastTime:"5 分钟前",
    unread:0,
    messages:[
      {from:"them", text:"您好,我是林悦营养师,您的三高管理顾问 👩‍⚕️", time:"昨天 14:00"},
      {from:"me",   text:"林老师,我刚查出血脂偏高,需要忌口什么?", time:"昨天 14:02"},
      {from:"them", text:"根据您上次发的体检报告,建议:① 每日纳豆红曲 1 粒;② 减少精制糖和饱和脂肪;③ 每周 3 次有氧运动 30 分钟", time:"昨天 14:05"},
      {from:"them", text:"我先给您开个 3 个月的调理方案,您看可以吗?", time:"昨天 14:05"},
      {from:"me",   text:"好的,谢谢林老师", time:"昨天 14:08"},
      {from:"them", text:"不客气,有任何问题随时来咨询,我会一直在线~", time:"昨天 14:09"}
    ]
  },
  {
    id:"t-aftersales",
    type:"aftersales",
    name:"售后专员 · 小美",
    avatar:"美",
    role:"售后处理中 · 单号 AS001",
    lastTime:"1 小时前",
    unread:1,
    messages:[
      {from:"them", text:"您好,我是售后专员小美,您申请的退款单 AS001 我们已收到 📋", time:"昨天 16:00"},
      {from:"me",   text:"外包装破损,麻烦尽快处理", time:"昨天 16:02"},
      {from:"them", text:"非常抱歉给您带来不便!我们已安排仓库补发一盒新的,预计明天发出,原货款 ¥236 将在签收后 24h 内原路退回您的账户", time:"昨天 16:05"},
      {from:"me",   text:"好的,谢谢", time:"昨天 16:06"},
      {from:"them", text:"请问您对这次售后处理满意吗?处理完成后麻烦给个评价,帮我们改进~", time:"1 小时前"}
    ]
  }
];

/* ========== 财务 / 账户 ========== */
HS.account = {
  balance: 528.50,        // 储值余额
  points: 1280,           // 健康积分
  level: "VIP1",          // 会员等级
  couponCount: 4,         // 优惠券数量
  expiringPoints: 200     // 即将过期积分
};

HS.transactions = [
  {id:"TX20260904001", date:"2026-09-04", type:"recharge",  amount:500,  desc:"储值卡充值",          status:"success"},
  {id:"TX20260820002", date:"2026-08-20", type:"order",     amount:-424, desc:"订单 ORD20260820001",  status:"success"},
  {id:"TX20260815003", date:"2026-08-15", type:"refund",    amount:236,  desc:"退款单 AS001",          status:"success"},
  {id:"TX20260810004", date:"2026-08-10", type:"order",     amount:-98,  desc:"订单 ORD20260810005",  status:"success"},
  {id:"TX20260725005", date:"2026-07-25", type:"consult",   amount:-498, desc:"营养师咨询(单次)",    status:"success"},
  {id:"TX20260720006", date:"2026-07-20", type:"points",    amount:50,   desc:"购物赠送积分",         status:"success"},
  {id:"TX20260710007", date:"2026-07-10", type:"recharge",  amount:200,  desc:"储值卡充值",          status:"success"},
  {id:"TX20260705008", date:"2026-07-05", type:"order",     amount:-236, desc:"订单 ORD20260705009",  status:"success"}
];

HS.rechargePlans = [
  {amount:100,  bonus:0,    desc:"体验装",      tag:""},
  {amount:500,  bonus:30,   desc:"最受欢迎",    tag:"hot"},
  {amount:1000, bonus:80,   desc:"送 8%",       tag:""},
  {amount:2000, bonus:200,  desc:"送 10%",      tag:""},
  {amount:5000, bonus:600,  desc:"送 12%",      tag:"best"}
];

/* ========== 咨询预约 ========== */
HS.consultSlots = [
  {date:"今天", slots:["14:00","15:00","16:30","20:00"]},
  {date:"明天", slots:["09:00","10:30","14:00","15:30","19:00","20:30"]},
  {date:"后天", slots:["10:00","11:30","15:00","16:30","20:00"]}
];

HS.consultTopics = [
  {key:"三高", icon:"❤️", name:"三高管理", desc:"高血压/高血脂/高血糖"},
  {key:"减脂", icon:"⚖️", name:"减脂塑形", desc:"科学减脂 + 营养搭配"},
  {key:"肠胃", icon:"🌿", name:"肠胃调理", desc:"便秘/腹泻/菌群平衡"},
  {key:"助眠", icon:"🌙", name:"睡眠改善", desc:"入睡难/易醒/多梦"},
  {key:"母婴", icon:"🤱", name:"母婴营养", desc:"孕期/哺乳期/婴幼儿"},
  {key:"运动", icon:"💪", name:"运动营养", desc:"增肌/塑形/恢复"},
  {key:"术后", icon:"🏥", name:"术后康复", desc:"术后/放化疗营养"},
  {key:"亚健康", icon:"🌱", name:"亚健康调理", desc:"疲劳/乏力/免疫低"}
];

HS.myBookings = [
  {id:"BK20260825001", advisor:"林悦", topic:"三高管理", date:"2026-08-25", time:"14:00", status:"completed", price:0,    rating:5},
  {id:"BK20260904002", advisor:"周易", topic:"睡眠改善", date:"2026-09-04", time:"19:00", status:"upcoming",  price:498,  rating:0}
];

/* ========== 售后评价记录 ========== */
HS.aftersaleRatings = [
  {id:"AS000", orderId:"ORD20260701001", type:"仅退款", rating:5, content:"客服小美很负责,退款 24h 到账 👍", date:"2026-07-02"}
];

/* ========== 后台管理 - 商家端 ========== */
HS.adminAuth = {isAdmin:false, name:"", role:""};

HS.adminStats = {
  today:  {sales: 8960,  orders: 28, newUsers: 12, conversion: "4.2%"},
  month:  {sales: 248000, orders: 826, newUsers: 386, conversion: "4.6%"},
  pending: {aftersales: 3, lowStock: 2, consultQueue: 5, reviewsToReply: 8}
};

HS.staffList = [
  {id:"S01", name:"黄巍",   role:"创始人 · 店长",   avatar:"巍", status:"online", lastActive:"刚刚"},
  {id:"S02", name:"小厚",   role:"客服主管",       avatar:"厚", status:"online", lastActive:"刚刚"},
  {id:"S03", name:"小美",   role:"售后主管",       avatar:"美", status:"online", lastActive:"5 分钟前"},
  {id:"S04", name:"小药",   role:"商品运营",       avatar:"药", status:"away",   lastActive:"30 分钟前"},
  {id:"S05", name:"小财",   role:"财务",          avatar:"财", status:"offline",lastActive:"2 小时前"}
];

HS.customerList = [
  {id:"U10001", name:"张先生", phone:"139****1234", vip:"VIP1", points:1280, orders:5,  spent:1280, lastOrder:"3 天前"},
  {id:"U10002", name:"李女士", phone:"138****5678", vip:"VIP2", points:3680, orders:12, spent:4980, lastOrder:"昨天"},
  {id:"U10003", name:"王先生", phone:"137****9012", vip:"普通",  points:180,  orders:1,  spent:128,  lastOrder:"1 周前"},
  {id:"U10004", name:"陈女士", phone:"136****3456", vip:"VIP1", points:2380, orders:8,  spent:2156, lastOrder:"今天"},
  {id:"U10005", name:"刘先生", phone:"135****7890", vip:"普通",  points:580,  orders:3,  spent:894,  lastOrder:"2 周前"},
  {id:"U10006", name:"周女士", phone:"134****2345", vip:"VIP3", points:8960, orders:24, spent:12860,lastOrder:"今天"}
];

HS.adminOrders = [
  {id:"ORD20260904001", date:"2026-09-04 11:24", customer:"陈女士", items:3, total:598, status:"pending",   pay:"微信"},
  {id:"ORD20260904002", date:"2026-09-04 10:58", customer:"周女士", items:1, total:128, status:"pending",   pay:"支付宝"},
  {id:"ORD20260904003", date:"2026-09-04 10:32", customer:"李女士", items:5, total:1280,status:"shipped",   pay:"微信"},
  {id:"ORD20260904004", date:"2026-09-04 09:15", customer:"张先生", items:2, total:336, status:"shipped",   pay:"微信"},
  {id:"ORD20260903005", date:"2026-09-03 21:42", customer:"刘先生", items:1, total:98,  status:"shipped",   pay:"银行卡"},
  {id:"ORD20260903006", date:"2026-09-03 18:24", customer:"陈女士", items:2, total:236, status:"completed", pay:"微信"},
  {id:"ORD20260902007", date:"2026-09-02 15:30", customer:"王先生", items:1, total:298, status:"completed", pay:"支付宝"},
  {id:"ORD20260901008", date:"2026-09-01 09:50", customer:"周女士", items:8, total:1856,status:"aftersales",pay:"微信"}
];

HS.consultQueue = [
  {id:"C01", user:"李女士", topic:"三高管理", advisor:"林悦", waitTime:"3 分钟", priority:"high"},
  {id:"C02", user:"张先生", topic:"肠胃调理", advisor:"周易", waitTime:"5 分钟", priority:"mid"},
  {id:"C03", user:"周女士", topic:"减脂塑形", advisor:"张驰", waitTime:"8 分钟", priority:"mid"},
  {id:"C04", user:"陈女士", topic:"睡眠改善", advisor:"周易", waitTime:"12 分钟",priority:"low"},
  {id:"C05", user:"刘先生", topic:"运动营养", advisor:"张驰", waitTime:"15 分钟",priority:"low"}
];

HS.adminProducts = HS.products.slice(); // 同步商品数据,后台可编辑

