/* RaiKiba Today panel: this week's missions plus what to do today.
   It reads saved data and never writes to the main app state. The only thing it saves is the pause setting, in levelup-missions-v1. Looks and daily care earn no XP. */
(function(){
'use strict';
const LOOKS={office:'Office',street:'Street',event:'Event',lazy:'Lazy Day',date:'Date Night',glass:'Glass Skin Girl',cherry:'Cherry Blossom Crush',grunge:'Soft Grunge Seoul',clean:'Clean Girl, Sleek Edition',strawberry:'Strawberry Milk Glow',redbean:'Red Bean Romantic'};
const SESSIONS=['Foundation A','Foundation B'];
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(key){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):null}catch(e){return null}}
function lookInfo(t){
  const s=read('lu-appearance-v2');if(!s||!LOOKS[s.look])return {name:LOOKS.office,done:false};
  const v=s.done&&s.done[s.look];const done=typeof v==='string'?v.slice(0,10)===t:!!(v&&v[t]);
  return {name:LOOKS[s.look],done}}
function trainingInfo(state,t){
  const logs=((state&&state.trainingLogs)||[]).filter(e=>e&&!e.voided);
  const sessions=logs.filter(e=>e.kind==='session'&&e.planId==='foundation-v1').sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.createdAt||'').localeCompare(String(b.createdAt||'')));
  const last=sessions[sessions.length-1],next=last&&Number.isInteger(last.session)?(last.session+1)%2:0;
  const movedToday=logs.some(e=>(e.kind==='session'||e.kind==='cardio'||e.kind==='set')&&e.date===t);
  return {next:SESSIONS[next],movedToday}}
function mealInfo(state,t){const m=((state&&state.cookedMeals)||[]).filter(x=>x&&x.date===t).pop();return {cooked:m?m.recipeTitle:''}}
const RANKS=[[18,6],[12,5],[8,4],[5,3],[3,2],[1,1]];
function rankFor(level){for(const [min,r] of RANKS)if(level>=min)return r;return 1}
function planInfo(t){const P=window.LevelUpPlan;if(!P)return {week:0,tonight:null};return {week:P.count(P.monday(t)),tonight:P.dinnerFor(t)}}
function nextTier(level,total){const r=rankFor(level);if(r>=6)return null;const m=RANKS.find(x=>x[1]===r+1)[0],from=(RANKS.find(x=>x[1]===r)[0]-1)*100,to=(m-1)*100;return {tier:r+1,from,to,have:Math.max(0,total-from),need:to-from,left:Math.max(0,to-total)}}
function bar(have,target){let h='';for(let i=0;i<target;i++)h+='<i class="lut-dot'+(i<have?' on':'')+'"></i>';return h}
/* One card for everything new. It only appears when there is something to open; a plain level up is a small toast. */
function showUnlock(items,level,total,up){const R=window.rkRewards;if(!R||document.querySelector('.lu-unlock'))return;
  R.markSeen(items);const shown=items.slice(0,3),more=items.length-shown.length,n=R.nextUp(total),d=document.createElement('dialog');d.className='lu-unlock';d.setAttribute('aria-labelledby','luUnlockTitle');
  const draw=()=>{const st=R.stage(shown,total),left=shown.filter(i=>!R.inUse(i,total));
    d.innerHTML='<div class="stage"><img class="bg" src="'+st.src+'" alt=""><span class="pet">'+st.moss+'</span></div><p class="sys">'+(up?'Level up':'Unlocked')+'</p><h2 id="luUnlockTitle">'+(up?'Level '+level:'Something new')+'</h2><ul>'+shown.map((i,k)=>{const on=R.inUse(i,total),outfit=i.kind!=='Scene';return '<li><span><small>New '+i.kind.toLowerCase()+'</small><b>'+esc(i.name)+'</b></span><button type="button" data-lu-use="'+k+'" '+(on?'disabled':'')+'>'+(i.kind==='Friend'?(on?'With Moss':'Say hello'):on?(outfit?'Wearing':'On Today'):(outfit?'Wear it':'Use it'))+'</button></li>'}).join('')+'</ul>'+
      (st.off.length&&left.some(i=>i.kind!=='Scene')?'<p class="note">Swaps with '+esc(st.off.join(' and '))+'.</p>':'')+(more>0?'<p class="note">And '+more+' more in Rewards.</p>':'')+(n?'<p class="note">Next: '+esc(n.name)+' at '+n.xp.toLocaleString('en-AU')+' XP</p>':'')+'<button type="button" class="done" data-lu-done>'+(left.length?'Keep for later':'Done')+'</button>';return left.length};
  draw();d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-lu-done]')){d.close();return}const b=e.target.closest('[data-lu-use]');if(!b||b.disabled)return;R.use(shown[Number(b.dataset.luUse)]);const left=draw();(d.querySelector('[data-lu-use]:not([disabled])')||d.querySelector('[data-lu-done]')).focus();if(!left)setTimeout(()=>{if(d.open)d.close()},1100)});
  d.addEventListener('close',()=>{d.remove();schedule()});document.body.appendChild(d);d.showModal();try{document.dispatchEvent(new CustomEvent('raikiba-moss-happy'))}catch(e){}}
