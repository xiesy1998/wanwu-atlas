'use strict';
const $=id=>document.getElementById(id), KEY='wanwu-atlas-v1', RANK=['界','门','纲','目','科','属','种'], TIER=['N','R','SR','SSR','UR'], cost=12;
if(typeof EXTRA_SPECIES!=='undefined')SPECIES.push(...EXTRA_SPECIES);
if(typeof EXTRASETS!=='undefined')SETS.push(...EXTRASETS);
const E=typeof ATLAS_ECON!=='undefined'?ATLAS_ECON:require('./economy.js');
const BASIC={id:'basic',name:'基础观察包',icon:'◉',desc:'全图鉴物种均可出现',colors:['#44347a','#192047','#5a9a7f']};
const RARE={id:'rare',name:'稀有观察包',icon:'✧',desc:'只出 R 及以上卡面',colors:['#3278ae','#254178','#68c7d2']};
const GOLD={id:'gold',name:'金色传奇包',icon:'✶',desc:'只出 SR 及以上卡面',colors:['#b18c46','#472b4f','#e3b55d']};
const DECKS=[BASIC,...PACKS,RARE,GOLD], deck=id=>DECKS.find(p=>p.id===id);
const byId=Object.fromEntries(SPECIES.map(s=>[s.id,s])), pools={basic:SPECIES,gold:SPECIES,rare:SPECIES,...Object.fromEntries(PACKS.map(p=>[p.id,SPECIES.filter(s=>s.packs.includes(p.id))]))};
const poolFor=(s,id)=>id==='rare'?pools[s.eco.rareHabitat]:pools[id];
const packSize=id=>id==='basic'?1:3;
const stockFor=(s,id)=>s.stock[id]+(id==='basic'?s.bonus:0);
const packName=(s,id)=>id==='rare'?deck(s.eco.rareHabitat).name.replace('观察包','')+'稀有包':deck(id).name;
const fresh=()=>({v:1,opened:0,notes:0,bonus:0,stock:Object.fromEntries(DECKS.map(p=>[p.id,p.id==='basic'?10:0])),cards:{},claimed:[],task:false,last:[],eco:E.profile()});
const int=(v,max=1000000)=>Number.isInteger(v)&&v>=0&&v<=max;
function checked(o){
 if(!o||o.v!==1||!int(o.opened)||!int(o.notes)||!int(o.bonus)||!o.stock||!['forest','water','coast'].every(id=>int(o.stock[id]))||!DECKS.every(p=>!Object.hasOwn(o.stock,p.id)||int(o.stock[p.id]))||!o.cards||typeof o.cards!=='object'||Array.isArray(o.cards)||!Array.isArray(o.claimed)||typeof o.task!=='boolean'||!Array.isArray(o.last))throw Error('存档格式不正确');
 const clean=fresh(); Object.assign(clean,{opened:o.opened,notes:o.notes,bonus:o.bonus,task:o.task});
 for(const p of DECKS)clean.stock[p.id]=o.stock[p.id]??(p.id==='basic'&&!o.eco?Math.max(0,10-o.opened):(p.id==='meadow'||p.id==='deep')&&!o.eco?10:0);
 clean.eco=E.sanitize(o.eco);clean.eco.chests=Math.min(Math.floor(clean.opened/10),clean.eco.chests);
 for(const [id,c] of Object.entries(o.cards)){if(!Object.hasOwn(byId,id)||!c||!int(c.n)||c.n<1||!Array.isArray(c.t)||!c.t.length||c.t.some(t=>!TIER.includes(t))||typeof c.f!=='boolean')throw Error('发现不支持的卡片记录');clean.cards[id]={n:c.n,t:[...new Set(c.t)],f:c.f};}
 clean.claimed=[...new Set(o.claimed.filter(id=>SETS.some(a=>a[0]===id)))];
 clean.last=o.last.filter(c=>c&&byId[c.id]&&clean.cards[c.id]?.t.includes(c.t)&&typeof c.isNew==='boolean').slice(0,3).map(({id,t,isNew})=>({id,t,isNew}));return clean;
}
function pickTier(r){return r<.01?'UR':r<.04?'SSR':r<.14?'SR':r<.4?'R':'N';}
function drawIn(state,pack,rng=Math.random,now=Date.now()){
 if(!Object.hasOwn(pools,pack))throw Error('没有此卡包');
 if(!stockFor(state,pack))return null;
 if(pack==='basic'&&state.bonus>0)state.bonus--;else state.stock[pack]--;
 const pool=poolFor(state,pack).slice();state.last=[];
 for(let i=0;i<packSize(pack);i++){
  const sp=pool.splice(Math.min(pool.length-1,Math.floor(rng()*pool.length)),1)[0];
  const t=E.tier(rng(),E.level(state.opened),pack),old=state.cards[sp.id];
  if(old){old.n++;if(!old.t.includes(t))old.t.push(t);state.notes++;}
  else state.cards[sp.id]={n:1,t:[t],f:false};
  state.last.push({id:sp.id,t,isNew:!old});
 }
 state.opened++;E.onDraw(state,pack,state.last,now);return state.last;
}
function sameFamilyOtherGenus(a,b){return a&&b&&a.id!==b.id&&a.path.slice(0,5).every((v,i)=>v===b.path[i])&&a.path[5]!==b.path[5];}
if(typeof module!=='undefined') module.exports={fresh,checked,pickTier,drawIn,sameFamilyOtherGenus,pools,E,packSize,stockFor};
if(typeof document!=='undefined') boot();
function boot(){
let data=fresh(),storageFailed=false;
try{const v=localStorage.getItem(KEY);if(v)data=checked(JSON.parse(v));}catch{storageFailed=true;}
let page='home',pack=data.eco.selected,current=0,mode='grid',filter='owned',query='',kingdom='',tier='',openLock=false,phase='',fancy=false,blockClickUntil=0,detailId=0,collectionY=0,detailBack='collection';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const status=$('status'),app=$('app'),dialog=$('modal');
const msg=s=>{status.textContent=s;};
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));storageFailed=false;}catch{storageFailed=true;msg('无法写入浏览器存档，请导出备份。');}}
const owned=s=>!!data.cards[s.id], count=()=>Object.keys(data.cards).length, best=s=>[...data.cards[s.id].t].sort((a,b)=>TIER.indexOf(b)-TIER.indexOf(a))[0];
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
const badge=t=>'<span class="badge '+t+'">'+t+'</span>';
const btn=(label,act,cls='light-button',extras='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+extras+'>'+label+'</button>';
function packArt(p){
 const gs=Array.from({length:115},(_,i)=>'<circle cx="'+((i*161+31)%229)+'" cy="'+((i*i*47+101*i+23)%329)+'" r="'+(i%14===0?1.6:.43+(i%5)*.1)+'" opacity="'+(.12+i%7*.09)+'"/>').join('');
 const twinkle=Array.from({length:6},(_,i)=>'<path transform="translate('+((67+i*39)%213+9)+' '+((49+i*63)%310+11)+')" d="M0 -6 1.4 -1.4 6 0 1.4 1.4 0 6 -1.4 1.4 -6 0 -1.4 -1.4Z" opacity="'+(.4+(i%3)*.24)+'"/>').join('');
 const shape=p.id==='basic'?'M16 22h16l3 8 12 5 3 8-7 5-4 14-8 4-4-11-8-7 3-9-7-6z M47 17l15-4 14 9-3 11-13 4-6-7-8-2z M60 48l15 5 5 9-7 6-12-7z':p.id==='forest'?'M33 9 17 30h8L11 46h15L9 60h20v11h8V60h20L40 46h14L41 30h8z M64 24 53 42h7L49 55h12v11h6V55h12L68 42h7z':p.id==='water'?'M12 47q12-10 24 0t24 0t20 0v8q-10-7-20 1t-24 0t-24 0z M12 63q12-10 24 0t24 0t20 0v8q-10-7-20 1t-24 0t-24 0z M45 12q-22 23-12 29t15-6q4-8-3-23z':p.id==='meadow'?'M45 32c-20-23-38 12-10 13-15 20 16 31 19 8 23 3 29-28 3-24 2-19-22-21-12 3z M46 55h4v22h-4z':p.id==='deep'?'M17 31l11 10 9-5 6-9h9l6 8h10l13 9-13 9H38l-11-7-11 7z M52 28l5-8 9 1 4 6-5 3-5-5z':'M9 49q13-16 28-7l12-22 19 2 16 31v15H9z M11 70q14-8 28 0t28 0 18-1v8H11z';
 return '<svg aria-hidden="true" class="stars" viewBox="0 0 234 336" fill="#e6edf9">'+gs+twinkle+'</svg><span class="label-light">'+packSize(p.id)+' 张卡</span><svg class="orb" aria-hidden="true" viewBox="0 0 92 92"><defs><radialGradient id="planet" cx=".31" cy=".23" r=".78"><stop stop-color="#bee9e9"/><stop offset=".41" stop-color="'+p.colors[2]+'"/><stop offset="1" stop-color="#1c234c"/></radialGradient><clipPath id="disc"><circle cx="46" cy="46" r="36"/></clipPath></defs><circle cx="46" cy="46" r="42" fill="#b6e7f31a"/><circle cx="46" cy="46" r="36" fill="url(#planet)" stroke="#9bc6d38c"/><path clip-path="url(#disc)" fill="#d3e4a0" opacity=".83" d="'+shape+'"/><ellipse cx="46" cy="46" rx="39" ry="12" transform="rotate(-27 46 46)" fill="none" stroke="#c8d9e77a"/></svg><span class="packname">'+packName(data,p.id)+'</span><span class="odds">'+TIER.filter((_,i)=>E.rates(E.level(data.opened),p.id)[i]>0).map(badge).join('')+'</span>';
}
const silhouettes={
mammal:'M8 18h8v-3h19v2h7v-6h3V8h3v4h5v4h3v8h-8v3h-4v11h-5V26H23v12h-5V27h-6v-4H8v-3H3v-4h5z',bird:'M12 23h8l-10-9h8l16 8 5-5 2-8h8v4h7l4 3h-8v8h-6l-4 8H23v-3H12z',bug:'M28 21 13 9 6 12v11l11 6-7 5 2 6 16-6 6-5h4l6 5 16 6 2-6-7-5 11-6V12l-7-3-15 12-6 4-2-7-2 7z',plant:'M34 7h4v32h-4z M33 27 21 23l-8-11 11 2 9 7z M39 20l9-9 12-2-7 11-14 6z M32 33l-14-3-7-8 13 2 9 4z M40 33l11-9 10 1-6 8-15 4z',flower:'M20 34h31l-2 4H22z M34 34V23h4v11z M13 12l11 3 5 6L35 6l6 15 7-6 12-3-5 14-11 6H28l-11-6z',fungus:'M27 23h17v15H27z M8 22v-5h5v-6h9V7h26v4h10v6h5v5H8z',frog:'M15 28v-6h7v-8h7v4h14v-4h7v8h7v6h6v6H48l-4 4H26l-4-4H9v-6z',fish:'M12 23 6 15h-2v18h3l7-7h5l7 5h21l13-8-13-8H30l-6-4v6h-4z',shrimp:'M10 16h8l4-7h18l10 6v12l-7 8H28v-8h12v-8h-9v5h-9l-6-4h-6z M25 33h13v5H26z',shell:'M21 35v-3h-7V18h4v-6h7V8h18v4h7v6h5v14h-7v4H21z',turtle:'M15 23h7v-7h23v5h7v-5h10v8h-8l-5 6v7h-7v-6H25v6h-7v-8h-7V23z',octopus:'M22 26v-9l7-8h15l7 8v9h7v4h5v6h-8v-5h-8v7h-5v-6h-9v6h-6v-8h-7v4h-9v-5h7z',star:'M35 5h5l5 11 16 1 2 5-13 7 3 14h-6l-10-9-11 9h-6l3-14-13-7 2-5 16-1z',jelly:'M12 22v-6h5v-5h8V7h23v4h8v5h5v6H12z M20 23h4v13h-4zm9 0h4v16h-4zm10 0h4v16h-4zm10 0h4v13h-4z',crab:'M5 13h5v5h7v-5h5v9h5v-7h20v7h5v-9h5v5h7v-5h5v11h-8v5h-8v6h-6v-5H27v5h-6v-6h-8v-5H5z'};
const photoPath=s=>'photos/'+Math.floor((s.id-1)/15)+'/'+s.id+'.svg';
const photoFor=s=>typeof ATLAS_PHOTOS==='object'&&Object.hasOwn(ATLAS_PHOTOS,s.id)?ATLAS_PHOTOS[s.id]:null;
const LICENSE_LABELS={'cc0':'CC0','cc-by':'CC BY 4.0','cc-by-sa':'CC BY-SA 4.0','pd':'公有领域'};
function photoCredit(s){
 const p=photoFor(s);if(!p)return '<p class="photo-credit">像素示意图 · 暂无已核实授权实拍</p>';
 const lic=p.licenseUrl||({'cc0':'https://creativecommons.org/publicdomain/zero/1.0/','cc-by':'https://creativecommons.org/licenses/by/4.0/','cc-by-sa':'https://creativecommons.org/licenses/by-sa/4.0/'})[p.license];
 return '<p class="photo-credit">实拍 · <a href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">'+esc(p.author)+'</a> · <a href="'+esc(lic)+'" target="_blank" rel="noopener noreferrer">'+esc(p.licenseLabel||LICENSE_LABELS[p.license])+'</a><br><span>完整画幅 · 按原比例显示</span></p>';
}
function scene(s,lazy=false){
 const ph=photoFor(s);
 if(ph)return '<div class="scene scene-photo"><div class="photo-plate"><span class="scene-fallback" aria-hidden="true">◈</span><img src="'+photoPath(s)+'" alt="'+s.name+'实拍" '+(lazy?'loading="lazy"':'fetchpriority="high"')+' decoding="async"></div><div class="photo-strip"><span class="specnum">NO. '+String(s.id).padStart(3,'0')+'</span><span class="photo-mark">实拍</span>'+(!lazy?btn('<span aria-hidden="true">⌕</span> 高清大图','photo:'+s.id,'photo-zoom','aria-label="查看'+s.name+'高清大图"'):'')+'</div></div>';

 const kind=s.packs[0], forest=kind==='forest'||kind==='meadow', water=kind==='water';
 const pal=kind==='meadow'?['#9d9a80','#72835c','#7b8548','#a8a26e','#dac57c']:kind==='deep'?['#333d69','#253759','#23304d','#527a91','#789da9']:forest?['#727976','#4d6457','#697059','#869075','#b1a17d']:water?['#577688','#557b77','#446b68','#7e9a7f','#90ac9a']:['#6c7c92','#527c8d','#355d76','#74a2a8','#c2a780'];
 const seed=s.id*181;
 let p='<path fill="'+pal[0]+'" d="M0 0h160v84H0z"/><path fill="'+pal[1]+'" d="M0 34h32v-5h21v7h25v-5h22v5h29v-8h31v56H0z"/><path fill="'+pal[2]+'" d="M0 56h19v-6h21v5h33v-4h23v5h34v-6h30v34H0z"/>';
 for(let i=0;i<140;i++){const x=(seed+i*47+i*i*13)%160,y=(seed+i*31+i*i*7)%84;const z=(i+s.id)%9;p+='<rect x="'+x+'" y="'+y+'" width="'+(2+z%4)+'" height="'+(1+z%3)+'" fill="'+pal[i%5]+'" opacity=".45"/>';}
 for(let i=0;i<5;i++){const x=(seed+i*37)%154,y=21+(seed+i*23)%47;p+=forest?'<path fill="#3f5748" d="M'+x+' '+y+'h6v4h3v6h-3v7h-2v-7h-6v-5h2z"/>':'<path fill="'+pal[4]+'" opacity=".68" d="M'+x+' '+y+'h9v1h-9z"/>';}
 const colors=['#d0995e','#e3c279','#b88964','#d9d2b2','#b3a488','#ad8870','#8c7e63','#d9d8c1','#b16a4f','#a3a596','#90abb7','#645f60','#e1bd67','#e4ca82','#8aa460','#91a970','#769762','#9da26b','#d87353','#a86a4d','#8c9b55','#b3a757','#7e924f','#d0b179','#dc9a6a','#a79b7c','#fff0cd','#e7d0ed','#eda9ba','#eadb93','#d6a96a','#83b7ba','#d67f69','#b3a583','#b7c2a3','#b0a58f','#98884d','#aa8f70','#83885b','#b88a66','#8eaa76','#b5a077','#b9a372','#b58b80','#c38f80','#9997a5','#9fa6a5','#df9e8e','#ca845f','#e0c9dd','#dadfe2','#c4c5d2','#8cab68','#a9b86d','#7895a0','#7baaca','#b5af8f','#c0a17b','#91af69','#bac979'];
 const d=silhouettes[s.art]||silhouettes.plant,c=colors[(s.id-1)%colors.length];
 p+='<ellipse cx="82" cy="64" rx="37" ry="5" fill="#232b3d" opacity=".38"/><path transform="translate(47 24)" d="'+d+'" fill="'+c+'" stroke="#343342" stroke-width="1.6" stroke-linejoin="round"/>';
 if(s.art==='mammal'){p+='<rect x="95" y="41" width="2" height="2" fill="#271e24"/>';if(s.id===1||s.id===3)p+='<path d="M64 43h4v9h-3v-5h-1z M74 41h3v10h-3z M83 42h3v9h-3z" fill="#483645"/>';if(s.id===8)p+='<path d="M65 49h8v11h-6z M87 46h6v13h-6z M94 37h5v6h-5z" fill="#4a4a53"/>';}
 if(s.art==='fish')p+='<rect x="96" y="44" width="2" height="2" fill="#282134"/>';
 if(s.id===19)p+='<path d="M67 41h4v2h-4z M78 36h3v2h-3z M88 41h5v2h-5z M99 40h3v3h-3z" fill="#f6dcb6"/>';
 return '<div class="scene"><svg aria-hidden="true" viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">'+p+'</svg><span class="specnum">NO. '+String(s.id).padStart(3,'0')+'</span></div>';
}
const STAT_NAMES=['体型','机动','适应','感知','防御','活力'];
function scores(s){return STAT_NAMES.map((_,i)=>{const z=Math.imul(s.id+8437,(i+37)*196613);return 18+((z^(z>>>13))>>>0)%82;});}
const totalScore=s=>Math.round(scores(s).reduce((a,b)=>a+b,0)/scores(s).length);
function radar(s){
 const angles=[-90,-30,30,90,150,210],vs=scores(s),pt=(a,r)=>[100+Math.cos(a*Math.PI/180)*r,83+Math.sin(a*Math.PI/180)*r].map(Math.round).join(',');
 const ring=r=>angles.map(a=>pt(a,r)).join(' ');
 const fill=angles.map((a,i)=>pt(a,56*vs[i]/100)).join(' ');
 return '<div class="radar"><svg viewBox="0 0 200 166" aria-hidden="true"><g fill="none" stroke="#95876c73">'+[20,38,56].map(r=>'<polygon points="'+ring(r)+'"/>').join('')+'</g><polygon points="'+fill+'" fill="#93754c52" stroke="#8b6744" stroke-width="1.5"/>'+fill.split(' ').map(p=>{const [x,y]=p.split(',');return '<circle cx="'+x+'" cy="'+y+'" r="2.4" fill="#856340" stroke="#f8edce"/>';}).join('')+'</svg>'+STAT_NAMES.map((name,i)=>btn(name+' <b>'+vs[i]+'</b>','stat:'+s.id+'-'+i,'stat stat-'+i,'aria-label="'+name+' '+vs[i]+'，查看排名"')).join('')+'</div>';
}
function rankText(s,i){const read=x=>i===-1?totalScore(x):scores(x)[i], score=read(s),above=SPECIES.filter(o=>read(o)>score).length;return '<h2>'+(i===-1?'综合档案分':STAT_NAMES[i])+'</h2><p>'+s.name+' · '+score+' 分 · 本季第 '+(above+1)+' / '+SPECIES.length+'（同分并列）</p><p>这些是游戏生成的评分，不用于现实物种比较。</p>';}
const countPath=(s,i)=>{const same=SPECIES.filter(v=>v.path.slice(0,i+1).every((p,j)=>p===s.path[j]));return same.filter(owned).length+'/'+same.length;};
function card(s,t,isNew=false){
 return '<article class="card '+t+'">'+scene(s)+'<div class="card-info"><div class="namebar">'+badge(t)+'<h2>'+s.name+'</h2>'+btn(String(totalScore(s)),'stat:'+s.id+'--1','overall','aria-label="综合档案分 '+totalScore(s)+'，查看排名"')+'</div><p class="scientific"><i>'+s.sci+'</i></p><hr class="rule">'+radar(s)+'<details class="card-class"><summary>物种分类</summary><dl class="tree">'+s.path.map((label,i)=>'<dt>'+RANK[i]+'</dt><dd style="--i:'+i+'">'+label+'<b>'+countPath(s,i)+'</b></dd>').join('')+'</dl></details><hr class="rule"><p class="fact">'+s.fact+'</p><p class="meta">'+(isNew?'✦ 新发现 · ':'')+'本季图鉴 · '+(t==='N'?'基础卡面':t+' 特别卡面')+'</p><div class="card-tags" aria-label="观察卡包">'+s.packs.map(id=>'<span>'+PACKS.find(p=>p.id===id).name+'</span>').join('')+'</div>'+photoCredit(s)+'</div></article>';
}
function nav(){
 const dock=$('dock');dock.className='dock';dock.hidden=page==='draw'||page==='detail';
 if(dock.hidden){dock.innerHTML='';return;}
 const items=[['home','⌂','开包'],['collection','▤','图鉴'],['tasks','♜','奖杯'],...(E.unlock(data)?[['market','▣','市场']]:[])];
 dock.innerHTML='<div class="main-nav">'+items.map(([id,icon,label])=>btn('<b aria-hidden="true">'+icon+'</b><span>'+label+'</span>'+(id==='market'?'<sup class="market-dot" id="market-dot">'+marketReady()+'</sup>':''),'go:'+id,'dockbtn',page===id?'aria-current="page"':'')).join('')+'</div><div class="sub-nav">'+btn('<span aria-hidden="true">ⓘ</span> 存档','go:settings','tiny')+'<span>开包 <strong>'+data.opened+'</strong> 次</span><span>笔记 <strong>'+data.notes+'</strong></span></div>';
}
function home(){
 const p=deck(pack), has=stockFor(data,pack)>0, chests=E.chestCount(data);
 const sw=DECKS.filter(x=>x.id==='basic'||stockFor(data,x.id)>0||x.id===pack).map(x=>btn(packName(data,x.id)+' ×'+stockFor(data,x.id),'pack:'+x.id,'pack-choice','aria-pressed="'+(pack===x.id)+'"')).join('');
 const lvl=E.level(data.opened),progress=data.opened%10;
 const lv='<div class="level-row"><strong>Lv '+lvl+'</strong>'+btn('ⓘ','odds','level-info','aria-label="开包概率"')+'<div class="level-segments" role="meter" aria-label="本级开包进度" aria-valuemin="0" aria-valuemax="10" aria-valuenow="'+progress+'">'+Array.from({length:10},(_,i)=>'<span class="'+(i<progress?'lit':'')+'"></span>').join('')+'</div>'+btn('▣'+(chests?'<sup>'+chests+'</sup>':''),'chest','level-chest','aria-label="升级宝箱'+(chests?'，'+chests+' 个可领':'')+'"')+'</div>';
 const tools='<div class="pack-tools"><details class="pack-menu" id="pack-menu"><summary>我的卡包</summary><div class="switches pack-switches" aria-label="选择卡包">'+sw+'</div></details>'+btn('查看卡池','pool','tiny')+(data.last.length?btn('上一次开包','recent','tiny'):'')+'</div>';
 const empty=has?'':'<p class="pack-empty">这类卡包已用完。'+(E.unlock(data)?btn('去市场领补给','go:market','tiny'):'')+(chests?btn('领升级宝箱','chest','tiny'):'')+'</p>';
 return '<section class="home"><header class="heading"><h1><span>万物</span>图鉴</h1><p>拆开自然的封签，点亮生命树</p>'+lv+'</header><div class="stage"><div class="pouch-area" id="pouch-stage"><span class="seal" aria-hidden="true">◉</span>'+btn('<span class="pack-print">'+packArt(p)+'</span><span class="tear-track" aria-hidden="true"><span></span></span><span class="tear-cap" aria-hidden="true"></span>','open','pouch','id="pouch" aria-label="打开'+packName(data,pack)+'" style="--pack-a:'+p.colors[0]+';--pack-b:'+p.colors[1]+'" '+(!has?'disabled':''))+'<div class="pop-card" aria-hidden="true"><span>✦</span></div><span class="counter">×'+stockFor(data,pack)+'</span></div><p id="pull-hint" class="sr">轻点开包，或向右滑动封签。</p>'+tools+empty+'<p class="sr">开包 '+data.opened+' 次 · 发现 '+count()+' / '+SPECIES.length+' 种</p></div></section>';
}
const favIcon=s=>data.cards[s.id]?btn(data.cards[s.id].f?'♥':'♡','fav:'+s.id,'fav-pill','aria-label="'+(data.cards[s.id].f?'取消收藏':'收藏')+'" aria-pressed="'+data.cards[s.id].f+'"'):'';
function displayDraw(){
 const hit=data.last[current];if(!hit)return home();
 const s=byId[hit.id], last=current===data.last.length-1;
 return '<section class="draw '+(fancy?'from-pack ':'')+'reveal-'+hit.t+'" aria-label="本次开包"><div class="draw-head">'+btn('‹ 图鉴','go:collection','back-pill','aria-label="图鉴"')+favIcon(s)+'</div><div class="draw-card" id="draw-card">'+card(s,hit.t,hit.isNew)+'</div>'+btn('<i aria-hidden="true">✦</i>'+(last?'下一包':'下一张')+'<b aria-hidden="true">➜</b>','next','next')+(data.last.length>1?'<div class="page-pips"><span class="meta">本包 '+(current+1)+' / '+data.last.length+'</span><div class="dots" aria-label="本包卡片">'+data.last.map((v,i)=>btn(String(i+1),'slot:'+i,'','aria-label="第 '+(i+1)+' 张卡" aria-current="'+(current===i)+'"')).join('')+'</div>'+btn('回到开包','go:home','tiny')+'</div>':'')+'</section>';
}
function tile(s){
 const c=data.cards[s.id], label=c?best(s):'';
 return '<article class="mini '+(c?'':'lock')+'">'+btn((c?scene(s,true)+'<span class="mini-rarity">'+badge(label)+'</span>':'<span class="unknown">?</span>')+'<span class="mini-body"><strong>'+s.name+'</strong><small>'+(c?s.path[4]+' · '+s.path[5]:'未收录 · '+PACKS.find(p=>p.id===s.packs[0]).name.replace('观察包',''))+'</small></span>','show:'+s.id,'tile','aria-label="'+s.name+'"')+(c?favIcon(s):'')+'</article>';
}
function fullDetail(){
 const s=byId[detailId];
 if(!s)return collection();
 return '<section class="draw full-detail" aria-label="物种详情"><div class="draw-head">'+btn('‹ 图鉴','back','back-pill','aria-label="返回图鉴"')+favIcon(s)+'</div><div class="draw-card">'+card(s,data.cards[s.id]?best(s):'N')+'</div>'+btn('▧ 分享这张卡','share:'+s.id,'share-pill')+'</section>';
}

function listed(){
 return SPECIES.filter(s=>(filter==='all'||(filter==='owned'&&owned(s))||(filter==='favorite'&&data.cards[s.id]?.f)||(filter==='missing'&&!owned(s)))&&(!kingdom||s.path[0]===kingdom)&&(!tier||data.cards[s.id]?.t.includes(tier))&&(!query||[s.name,s.sci,...s.path].some(v=>v.toLowerCase().includes(query.toLowerCase()))));
}
function treeView(list,depth=0){
 if(depth===6)return '<div class="grid">'+list.map(tile).join('')+'</div>';
 const groups=Map.groupBy?Map.groupBy(list,s=>s.path[depth]):list.reduce((m,s)=>(m.set(s.path[depth],[...(m.get(s.path[depth])||[]),s]),m),new Map());
 return [...groups].map(([key,sp])=>'<details class="accord" '+(depth===0?'open':'')+'><summary>'+RANK[depth]+' · '+key+'<span>'+sp.filter(owned).length+'/'+sp.length+'</span></summary>'+treeView(sp,depth+1)+'</details>').join('');
}
function collectionList(){const list=listed();return !list.length?'<p class="empty">这里还没有符合条件的物种。</p>':mode==='tree'?treeView(list):'<div class="grid">'+list.map(tile).join('')+'</div>';}
function collection(){
 return '<section class="panel collection-panel"><h1>图鉴</h1><p class="meta">'+count()+' 张物种卡 · '+Object.values(data.cards).filter(c=>c.f).length+' 张收藏</p><div class="filter binder-tabs">'+[['owned','全部'],['favorite','已收藏'],['all','物种目录']].map(([key,v])=>btn(v,'filter:'+key,'chip','aria-pressed="'+(key===filter)+'"')).join('')+'</div><div class="filter rarity-row" aria-label="卡面稀有度">'+TIER.map(t=>btn(badge(t),'tier:'+t,'tier-pill','aria-pressed="'+(t===tier)+'" aria-label="'+t+'"')).join('')+'</div><details class="binder-options"'+(query||kingdom||mode==='tree'?' open':'')+'><summary>搜索、筛选与生命树</summary><div class="filter"><input id="search" type="search" placeholder="搜索物种、学名或分类" aria-label="搜索图鉴" value="'+esc(query)+'"><select id="kingdom" class="task-select" aria-label="界"><option value="">全部三界</option>'+K.map(k=>'<option '+(k===kingdom?'selected ':'')+'value="'+k+'">'+k+'</option>').join('')+'</select></div><div class="filter">'+btn('卡片','mode:grid','chip','aria-pressed="'+(mode==='grid')+'"')+btn('生命树','mode:tree','chip','aria-pressed="'+(mode==='tree')+'"')+'</div></details><div id="list">'+collectionList()+'</div></section>';
}
function marketReady(now=Date.now()){return E.unlock(data)?E.options(data,now).filter(o=>!o.claimed&&!o.locked).length:0;}
function clockText(){
 const sec=Math.ceil((E.PERIOD-Date.now()%E.PERIOD)/1000);
 return '00:'+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
}
function market(){
 if(!E.unlock(data))return '<section class="panel"><h1>市场</h1><p class="meta">开满 10 包后解锁市场</p></section>';
 return '<section class="panel market-panel"><h1>市场</h1><p class="meta">所有卡包免费领取，不涉及真实交易。</p>'+E.options(data).map((o,i)=>{
  const name=o.id==='rare'?deck(o.habitat).name.replace('观察包','')+'稀有包':deck(o.id).name;
  const label=o.claimed?'已领取':o.locked||i<2?'免费':'领取';
  return (i===2?'<p class="market-clock" id="market-clock">货架刷新 '+clockText()+'</p>':'')+'<article class="market-row"><span class="market-pack '+o.id+'" aria-hidden="true">'+deck(o.id).icon+'</span><div><h2>'+name+(o.n>1?' ×'+o.n:'')+'</h2><p>'+(o.locked?'Lv.10 免费解锁':packSize(o.id)+' 张 / 包'+(o.id==='rare'?' · 保底 R':o.id==='gold'?' · 保底 SR':''))+'</p></div>'+btn(label,'marketclaim:'+o.id,'market-claim','aria-label="'+label+' '+name+'" '+(o.claimed||o.locked?'disabled':''))+'</article>';
 }).join('')+'</section>';
}
function trophyList(){
 const vals=Object.values(data.cards), ownedAll=SPECIES.filter(owned), n=count(), byR=t=>vals.filter(c=>c.t.includes(t)).length;
 const fixed=[['常来看看','连续 2 天开包',E.streak(data.eco.days),2],['尝鲜家','开过 3 种卡包',data.eco.openedTypes.length,3],['寒潮','连续 8 包只出 N',data.eco.nBest,8],['满贯','集齐 5 种稀有度',TIER.filter(t=>byR(t)>0).length,5],['跨界观察者','收录来自三界的物种',new Set(ownedAll.map(s=>s.path[0])).size,3],['图鉴旅人','收录来自五类栖地的物种',new Set(ownedAll.map(s=>s.packs[0])).size,5],['等级','达到 Lv.10',E.level(data.opened),10],['开包手','打开 50 包',data.opened,50],['收藏家','收录 50 种物种',n,50],['R','持有 10 种 R 卡',byR('R'),10],...['SR','SSR','UR'].map(t=>[t,'持有一张 '+t,byR(t),1])];
 return fixed.concat(SETS.map(([,name,ids])=>[name,'收录此套组的所有物种',ids.filter(id=>data.cards[id]).length,ids.length]));
}
function tasks(){
 const options='<option value="">选择物种</option>'+SPECIES.filter(owned).map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
 const entries=trophyList(), done=entries.filter(e=>e[2]>=e[3]).length;
 return '<section class="panel trophies"><h1>奖杯 <small>'+done+' / '+entries.length+'</small></h1><p class="meta">开包、收集和连抽都可以解锁。</p><div class="trophy-grid">'+entries.map(([name,desc,n,total])=>'<article class="trophy '+(n>=total?'won':'')+'"><span class="trophy-medal" aria-hidden="true">'+(n>=total?'♜':'◇')+'</span><strong>'+name+'</strong><span>'+desc+'</span><b>'+Math.min(n,total)+'/'+total+'</b></article>').join('')+'</div><details class="binder-options"><summary>套组奖励和亲缘挑战</summary>'+SETS.map(([id,name,ids])=>{const n=ids.filter(i=>data.cards[i]).length;const got=data.claimed.includes(id);return '<article class="award"><h2>♜ '+name+' · '+n+'/'+ids.length+'</h2><p>'+ids.map(id=>(data.cards[id]?'✓ ':'○ ')+byId[id].name).join('　')+'</p><progress value="'+n+'" max="'+ids.length+'" aria-label="'+name+'进度"></progress><div class="row">'+btn(got?'已领取':'领取额外卡包','claim:'+id,'light-button',n<ids.length||got?'disabled':'')+'</div></article>';}).join('')+'<article class="award"><h2>亲缘挑战</h2><p>找出两张同科、不同属的已收录物种。</p>'+(data.task?'<p>✓ 已完成 · 奖励已领取</p>':'<div class="row"><select class="task-select" id="relation1" aria-label="第一张">'+options+'</select><select class="task-select" id="relation2" aria-label="第二张">'+options+'</select>'+btn('检验组合','relation')+'</div><p id="taskfeedback" role="status"></p>')+'</article></details></section>';
}
function settings(){
 return '<section class="panel"><h1>存档</h1><p class="meta">当前浏览器保存 · 不登录、不上传游戏进度</p><article class="award"><h2>观察记录</h2><p>开包 '+data.opened+' 次 · 发现 '+count()+' 种 · 观察笔记 '+data.notes+' · 额外卡包 '+data.bonus+'</p><p>清除浏览器数据或换设备前，先导出备份；导入会替换当前进度。</p><div class="row">'+btn('导出备份','export')+btn('导入备份','import')+'<input id="import" type="file" accept=".json,application/json" hidden></div></article><article class="award"><h2>关于万物图鉴</h2><p>本游戏使用原创代码和获授权的物种摄影。每张照片都标注摄影者、原始出处和许可；暂缺合规照片的卡使用像素示意图。卡片按界、门、纲、目、科、属、种归类；卡包名表示观察场景，不保证其中每个物种都专属于该环境。</p><p>分类参考 <a href="https://www.gbif.org/" target="_blank" rel="noopener">GBIF</a>，不作为鉴定、食用或饲养指南。</p></article></section>';
}
function render(){
 app.innerHTML=(storageFailed?'<p class="note" role="alert">浏览器存档暂不可用，请在「存档」页导出备份。</p>':'')+({home,draw:displayDraw,detail:fullDetail,collection,tasks,settings,market}[page]||home)();
 nav();
}
function switchPage(to){page=to;render();window.scrollTo(0,0);}
function homeAgain(){fancy=false;switchPage('home');$('pouch')?.focus({preventScroll:true});}
function slot(n){if(n<0||n>=data.last.length)return;current=n;fancy=false;render();msg('第 '+(current+1)+' 张：'+byId[data.last[current].id].name);}
function nextCard(){if(current<data.last.length-1){slot(current+1);app.querySelector('.next')?.focus({preventScroll:true});}else homeAgain();}
function showModal(html,kind=''){dialog.dataset.kind=kind;dialog.classList.remove('photo-dialog');dialog.removeAttribute('aria-labelledby');dialog.innerHTML='<form method="dialog"><button class="light-button close" aria-label="关闭">关闭</button></form>'+html;if(!dialog.open)dialog.showModal();}
function details(id){const s=byId[id];if(!s)return;const c=data.cards[id];showModal(c?card(s,best(s)):'<h2>'+s.name+'</h2><p><i>'+s.sci+'</i></p><p>出现于：'+s.packs.map(k=>PACKS.find(p=>p.id===k).name).join('、')+'</p><p>可用 '+cost+' 枚观察笔记补录此物种。</p>'+btn('用笔记补录','redeem:'+id,'light-button',data.notes<cost?'disabled':''),'detail:'+id);}
const cutRange=w=>Math.min(170,Math.max(92,w*.72));
let cutProgress=0, particleAt=-1000;
function spark(stage,progress,burst=false){
 if(!stage||reduced.matches)return;
 const n=burst?13:3;
 const wrap=document.createElement('span');wrap.className='tear-sparks';wrap.setAttribute('aria-hidden','true');
 const pouch=$('pouch');wrap.style.left=(pouch.offsetLeft+pouch.offsetWidth*Math.min(.99,progress))+'px';
 wrap.style.top=(pouch.offsetTop+pouch.offsetHeight*.13)+'px';
 for(let i=0;i<n;i++){const p=document.createElement('i'),a=Math.random()*Math.PI*2,rad=burst?19+Math.random()*53:7+Math.random()*19;p.style.setProperty('--sx',Math.cos(a)*rad+'px');p.style.setProperty('--sy',Math.sin(a)*rad+'px');p.style.setProperty('--sp',(.75+Math.random()*1.5)+'px');wrap.append(p);}
 stage.append(wrap);setTimeout(()=>wrap.remove(),560);
}
function showCut(stage,v,now=performance.now()){
 cutProgress=Math.max(0,Math.min(1,v));
 const w=$('pouch')?.getBoundingClientRect().width||234;
 stage?.style.setProperty('--pull',cutProgress*cutRange(w)+'px');
 stage?.style.setProperty('--progress',cutProgress);
 if(cutProgress>0&&now-particleAt>=28){particleAt=now;spark(stage,cutProgress);}
}
function openPack(from=cutProgress){
 if(openLock||page!=='home'||dialog.open||!stockFor(data,pack))return;
 const chosen=pack,stage=$('pouch-stage'),pouch=$('pouch');
 openLock=true;phase='opening';
 stage?.classList.remove('dragging','snapping');stage?.classList.add('tearing');
 pouch?.setAttribute('aria-disabled','true');
 const hint=$('pull-hint');if(hint)hint.textContent='正在撕开封签';
 msg('正在打开'+packName(data,chosen));
 const duration=(reduced.matches?240:760)*(1-from),epoch=performance.now();
 function pop(){
  showCut(stage,1);stage?.classList.remove('tearing');stage?.classList.add('opening');spark(stage,.94,true);
  if(!reduced.matches&&navigator.vibrate)try{navigator.vibrate(16);}catch{}
  setTimeout(()=>{
   drawIn(data,chosen);save();current=0;fancy=true;openLock=false;phase='';cutProgress=0;
   switchPage('draw');app.querySelector('.next')?.focus({preventScroll:true});
   msg('打开卡包，获得 '+data.last.length+' 张卡。第一张：'+byId[data.last[0].id].name);
  },reduced.matches?45:470);
 }
 function frame(now){
  const t=duration===0?1:Math.min(1,(now-epoch)/duration);
  const eased=t<.5?2*t*t:1-2*(1-t)**2;
  showCut(stage,from+(1-from)*eased,now);
  if(t>=1)pop();else requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
let photoSequence=0;
function photoViewer(s){
 const p=photoFor(s);if(!p)return;
 const hd=typeof ATLAS_HD==='object'&&Object.hasOwn(ATLAS_HD,s.id)?ATLAS_HD[s.id]:null, ticket=++photoSequence;
 showModal('<h2 id="photo-dialog-title">'+s.name+' · 实拍</h2><div class="photo-view-scroll" id="photo-scroll" tabindex="0" aria-label="整张照片"><img id="photo-large" src="'+photoPath(s)+'" alt="'+s.name+'实拍全图" referrerpolicy="no-referrer"></div><div class="photo-view-controls">'+btn('适合屏幕','photo-fit','tiny','aria-pressed="true"')+btn('原尺寸','photo-actual','tiny','aria-pressed="false"')+'<a class="tiny" href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">摄影原页</a><span id="photo-quality" role="status">'+(hd?'正在加载高清图…':'正在显示完整预览')+'</span></div>'+photoCredit(s),'photo');
 dialog.classList.add('photo-dialog');dialog.setAttribute('aria-labelledby','photo-dialog-title');
 const status=$('photo-quality'),shown=$('photo-large'), valid=()=>dialog.open&&dialog.dataset.kind==='photo'&&ticket===photoSequence;
 const dims=im=>im.naturalWidth+' × '+im.naturalHeight;
 function loaded(){if(valid()&&!hd&&shown.naturalWidth)status.textContent='完整预览 · '+dims(shown);}
 if(shown.complete)loaded();else shown.addEventListener('load',loaded,{once:true});
 function tryLarge(list){
  const url=list.shift();if(!url){if(valid())status.textContent='高清暂不可用 · 当前为完整预览';return;}
  const im=new Image();im.referrerPolicy='no-referrer';
  let pending=true;
  const next=()=>{if(!pending)return;pending=false;clearTimeout(timer);if(valid())tryLarge(list);};
  const timer=setTimeout(next,4500);
  im.onload=()=>{if(!pending)return;pending=false;clearTimeout(timer);if(valid()){
    if(im.naturalWidth<540&&im.naturalHeight<540){tryLarge(list);return;}
    shown.src=url;status.textContent='高清 · '+dims(im);
  }};
  im.onerror=next;im.src=url;
 }
 if(hd)tryLarge([hd.local,hd.url].filter(Boolean));
}
function photoZoom(actual){
 const scroll=$('photo-scroll');if(!scroll)return;
 scroll.classList.toggle('actual-size',actual);
 const set=(name,v)=>dialog.querySelector('[data-act="'+name+'"]')?.setAttribute('aria-pressed',String(v));set('photo-fit',!actual);set('photo-actual',actual);
 if(!actual){scroll.scrollTop=0;scroll.scrollLeft=0;}
}
dialog.addEventListener('click',e=>{if(dialog.dataset.kind==='photo'&&e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
async function shareCard(s){
 const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('species',String(s.id));
 const title='万物图鉴 · '+s.name;
 if(navigator.share){try{await navigator.share({title,url:url.href});return;}catch(e){if(e.name==='AbortError')return;}}
 try{await navigator.clipboard.writeText(url.href);msg('已复制分享链接');showModal('<h2>分享链接已复制</h2><p>'+s.name+' · '+s.sci+'</p><p>好友点开链接即可查看这张卡。</p>');}
 catch{showModal('<h2>分享这张卡</h2><label>复制链接 <input class="share-input" readonly value="'+esc(url.href)+'"></label>');dialog.querySelector('input')?.select();}
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-act]');if(!el||el.disabled)return;
 const [a,v]=el.dataset.act.split(':');
 if(openLock)return;
 if(a==='open'&&performance.now()<blockClickUntil)return;
 if(a==='go')switchPage(v);
 if(a==='pack'&&deck(v)){pack=v;data.eco.selected=v;save();render();}
 if(a==='chest'){if(E.chest(data)){pack='basic';save();render();if(!reduced.matches)app.querySelector('.counter')?.animate([{transform:'scale(1)'},{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:500});msg('获得 1 个基础观察包');}else showModal('<h2>升级宝箱</h2><p>每开 10 包升一级，可领 1 个基础观察包。</p>');}
 if(a==='marketclaim'&&E.claim(data,v)){pack=v;save();render();msg('已领取 '+packName(data,v));}
 if(a==='open')openPack();
 if(a==='recent'&&data.last.length){current=0;fancy=false;switchPage('draw');}
 if(a==='slot'){slot(Number(v));app.querySelector('[aria-current=true]')?.focus({preventScroll:true});}
 if(a==='next')nextCard();
 if(a==='mode'){mode=v;render();}
 if(a==='filter'){filter=v;render();}
 if(a==='tier'){tier=tier===v?'':v;render();}
 if(a==='show'){const id=Number(v);if(byId[id]&&data.cards[id]&&page==='collection'&&!dialog.open){detailId=id;detailBack='collection';collectionY=window.scrollY;switchPage('detail');app.querySelector('.back-pill')?.focus({preventScroll:true});}else details(id);}
 if(a==='back'){const restore=detailBack==='collection'&&collectionY;switchPage(detailBack);if(restore)window.scrollTo(0,restore);}
 if(a==='photo'&&byId[Number(v)])photoViewer(byId[Number(v)]);
 if(a==='photo-fit'||a==='photo-actual')photoZoom(a==='photo-actual');
 if(a==='share'){const s=byId[Number(v)];if(s)shareCard(s);}
 if(a==='fav'&&data.cards[v]){const oldY=window.scrollY;data.cards[v].f=!data.cards[v].f;save();render();if(dialog.open)details(Number(v));else window.scrollTo(0,oldY);msg(data.cards[v].f?'已收藏':'已取消收藏');}
 if(a==='stat'){const hit=String(v).match(/^(\d+)-(-?\d+)$/);if(hit&&byId[hit[1]]&&Number(hit[2])>=-1&&Number(hit[2])<STAT_NAMES.length)showModal(rankText(byId[hit[1]],Number(hit[2])));}
 if(a==='pool'){const p=deck(pack),list=poolFor(data,pack);showModal('<h2>'+packName(data,pack)+'</h2><p>'+p.desc+' · '+list.length+' 种</p><div class="grid">'+list.map(tile).join('')+'</div>','pool');}
 if(a==='odds'){const lv=E.level(data.opened),rates=E.rates(lv,pack);showModal('<h2>开包概率</h2><p>Lv '+lv+' · '+packName(data,pack)+' · 每包 '+packSize(pack)+' 张</p><p>基础掉率随等级提升，卡面稀有度不代表现实物种濒危程度。</p><div class="odds-list">'+TIER.map((t,i)=>'<div>'+badge(t)+'<strong>'+(rates[i]*100).toFixed(4)+'%</strong></div>').join('')+'</div>');}
 if(a==='redeem'&&byId[v]&&!data.cards[v]&&data.notes>=cost){data.notes-=cost;data.cards[v]={n:1,t:['N'],f:false};save();render();details(Number(v));msg('已补录 '+byId[v].name);}
 if(a==='claim'){const set=SETS.find(x=>x[0]===v);if(set&&set[2].every(id=>data.cards[id])&&!data.claimed.includes(v)){data.claimed.push(v);data.bonus++;save();render();msg('已领取额外卡包');}}
 if(a==='relation'){const s=byId[$('relation1').value],t=byId[$('relation2').value];if(!data.task&&s&&t&&owned(s)&&owned(t)&&sameFamilyOtherGenus(s,t)){data.task=true;data.bonus++;save();render();msg('亲缘挑战完成');}else $('taskfeedback').textContent='还差一点：试试同一个科、两个不同属的卡。';}
 if(a==='export'){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='万物图鉴-存档.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);msg('已导出备份');}
 if(a==='import')$('import').click();
});
document.addEventListener('error',ev=>{if(ev.target.matches?.('.scene-photo img'))ev.target.hidden=true;},true);
document.addEventListener('input',ev=>{if(ev.target.id==='search'){query=ev.target.value.trim();$('list').innerHTML=collectionList();}});
document.addEventListener('change',async ev=>{if(ev.target.id==='kingdom'){kingdom=ev.target.value;$('list').innerHTML=collectionList();}
 if(ev.target.id==='import'&&ev.target.files[0]){try{const file=ev.target.files[0];if(file.size>1e6)throw Error('备份文件太大');const next=checked(JSON.parse(await file.text()));data=next;pack=data.eco.selected;save();render();showModal('<h2>存档已导入</h2><p>当前图鉴已恢复至 '+count()+' 个物种。'+(storageFailed?' 此浏览器无法写入存档，请保留原备份。':'')+'</p>');}catch(e){showModal('<h2>无法导入</h2><p>请检查这是否是本游戏导出的 JSON 备份。原存档未改动。</p>');}ev.target.value='';}
});
let start=null,swipe=null;
app.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||openLock)return;
 const pouch=e.target.closest('#pouch');
 if(pouch&&!pouch.disabled){start={x:e.clientX,y:e.clientY,id:e.pointerId};pouch.setPointerCapture?.(e.pointerId);}
 else if(page==='draw'&&e.target.closest('#draw-card')&&!e.target.closest('button'))swipe={x:e.clientX,y:e.clientY,id:e.pointerId};
});
app.addEventListener('pointermove',e=>{
 if(!start||e.pointerId!==start.id||phase==='opening')return;
 const dx=e.clientX-start.x, dy=e.clientY-start.y;
 if(!start.active&&(dx < -7 || Math.abs(dy)>Math.abs(dx)+8)){start.cancel=true;return;}
 if(start.cancel||(!start.active&&dx<7))return;
 start.active=true;phase='drag';
 const stage=$('pouch-stage'),w=$('pouch')?.getBoundingClientRect().width||234;
 const travel=cutRange(w);
 stage?.classList.remove('snapping');stage?.classList.add('dragging');showCut(stage,dx/travel);
 if(dx>=travel-3){blockClickUntil=performance.now()+500;start=null;openPack(cutProgress);}
});

function endDrag(e,cancel=false){
 if(start&&e.pointerId===start.id){
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  const threshold=cutRange($('pouch')?.getBoundingClientRect().width||234)-3;
  const completed=!cancel&&!start.cancel&&dx>=threshold&&dx>Math.abs(dy);
  if(start.active||completed||start.cancel)blockClickUntil=performance.now()+330;
  if(completed)openPack(cutProgress);
  else {const stage=$('pouch-stage');stage?.classList.add('snapping');stage?.classList.remove('dragging');cutProgress=0;stage?.style.setProperty('--pull','0px');stage?.style.setProperty('--progress','0');phase='';}
  start=null;
 }
 if(swipe&&e.pointerId===swipe.id){const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;if(!cancel&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35){const direction=dx<0?1:-1;slot(current+direction);}swipe=null;}
}
app.addEventListener('pointerup',e=>endDrag(e));
app.addEventListener('pointercancel',e=>endDrag(e,true));
app.addEventListener('lostpointercapture',e=>{if(start&&e.pointerId===start.id)endDrag(e,true);});
document.addEventListener('keydown',e=>{if(page==='detail'&&e.key==='Escape'&&!dialog.open){switchPage(detailBack);window.scrollTo(0,collectionY);return;}if(page!=='draw'||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();slot(current+(e.key==='ArrowRight'?1:-1));}});

let prevShelf=Math.floor(Date.now()/E.PERIOD);
setInterval(()=>{const w=Math.floor(Date.now()/E.PERIOD);if(w!==prevShelf){prevShelf=w;if(page==='market'){const y=window.scrollY;render();window.scrollTo(0,y);}}const c=$('market-clock');if(c)c.textContent='货架刷新 '+clockText();const d=$('market-dot');if(d)d.textContent=marketReady();},1000);
const shared = Number(new URL(location.href).searchParams.get('species'));
if(byId[shared]){detailId=shared;detailBack='home';page='detail';}
render();
}
