/* Monthly postcard: one picture per month, worked out from what is already logged. Nothing here is typed in or published. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.RaiKibaPostcard=api})(globalThis,function(root){
'use strict';
const isMonth=m=>typeof m==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const pad=n=>String(n).padStart(2,'0');
const lastDay=m=>{const [y,mo]=m.split('-').map(Number);return m+'-'+pad(new Date(Date.UTC(y,mo,0)).getUTCDate())};
const previous=m=>{const [y,mo]=m.split('-').map(Number);return mo===1?(y-1)+'-12':y+'-'+pad(mo-1)};
const title=m=>new Date(m+'-15T12:00:00').toLocaleDateString('en-AU',{month:'long',year:'numeric'});
const logs=(s,today)=>(s.trainingLogs||[]).filter(e=>e&&!e.voided&&typeof e.date==='string'&&e.date<=today&&['set','cardio','session'].includes(e.kind));
const meals=(s,today)=>(s.cookedMeals||[]).filter(m=>m&&typeof m.date==='string'&&m.date<=today);
const dish=m=>m.recipeId||String(m.recipeTitle||'').trim().toLowerCase();
/* XP as it stood at the end of a day. Two of these give a month, so the months always add up to the real total. */
function xpAt(state,day,extras,base,compute){
  const physio=state.physioPlan&&state.physioPlan.log?{...state.physioPlan,log:Object.fromEntries(Object.entries(state.physioPlan.log).filter(([d])=>d<=day))}:state.physioPlan;
  const then={...state,trainingLogs:(state.trainingLogs||[]).filter(e=>e.date<=day),cookedMeals:(state.cookedMeals||[]).filter(m=>m.date<=day),physioPlan:physio};
  return base(then).total+compute(then,extras,day).total;
}
function summary(state,month,today,xp){
  const end=lastDay(month)<today?lastDay(month):today,inMonth=d=>d.slice(0,7)===month;
  const active=new Set(logs(state,today).filter(e=>inMonth(e.date)).map(e=>e.date)).size;
  const all=meals(state,today),cooked=all.filter(m=>inMonth(m.date)),before=new Set(all.filter(m=>m.date<month+'-01').map(dish)),fresh=new Set(cooked.map(dish).filter(d=>d&&!before.has(d))).size;
  const earned=Math.max(0,xp(end)-xp(lastDay(previous(month)))),one=(n,s,p)=>[n,n===1?s:p];
  return {month,title:title(month),current:month===today.slice(0,7),active,cooked:cooked.length,fresh,earned,
    wins:[one(active,'active day','active days'),fresh?one(fresh,'new dish','new dishes'):one(cooked.length,'meal cooked','meals cooked'),[earned,'XP earned']]};
}
function months(state,today){
  const found=new Set([...logs(state,today),...meals(state,today)].map(e=>e.date.slice(0,7)));found.add(today.slice(0,7));
  return [...found].filter(isMonth).sort().reverse().slice(0,12);
}
/* Opening it early in a new month shows the month that just finished, until something new is logged. */
function defaultMonth(state,today){const all=months(state,today),now=today.slice(0,7);return all.length>1&&![...logs(state,today),...meals(state,today)].some(e=>e.date.slice(0,7)===now)?all[1]:now}
function validate(p){
  if(p===undefined)return;const bad=()=>{throw Error('Invalid postcards')};
  if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length>240)bad();
  for(const [m,v] of Object.entries(p))if(!isMonth(m)||!v||typeof v!=='object'||typeof v.scene!=='string'||!/^[a-z0-9]{0,12}$/.test(v.scene)||!Array.isArray(v.worn)||v.worn.length>2||v.worn.some(x=>typeof x!=='string'||!/^[a-z_]{1,24}$/.test(x)))bad();
}
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error(src));i.src=src});
/* Same layer order as the live Moss, so he looks exactly like himself. */
function mossLayers(worn,byId){
  const items=worn.map(id=>byId.get(id)).filter(Boolean),z=k=>items.filter(i=>i.z===k).map(i=>i.layer),held=z('held');
  return [...items.filter(i=>i.back).map(i=>i.back),'body','cheekL','cheekR','eyeL','eyeR','mouth','sprout',...z('front'),...held,...(held.length?['hands']:[])];
}
async function draw(card,sceneSrc,worn,byId){
  const W=1080,H=1350,c=document.createElement('canvas'),x=c.getContext('2d');c.width=W;c.height=H;
  const [scene,...parts]=await Promise.all([load(sceneSrc),...mossLayers(worn,byId).map(n=>load('assets/companion/layers/'+n+'.webp')),...['500 84px Lora','500 76px Lora'].map(f=>document.fonts.load(f).catch(()=>{}))]);
  const s=Math.max(W/scene.width,H/scene.height),w=scene.width*s,h=scene.height*s;x.drawImage(scene,(W-w)/2,(H-h)*.56,w,h);
  const top=x.createLinearGradient(0,0,0,430);top.addColorStop(0,'rgba(18,32,26,.72)');top.addColorStop(1,'rgba(18,32,26,0)');x.fillStyle=top;x.fillRect(0,0,W,430);
  const serif='Lora, Georgia, serif',sans='Inter, system-ui, sans-serif';
  x.textAlign='center';x.fillStyle='#fffaf0';x.font='500 84px '+serif;x.fillText(card.title,W/2,150);
  x.font='500 30px '+sans;x.fillText(card.current?'So far':'A quiet month of growing',W/2,204);
  const py=1010,px=60,pw=W-120,ph=280;
  x.save();x.shadowColor='rgba(18,32,26,.35)';x.shadowBlur=40;x.shadowOffsetY=12;x.fillStyle='#f6f1e4';x.beginPath();x.moveTo(px+44,py);x.arcTo(px+pw,py,px+pw,py+ph,44);x.arcTo(px+pw,py+ph,px,py+ph,44);x.arcTo(px,py+ph,px,py,44);x.arcTo(px,py,px+pw,py,44);x.closePath();x.fill();x.restore();
  const mw=400,mh=mw*1.07;x.fillStyle='rgba(18,32,26,.22)';x.beginPath();x.ellipse(W/2,py+4,130,16,0,0,Math.PI*2);x.fill();
  for(const p of parts.filter(p=>p instanceof Image)){const k=Math.min(mw/p.width,mh/p.height),iw=p.width*k,ih=p.height*k;x.drawImage(p,W/2-iw/2,py+22-mh+(mh-ih)/2,iw,ih)}
  card.wins.forEach(([n,label],i)=>{const cx=px+pw*(i+.5)/3;x.fillStyle='#2f4a37';x.font='500 76px '+serif;x.fillText(Number(n).toLocaleString('en-AU'),cx,py+142);x.fillStyle='#5a695c';x.font='500 28px '+sans;x.fillText(label,cx,py+192);if(i){x.fillStyle='#d4dfd1';x.fillRect(px+pw*i/3-1,py+78,2,124)}});
  x.fillStyle='#7b8a7d';x.font='500 22px '+sans;x.fillText('RaiKiba',W/2,py+250);
  return new Promise(ok=>c.toBlob(ok,'image/jpeg',.92));
}
return {isMonth,lastDay,previous,title,xpAt,summary,months,defaultMonth,validate,mossLayers,draw};
});