for(const ev of ['raikiba-signed-in','raikiba-signed-out'])document.addEventListener(ev,()=>{const d=document.querySelector('.lu-unlock');if(d&&d.open)d.close()});
const XPSEEN='levelup-xpseen-v1';
function xpFire(delta,label,pct){try{document.dispatchEvent(new CustomEvent('raikiba-moss-happy'))}catch(e){}if(document.querySelector('.lu-xpbar'))return;const bar=document.createElement('div');bar.className='lu-xpbar';bar.setAttribute('role','status');bar.innerHTML='<span>'+esc(label)+' · +'+delta+' XP</span><div class="t"><i style="width:'+pct+'%"></i></div>';document.body.appendChild(bar);setTimeout(()=>bar.remove(),3000);
  const f=document.createElement('span');f.className='lu-xpfloat';f.textContent='+'+delta+' XP';document.body.appendChild(f);setTimeout(()=>f.remove(),1800);
  const W=window.innerWidth,H=window.innerHeight;[[-40,-60],[30,-80],[-70,-20],[60,-40],[10,-100],[-20,-90]].forEach(([x,y],i)=>{const k=document.createElement('i');k.className='lu-spark';k.style.cssText='--x:'+x+'px;--y:'+y+'px;left:'+(W-60+i*4)+'px;top:'+(H*0.46+14)+'px;animation-delay:'+(0.15+i*0.05)+'s';document.body.appendChild(k);setTimeout(()=>k.remove(),1500)});
  const pet=document.querySelector('.header img');if(pet){pet.classList.add('lu-hop');setTimeout(()=>pet.classList.remove('lu-hop'),1300)}}
/* The card waits for the workout, rest screen, opening animation or open dialog to finish, then plays once. */
const busy=()=>document.querySelector('.wx3-rest,.workout-ui,[data-workout-surface],dialog[open],.app.intro');
function checkXp(xp,rows){let seen=null;try{seen=JSON.parse(localStorage.getItem(XPSEEN))}catch(e){}
  const done=rows.filter(r=>r.done&&r.id!=='clear').map(r=>r.id),save=()=>{try{localStorage.setItem(XPSEEN,JSON.stringify({total:xp.total,done,v:2}))}catch(e){}};
  /* v2: XP formula gained a 60 minute tier (Step 3). Re-baseline once, silently, so old long sessions never fire a surprise toast. Local only, so offline is fine. */
  if(!seen||typeof seen.total!=='number'||seen.v!==2){save();return}
  const gained=xp.total>seen.total,up=gained&&xp.level>1+Math.floor(seen.total/100),R=window.rkRewards,items=R?R.pending(xp.total):[];
  /* Anything missed (app closed too soon) waits for Today, so nothing earned goes unmentioned. */
  if(items.length&&(gained||R.onToday())){if(busy()){clearTimeout(xpTimer);xpTimer=setTimeout(xpNow,1200);return}save();showUnlock(items,xp.level,xp.total,up);return}
  if(xp.total>seen.total){const d=xp.total-seen.total,fresh=rows.filter(r=>r.done&&r.id!=='clear'&&!(seen.done||[]).includes(r.id));
    xpFire(d,up?'Level '+xp.level:fresh.length?fresh[0].label+' done':'Nice one',Math.max(4,xp.total%100))}
  if(xp.total!==seen.total||done.join()!==(seen.done||[]).join())save()}
