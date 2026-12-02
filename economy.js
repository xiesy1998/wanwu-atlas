'use strict';
const ATLAS_ECON=(()=>{
 const PERIOD=600000, ids=['N','R','SR','SSR','UR'], atlasPack=['forest','water','coast','meadow','deep'];
 const level=n=>1+Math.floor(n/10);
 const windowAt=(now=Date.now())=>Math.floor(now/PERIOD);
 const rates=(lv,key='basic')=>{
   const step=Math.min(30,Math.max(0,lv-1));
   let weights=[100,25*Math.pow(1.031,step),Math.pow(1.108,step),.05*Math.pow(1.14,step),.0025*Math.pow(1.16,step)];
   if(key==='gold') weights=[0,0,56,42,2];
   if(key==='rare') weights[0]=0;
   const total=weights.reduce((x,y)=>x+y,0);
   return weights.map(n=>n/total);
 };
 const tier=(roll,lv,pack)=>{let sum=0;const r=rates(lv,pack);for(let i=0;i<r.length;i++){sum+=r[i];if(roll<sum)return ids[i];}return ids.at(-1);};
 const unlock=s=>s.opened>=10;
 const chestCount=s=>Math.max(0,Math.floor(s.opened/10)-s.eco.chests);
 const number=(n,d=0)=>Number.isSafeInteger(n)&&n>=0&&n<=1000000?n:d;
 const profile=()=>({chests:0,shelf:-1,claimed:[],gold:false,openedTypes:[],days:[],nRun:0,nBest:0,totalDraws:0,selected:'basic',rareHabitat:'forest'});
 const sanitize=eco=>{
   const d=profile();
   if(!eco||typeof eco!=='object')return d;
   d.chests=number(eco.chests);d.shelf=Number.isSafeInteger(eco.shelf)?eco.shelf:-1;
   d.claimed=Array.isArray(eco.claimed)?[...new Set(eco.claimed.filter(x=>['basic','rare',...atlasPack].includes(x)))]:[];
   d.gold=eco.gold===true;d.openedTypes=Array.isArray(eco.openedTypes)?[...new Set(eco.openedTypes.filter(x=>['basic','gold','rare',...atlasPack].includes(x)))]:[];
   d.days=Array.isArray(eco.days)?[...new Set(eco.days.filter(x=>Number.isInteger(x)&&x>=0&&x<1000000))].sort((a,b)=>a-b).slice(-90):[];
   d.nRun=number(eco.nRun);d.nBest=number(eco.nBest);d.totalDraws=number(eco.totalDraws);
   d.selected=['basic','gold','rare',...atlasPack].includes(eco.selected)?eco.selected:'basic';
   d.rareHabitat=atlasPack.includes(eco.rareHabitat)?eco.rareHabitat:'forest';return d;
 };
 function options(s,now=Date.now()){
   const windowId=windowAt(now);
   const c=windowId===s.eco.shelf?s.eco.claimed:[];
   const rotated=atlasPack.map((_,i)=>atlasPack[(windowId+i)%atlasPack.length]);
   return [{id:'gold',n:1,claimed:s.eco.gold,locked:level(s.opened)<10},
     {id:'basic',n:5,claimed:c.includes('basic'),locked:false},
     {id:'rare',n:1,claimed:c.includes('rare'),locked:false,habitat:rotated[0]},
     ...rotated.map(id=>({id,n:1,claimed:c.includes(id),locked:false}))];
 }
 function claim(s,id,now=Date.now()){
   if(!unlock(s))return false;
   const item=options(s,now).find(o=>o.id===id);
   if(!item||item.claimed||item.locked)return false;
   const w=windowAt(now); if(w!==s.eco.shelf){s.eco.shelf=w;s.eco.claimed=[];}
   if(id==='gold')s.eco.gold=true;else s.eco.claimed.push(id);
   if(id==='rare')s.eco.rareHabitat=item.habitat;
   s.stock[id]+=item.n;s.eco.selected=id;
   return true;
 }
 function chest(s){
   if(!chestCount(s))return false;
   s.eco.chests++;s.stock.basic++;s.eco.selected='basic';return true;
 }
 function onDraw(s,key,cards,now=Date.now()){
   if(!s.eco.openedTypes.includes(key))s.eco.openedTypes.push(key);
   const day=Math.floor((now+8*3600000)/86400000);
   if(!s.eco.days.includes(day))s.eco.days=[...s.eco.days,day].sort((a,b)=>a-b).slice(-90);
   s.eco.nRun=cards.every(x=>x.t==='N')?s.eco.nRun+1:0;s.eco.nBest=Math.max(s.eco.nRun,s.eco.nBest);s.eco.totalDraws+=cards.length;s.eco.selected=key;
 }
 function streak(days){let best=0,n=0,prior=-2;for(const day of days){n=day===prior+1?n+1:1;best=Math.max(best,n);prior=day;}return best;}
 return {PERIOD,level,rates,tier,unlock,chestCount,profile,sanitize,options,claim,chest,onDraw,streak};
})();
if(typeof module!=='undefined')module.exports=ATLAS_ECON;
