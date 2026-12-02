'use strict';
const GROUP2={
owl:'动|脊索动物门|鸟纲|鸮形目|鸱鸮科|bird',deer:'动|脊索动物门|哺乳纲|偶蹄目|鹿科|mammal',squirrel:'动|脊索动物门|哺乳纲|啮齿目|松鼠科|mammal',woodpecker:'动|脊索动物门|鸟纲|啄木鸟目|啄木鸟科|bird',cup:'菌|担子菌门|伞菌纲|牛肝菌目|牛肝菌科|fungus',bracket:'菌|担子菌门|伞菌纲|多孔菌目|多孔菌科|fungus',mushroom:'菌|担子菌门|伞菌纲|伞菌目|类脐菇科|fungus',oyster:'菌|担子菌门|伞菌纲|伞菌目|侧耳科|fungus',herb:'菌|担子菌门|伞菌纲|红菇目|猴头菌科|fungus',jellyfungus:'菌|担子菌门|银耳纲|银耳目|银耳科|fungus',woodear:'菌|担子菌门|伞菌纲|木耳目|木耳科|fungus',
kingfisher:'动|脊索动物门|鸟纲|佛法僧目|翠鸟科|bird',heron:'动|脊索动物门|鸟纲|鹈形目|鹭科|bird',otter:'动|脊索动物门|哺乳纲|食肉目|鼬科|mammal',beaver:'动|脊索动物门|哺乳纲|啮齿目|河狸科|mammal',salamander:'动|脊索动物门|两栖纲|有尾目|隐鳃鲵科|frog',pondweed:'植|维管植物门|木兰纲|泽泻目|眼子菜科|plant',bladderwort:'植|维管植物门|木兰纲|唇形目|狸藻科|flower',waterclover:'植|维管植物门|水龙骨纲|槐叶苹目|蘋科|plant',damselfly:'动|节肢动物门|昆虫纲|蜻蜓目|色蟌科|bug',waterstrider:'动|节肢动物门|昆虫纲|半翅目|黾蝽科|bug',
barnacle:'动|节肢动物门|鞘甲纲|受精囊目|古藤壶科|shell',shorecrab:'动|节肢动物门|软甲纲|十足目|弓蟹科|crab',oystershell:'动|软体动物门|双壳纲|牡蛎目|牡蛎科|shell',limpet:'动|软体动物门|腹足纲|笠形腹足目|笠贝科|shell',chiton:'动|软体动物门|多板纲|新石鳖目|石鳖科|shell',cormorant:'动|脊索动物门|鸟纲|鲣鸟目|鸬鹚科|bird',tern:'动|脊索动物门|鸟纲|鸻形目|鸥科|bird',seal:'动|脊索动物门|哺乳纲|食肉目|海豹科|mammal',eelgrass:'植|维管植物门|木兰纲|泽泻目|大叶藻科|plant',mangrove:'植|维管植物门|木兰纲|金虎尾目|红树科|plant',
daisy:'植|维管植物门|木兰纲|菊目|菊科|flower',clover:'植|维管植物门|木兰纲|豆目|豆科|flower',grass:'植|维管植物门|木兰纲|禾本目|禾本科|plant',buttercup:'植|维管植物门|木兰纲|毛茛目|毛茛科|flower',orchid:'植|维管植物门|木兰纲|天门冬目|兰科|flower',bee:'动|节肢动物门|昆虫纲|膜翅目|蜜蜂科|bug',beetle:'动|节肢动物门|昆虫纲|鞘翅目|瓢虫科|bug',butterfly:'动|节肢动物门|昆虫纲|鳞翅目|蛱蝶科|bug',grasshopper:'动|节肢动物门|昆虫纲|直翅目|蝗科|bug',hare:'动|脊索动物门|哺乳纲|兔形目|兔科|mammal',hedgehog:'动|脊索动物门|哺乳纲|真盲缺目|猬科|mammal',lark:'动|脊索动物门|鸟纲|雀形目|百灵科|bird',
barreleye:'动|脊索动物门|辐鳍鱼纲|水珍鱼目|后肛鱼科|fish',viper:'动|脊索动物门|辐鳍鱼纲|巨口鱼目|巨口鱼科|fish',angler:'动|脊索动物门|辐鳍鱼纲|鮟鱇目|黑角鮟鱇科|fish',triplespine:'动|脊索动物门|辐鳍鱼纲|鮟鱇目|角鮟鱇科|fish',lantern:'动|脊索动物门|辐鳍鱼纲|灯笼鱼目|灯笼鱼科|fish',shark:'动|脊索动物门|软骨鱼纲|鼠鲨目|剑吻鲨科|fish',frill:'动|脊索动物门|软骨鱼纲|六鳃鲨目|皱鳃鲨科|fish',vampire:'动|软体动物门|头足纲|幽灵蛸目|幽灵蛸科|octopus',nautilus:'动|软体动物门|头足纲|鹦鹉螺目|鹦鹉螺科|shell',giant:'动|软体动物门|头足纲|开眼目|大王乌贼科|octopus',bathy:'动|节肢动物门|软甲纲|等足目|漂水虱科|shrimp',crab:'动|节肢动物门|软甲纲|十足目|巨螯蟹科|crab'
};
const EXTRA_ROWS=`forest|灰林鸮|Strix aluco|owl|林鸮属|常在夜间活动，能借听觉发现猎物。
forest|梅花鹿|Cervus nippon|deer|鹿属|不少种群的个体在夏季带有明显白斑。
forest|马鹿|Cervus elaphus|deer|鹿属|雄鹿的角会定期脱落并重新长出。
forest|欧亚红松鼠|Sciurus vulgaris|squirrel|松鼠属|灵活的尾巴有助于在树枝间保持平衡。
forest|大斑啄木鸟|Dendrocopos major|woodpecker|啄木鸟属|有时会把松果卡在缝里再啄开。
forest|美味牛肝菌|Boletus edulis|cup|牛肝菌属|菌盖下方有孔状组织，而非菌褶。
forest|云芝|Trametes versicolor|bracket|栓菌属|扇形菌盖常有多色同心带。
forest|香菇|Lentinula edodes|mushroom|香菇属|野外可见于倒木等木质基质。
forest|糙皮侧耳|Pleurotus ostreatus|oyster|侧耳属|扇形菌盖常从木材一侧层层伸出。
forest|猴头菌|Hericium erinaceus|herb|猴头菌属|子实体可长出密密下垂的细刺。
forest|银耳|Tremella fuciformis|jellyfungus|银耳属|白色或近透明的子实体有胶质外观。
forest|黑木耳|Auricularia heimuer|woodear|木耳属|柔软的子实体外形像耳朵。
water|普通翠鸟|Alcedo atthis|kingfisher|翠鸟属|常在水边短暂停栖，再俯冲入水。
water|苍鹭|Ardea cinerea|heron|鹭属|常在浅水中静立，等待猎物接近。
water|欧亚水獭|Lutra lutra|otter|水獭属|有适于游泳的身体、足蹼和浓密皮毛。
water|欧亚河狸|Castor fiber|beaver|河狸属|利用枝条等材料营造巢穴，有时也筑坝。
water|日本大鲵|Andrias japonicus|salamander|大鲵属|是两栖类，可生活在清凉溪河中。
water|菹草|Potamogeton crispus|pondweed|眼子菜属|沉水叶的边缘常呈波浪状。
water|普通狸藻|Utricularia vulgaris|bladderwort|狸藻属|水下捕虫囊能借水流吸入细小猎物。
water|田字草|Marsilea quadrifolia|waterclover|蘋属|是蕨类；四枚小叶常让人联想到四叶草。
water|美丽色蟌|Calopteryx virgo|damselfly|色蟌属|常在水边活动，幼体在水中生活。
water|湖黾|Gerris lacustris|waterstrider|黾蝽属|疏水表面与水的表面张力让它能在水面移动。
coast|大藤壶|Semibalanus balanoides|barnacle|半藤壶属|成体固定在基底上，能伸出蔓足滤食。
coast|滨蟹|Hemigrapsus sanguineus|shorecrab|弓蟹属|常活动于岩石下及潮间带缝隙。
coast|欧洲平牡蛎|Ostrea edulis|oystershell|牡蛎属|成体通过滤食获得水中的微小食物颗粒。
coast|普通笠贝|Patella vulgata|limpet|笠贝属|锥帽形的壳和强壮腹足有助于留在潮间带岩石上。
coast|珠粒石鳖|Chiton granosus|chiton|石鳖属|背面由相互搭接的壳板保护。
coast|普通鸬鹚|Phalacrocorax carbo|cormorant|鸬鹚属|能潜水追鱼，上岸后常展开双翅。
coast|北极燕鸥|Sterna paradisaea|tern|燕鸥属|每年在北极地区和南极附近海域之间迁徙。
coast|斑海豹|Phoca largha|seal|海豹属|体表常有深浅斑点，分布于北太平洋一带。
coast|大叶藻|Zostera marina|eelgrass|大叶藻属|是会开花的沉水植物，不属于藻类。
coast|红海榄|Rhizophora stylosa|mangrove|红树属|支柱根有助于稳定在潮间带泥沙中。
meadow|雏菊|Bellis perennis|daisy|雏菊属|看似一朵花的头状花序由多朵小花组成。
meadow|普通蒲公英|Taraxacum officinale|daisy|蒲公英属|成熟果实的冠毛有助于随风传播。
meadow|向日葵|Helianthus annuus|daisy|向日葵属|花盘中央由大量细小的管状花组成。
meadow|白车轴草|Trifolium repens|clover|车轴草属|常以匍匐茎扩展，叶通常有三枚小叶。
meadow|红车轴草|Trifolium pratense|clover|车轴草属|多朵小花聚在一起形成近圆形花序。
meadow|草地早熟禾|Poa pratensis|grass|早熟禾属|地下茎可向四周伸展并萌发新株。
meadow|匍枝毛茛|Ranunculus repens|buttercup|毛茛属|匍匐枝的部分节位可以生根。
meadow|蜂兰|Ophrys apifera|orchid|眉兰属|花的唇瓣外形让人联想到蜜蜂。
meadow|西方蜜蜂|Apis mellifera|bee|蜜蜂属|可通过摆尾舞传达食源的大致方向和距离。
meadow|地熊蜂|Bombus terrestris|bee|熊蜂属|能振动花朵，帮助部分植物释放花粉。
meadow|七星瓢虫|Coccinella septempunctata|beetle|瓢虫属|红色鞘翅与七个黑斑是常见特征。
meadow|小荨麻蛱蝶|Aglais urticae|butterfly|荨麻蛱蝶属|幼虫常取食荨麻类植物。
meadow|飞蝗|Locusta migratoria|grasshopper|飞蝗属|后足发达，能跳跃，成虫也会飞行。
meadow|欧洲野兔|Lepus europaeus|hare|兔属|结实的后腿适合在开阔地奔跑。
meadow|欧洲刺猬|Erinaceus europaeus|hedgehog|猬属|遇到威胁时会蜷缩成团。
meadow|云雀|Alauda arvensis|lark|云雀属|雄鸟常在开阔地边飞边鸣。
deep|大鳍后肛鱼|Macropinna microstoma|barreleye|大鳍后肛鱼属|透明头罩内有一双可转动的管状眼。
deep|斯氏蝰鱼|Chauliodus sloani|viper|蝰鱼属|长齿十分醒目，身体具有发光器官。
deep|约翰逊黑角鮟鱇|Melanocetus johnsonii|angler|黑角鮟鱇属|雌鱼头部的发光诱饵能吸引猎物。
deep|三棘角鮟鱇|Cryptopsaras couesii|triplespine|隐棘鮟鱇属|雌鱼有形似钓竿的结构。
deep|冰川灯笼鱼|Benthosema glaciale|lantern|底灯鱼属|身体两侧的发光器可以发出微光。
deep|欧氏尖吻鲛|Mitsukurina owstoni|shark|尖吻鲛属|长吻下方的颌在捕食时可向前伸出。
deep|皱鳃鲨|Chlamydoselachus anguineus|frill|皱鳃鲨属|细长身体两侧有六对鳃裂。
deep|幽灵蛸|Vampyroteuthis infernalis|vampire|幽灵蛸属|腕间有膜，可见于较深的低氧水层。
deep|珍珠鹦鹉螺|Nautilus pompilius|nautilus|鹦鹉螺属|螺旋外壳分隔成多个腔室。
deep|大王乌贼|Architeuthis dux|giant|大王乌贼属|眼睛很大，有助于在微光中感知周围。
deep|巨型深海大虱|Bathynomus giganteus|bathy|大王具足虫属|是等足类甲壳动物，形似放大的潮虫。
deep|日本蜘蛛蟹|Macrocheira kaempferi|crab|巨螯蟹属|细长的步足展开后跨度很大。`.split('\n');
const EXTRA_SPECIES=EXTRA_ROWS.map((line,i)=>{
 const [pack,name,sci,key,genus,fact]=line.split('|');
 const [k,...group]=GROUP2[key].split('|'); const art=group.pop();
 return {id:61+i,name,sci,fact,art,packs:[pack],path:[({动:'动物界',植:'植物界',菌:'真菌界'})[k],...group,genus,name]};
});
const EXTRASETS=[['woodland-deer','林间有角',[62,63]],['forest-fungi','倒木邻居',[67,68,69,70,71,72]],['pond-dwellers','淡水居民',[73,74,75,76,77]],['coast-watch','潮线日志',[83,84,85,86,87]],['meadow-bloom','一席花草',[93,94,95,96,97,100]],['deep-light','深海灯火',[109,110,111,112,113]],['deep-shells','无声潜航',[116,117,118,119,120]]];
if(typeof module!=='undefined')module.exports={EXTRA_SPECIES,EXTRASETS};