/* Cold open never toasts: XP is baselined once when the app loads, so only XP earned while the app is open animates (sync from another device or a formula change cannot surprise her). */
(function(){try{const M=window.LevelUpMissions,st=read('bloom-zen-v1');if(!M||!window.BloomCore||!st)return;const xp=window.BloomCore.trainingXP(st),rows=M.status(st).rows;localStorage.setItem(XPSEEN,JSON.stringify({total:xp.total,done:rows.filter(r=>r.done&&r.id!=='clear').map(r=>r.id),v:2}))}catch(e){}})();
/* XP toast fires wherever XP is earned (Train, Food, anywhere), not only when Today draws. Watches the page content and compares XP with the last seen total. */
function xpNow(){try{const M=window.LevelUpMissions,st=read('bloom-zen-v1');if(!M||!window.BloomCore||!st)return;checkXp(window.BloomCore.trainingXP(st),M.status(st).rows)}catch(e){}}
let xpTimer=0;const xpWatcher=new MutationObserver(()=>{clearTimeout(xpTimer);xpTimer=setTimeout(xpNow,300)});
(function(){const c=document.getElementById('content');if(c)xpWatcher.observe(c,{childList:true,subtree:true})})();
xpTimer=setTimeout(xpNow,1500);
let qOpen=true;document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.classList&&d.classList.contains('lut-quests'))qOpen=d.open},true);
function reward(){let n=[];try{n=(window.LevelUpPrizes&&window.LevelUpPrizes.pending)||[]}catch(e){}return n.length?'<p class="lut-sys"><button type="button" class="lut-mode" data-action="open" data-view="companion-rewards">'+(n.length===1?'New reward: '+esc(n[0]):n.length+' new rewards')+' ›</button></p>':''}
function milestone(xp){const n=nextTier(xp.level,xp.total);if(!n)return '<p class="lut-sys">Top tier reached. Keep going for the next reward.</p>';const pct=Math.min(100,Math.round(n.have/n.need*100));return '<div class="lut-mile" role="img" aria-label="'+n.left+' XP to Tier '+n.tier+'"><small>Next milestone: Tier '+n.tier+' · '+n.left+' XP to go</small><span class="lut-track"><i style="width:'+pct+'%"></i></span></div>'}
function html(){
  const M=window.LevelUpMissions;if(!M)return '';
  const state=read('bloom-zen-v1')||{},t=today(),st=M.status(state);
  const look=lookInfo(t),train=trainingInfo(state,t),meal=mealInfo(state,t),plan=planInfo(t);
  let xp={level:1,total:0};try{xp=window.BloomCore.trainingXP(state)}catch(e){}
  const tier=rankFor(xp.level),shown=st.rows.filter(r=>r.id==='clear'?tier>=2:true);
  const cleared=shown.filter(r=>r.done&&r.id!=='clear').map(r=>r.label),gate=tier>=2&&st.rows.find(r=>r.id==='clear').done;
  const rows=shown.map(r=>'<li class="lut-row'+(r.done?' done':'')+'"><span class="lut-name"><b>'+esc(r.id==='clear'?'Clear':r.label)+'</b><small>'+esc(r.detail)+'</small></span><span class="lut-prog">'+(r.id==='clear'||r.rest?'':bar(Math.min(r.have,r.target),r.target))+'</span><span class="lut-xp">'+(r.done?'Done':r.rest?'':'+'+r.xp+' XP')+'</span></li>').join('');
  checkXp(xp,st.rows);
  const qrows=shown.filter(r=>r.id!=='clear'&&!r.rest),doneN=qrows.filter(r=>r.done).length;
  return '<section id="luToday" class="lut"><style>'+
  '#luToday ul{list-style:none;margin:0;padding:0}#luToday li{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid var(--border)}#luToday .lut-name,#luToday .lut-t{flex:1;min-width:0;display:flex;flex-direction:column}#luToday small{color:var(--muted);font-size:12px;line-height:1.35}'+
  '#luToday .lut-prog{display:flex;gap:5px}#luToday .lut-dot{width:11px;height:11px;border-radius:50%;border:1.5px solid var(--xp,var(--accent));display:block}#luToday .lut-dot.on{background:var(--xp,var(--accent))}#luToday .lut-xp{font-size:12px;color:var(--muted);min-width:52px;text-align:right}#luToday .done .lut-xp{color:var(--xp,var(--accent))}'+
  '#luToday .lut-k{font-size:10px;letter-spacing:1px;color:var(--muted);width:58px;text-transform:uppercase}#luToday .lut-go,#luToday .lut-mode{border:1px solid var(--border);background:transparent;color:var(--text);border-radius:999px;padding:8px 14px;font:inherit;font-size:12px;cursor:pointer;min-height:40px}#luToday .done .lut-t b::after{content:" \\2713";color:var(--accent)}#luToday .lut-bonus summary{cursor:pointer;font-size:13px;color:var(--muted);padding:8px 0 12px}'+
  '</style>'+
  '<div class="lut-card"><details class="lut-quests"'+(qOpen?' open':'')+'><summary><span class="lut-sum"><b>Weekly goals</b><small>'+doneN+' of '+qrows.length+' done'+(gate?' · all clear':'')+'</small></span><span class="lut-prog">'+qrows.map(r=>'<i class="lut-dot'+(r.done?' on':'')+'"></i>').join('')+'</span></summary>'+
  '<ul>'+rows+'</ul>'+
  (tier>=4?'<details class="lut-bonus"><summary>Bonus</summary><ul><li class="lut-row'+(st.photoDone?' done':'')+'"><span class="lut-name"><b>Monthly photo check</b><small>Save this month\'s baseline photo in Appearance</small></span><span class="lut-xp">'+(st.photoDone?'Done':'+10 XP')+'</span></li></ul></details>':'')+'</details></div>'+reward()+
  '</section>'}
