// 向 data.js 追加 12 个真实商品 SKU(带真图)
const fs = require('fs');
const path = require('path');

const F = path.join(String.raw`C:\Users\64549\.minimax\大健康公司`, 'website', 'shop', 'js', 'data.js');
let c = fs.readFileSync(F, 'utf8');

// 幂等:若已存在则跳过
if (c.includes('synutra-protein-red')) { console.log('already added, skip'); process.exit(0); }

const NEW = `  // ===== 严选全球好物(真实商品,授权经销) =====
  {id:"synutra-protein-red", cat:"基础营养", name:"圣元老君堂 营养液体蛋白", spec:"红枣味 168ml × 15 瓶 / 整箱", price:168, was:138, stock:120, sales:441, rating:4.8, reviews:186, tags:["爆款","蛋白","0乳糖"], img:"assets/products/synutra-protein-red.jpg", blurb:"15g 蛋白质 / 瓶,0 乳糖 0 蔗糖,专利蛋白配方,液态即饮更省心。整箱装,开箱按箱享折扣。", nutrition:["每瓶 15g 蛋白质 + 336mg 钙 + 500mg 植物蛋白肽","0 乳糖 0 蔗糖","专利蛋白配方(GB 5009.8 检测未检出乳糖/蔗糖)"], tagsNote:"圣元为品牌方授权经销"},
  {id:"synutra-milk-white", cat:"基础营养", name:"圣元老君堂 牛奶蛋白乳", spec:"175ml × 15 瓶 / 整箱", price:168, was:138, stock:80, sales:312, rating:4.7, reviews:142, tags:["新品","纯牛奶","乳制品"], img:"assets/products/synutra-milk-white.jpg", blurb:"配料表只有生牛乳。牧场直供 400-600ml 冷链锁鲜,3 天新鲜到家,整箱囤更划算。", nutrition:["配料只有生牛乳","每瓶 175ml,蛋白质 ≥ 3.0g / 100ml","超滤工艺物理分离,实现 0 乳糖"], tagsNote:"圣元为品牌方授权经销"},
  {id:"geben-protein-bar", cat:"运动营养", name:"哥本 乳清全麦威化蛋白棒", spec:"5 种口味 / 盒", price:79, was:55, stock:200, sales:1997, rating:4.7, reviews:243, tags:["热卖","代餐","运动"], img:"assets/products/geben-protein-bar.jpg", blurb:"高膳食纤维 + 高蛋白的咸化威化基底,0 反式脂肪 0 蔗糖。代餐、加班顶饿、健身后补充都合适。", nutrition:["蛋白质 24-36% / 100g","0 反式脂肪 0 蔗糖","全麦咸化基底,5 种口味"], tagsNote:"哥本为品牌方授权经销"},
  {id:"aalkidz-d3k2", cat:"基础营养", name:"爱奇氏 aalKiDz 地衣 D3 & K2", spec:"6 瓶 / 盒(买 3 送 3)", price:698, was:558, stock:60, sales:452, rating:4.8, reviews:128, tags:["爆款","D3K2","加拿大"], img:"assets/products/aalkidz-d3k2.jpg", blurb:"地衣来源天然维生素 D3 + K2 双通路,钙吸收与骨密度形成两不误。全家人日常钙营养。", nutrition:["地衣来源 D3 + MK-7 型 K2","加拿大原罐进口","6 瓶装(买 3 送 3)"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-vd3-calcium", cat:"基础营养", name:"爱奇氏 aalKiDz VD3 钙咀嚼片", spec:"60 片 / 瓶", price:268, was:248, stock:90, sales:386, rating:4.7, reviews:97, tags:["骨骼","儿童","D3"], img:"assets/products/aalkidz-vd3-calcium.jpg", blurb:"VD3 + K2 组合,帮助钙吸收与骨密度形成。咀嚼片形态,儿童与成人日常补充都方便。", nutrition:["VD3 + K2 双通路","60 片 / 瓶","加拿大原罐进口"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-d3-senior", cat:"慢病养护", name:"爱奇氏 aalKiDz 中老年钙 滴剂", spec:"1 袋 / 盒", price:298, was:248, stock:70, sales:268, rating:4.6, reviews:74, tags:["中老年","钙","液态"], img:"assets/products/aalkidz-d3-senior.jpg", blurb:"液体钙滴剂形态,吸收路径更短。给爸妈的日常骨骼营养,冲一冲就行。", nutrition:["液态钙滴剂","中老年骨骼日常营养","加拿大原罐进口"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-lutein", cat:"基础营养", name:"爱奇氏 aalKiDz 儿童叶黄素", spec:"30ml / 瓶", price:328, was:248, stock:75, sales:298, rating:4.8, reviews:112, tags:["儿童","护眼","加拿大"], img:"assets/products/aalkidz-lutein.jpg", blurb:"专利植物原料 FloraGLO® 叶黄素酯,临床数据验证。1 条 = 95% 每日建议量,屏幕时代的眼睛日常营养。", nutrition:["1 条 = 95% 每日建议摄入量","专利原料 FloraGLO®","6 种益生元复配(加拿大原罐进口)"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"aalkidz-liver", cat:"慢病养护", name:"爱奇氏 aalKiDz 核酸护肝片", spec:"60 片 / 瓶", price:328, was:248, stock:85, sales:341, rating:4.7, reviews:106, tags:["应酬","熬夜","日常营养"], img:"assets/products/aalkidz-liver.jpg", blurb:"核酸 + 葛根 + 丹参三类成分协同,应酬多、经常熬夜人群的日常营养支持。90 天为一个周期。", nutrition:["核酸 100mg + 葛根提取物 + 丹参","0 添加,温和不刺激","90 天为一个建议周期"], tagsNote:"爱奇氏为品牌方授权经销"},
  {id:"flord-lutein", cat:"基础营养", name:"Flord 爱可优 天然叶黄素", spec:"月度装 / 盒", price:298, was:245, stock:65, sales:176, rating:4.6, reviews:58, tags:["护眼","天然","加拿大"], img:"assets/products/flord-lutein.jpg", blurb:"天然提取类胡萝卜素,川分子自由型设计。长期看屏幕、用眼强度大的人,日常眼睛营养。", nutrition:["天然提取类胡萝卜素","川分子自由型设计","加拿大原罐进口"], tagsNote:"Flord 为品牌方授权经销"},
  {id:"yixian-inulin", cat:"肠胃健康", name:"益显 Inulin 菊粉益生元", spec:"12 盒 / 提", price:368, was:278, stock:140, sales:1543, rating:4.8, reviews:271, tags:["肠道","体重管理","膳食纤维"], img:"assets/products/yixian-inulin.jpg", blurb:"荷兰进口 95% 菊粉,1 + 5 复配益生元(菊粉 + 6 种益生元)。肠道代谢双重支持,清爽无负担。", nutrition:["菊粉含量 95%","1 条 = 95% 每日建议摄入量","1 + 5 复配,6 种益生元"], tagsNote:"益显为品牌方授权经销"},
  {id:"yuewo-oat", cat:"肠胃健康", name:"悦沃 燕麦双星", spec:"燕麦粒 400g + 燕麦麸 400g / 双盒", price:99, was:79, stock:180, sales:219, rating:4.6, reviews:83, tags:["代餐","膳食纤维","早餐"], img:"assets/products/yuewo-oat.jpg", blurb:"整粒燕麦 + 燕麦麸双组合,一盒冲泡早餐、一盒拌酸奶做代餐。膳食纤维与饱腹感一起搞定。", nutrition:["燕麦粒 400g + 燕麦麸 400g","高膳食纤维","独立小袋,冲泡即食"], tagsNote:"悦沃为品牌方授权经销"},
  {id:"xiandao-seabass", cat:"基础营养", name:"鲜到鲜得 深海海鲈鱼", spec:"1050g / 条(去鳞去腮去内脏)", price:109, was:80, stock:40, sales:97, rating:4.7, reviews:39, tags:["生鲜","冷链","Omega-3"], img:"assets/products/xiandao-seabass.jpg", blurb:"挪威冰鲜,产地直发冷链。到手去鳞去腮去内脏已处理,清蒸或香煎都合适。", nutrition:["深海海鲈鱼 1050g","天然 Omega-3","产地直发冷链,全程低温"], tagsNote:"鲜到鲜得为品牌方授权经销"},
`;

const marker = '];\n\nHS.reviews';
const idx = c.indexOf('HS.products = [');
const endIdx = c.indexOf('];', idx);
if (idx === -1 || endIdx === -1) { console.error('marker not found'); process.exit(1); }

c = c.slice(0, endIdx) + NEW + c.slice(endIdx);
fs.writeFileSync(F, c, 'utf8');
console.log('added 12 real products to data.js');