function inject(){
  const c=document.getElementById('content');if(!c)return;
  const trainingHead=c.querySelector('.today-sub-standalone'),anchor=trainingHead||c.querySelector('.concept-feature');
  if(!anchor)return;
  const app=document.getElementById('app');if(!app||(!app.classList.contains('home-screen')&&!c.querySelector('.camp-weekly-host')))return;
  const existing=c.querySelector('#luToday');const next=html();if(!next)return;
  const tmp=document.createElement('div');tmp.innerHTML=next;const node=tmp.firstElementChild;
  if(existing){if(existing.outerHTML!==node.outerHTML)existing.replaceWith(node);return}
  if(trainingHead)anchor.before(node);else anchor.after(node)}
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{inject()}catch(e){}})}
document.addEventListener('click',e=>{const tb=e.target.closest&&e.target.closest('[data-lu-tier]');if(tb&&window.LevelUpMissions){window.LevelUpMissions.setSeenTier(Number(tb.dataset.luTier));schedule();return}const b=e.target.closest&&e.target.closest('[data-lu-pause],[data-lu-resume]');if(!b)return;const M=window.LevelUpMissions;if(!M)return;if(b.hasAttribute('data-lu-resume'))M.resume();else{const r=document.getElementById('luPauseReason'),to=document.getElementById('luPauseTo');M.pause(r?r.value:'other',to?to.value:'')}schedule()});
function start(){const c=document.getElementById('content');if(!c)return;new MutationObserver(schedule).observe(c,{childList:true});document.addEventListener('bloom-training-xp',schedule);window.addEventListener('storage',schedule);schedule()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();
