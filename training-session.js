/* Local, resumable guidance. A clock never creates a training record or reward. */
(function(root,factory){const api=factory(root);if(typeof module==='object')module.exports=api;else root.RaiKibaSessionTimer=api;})(globalThis,function(root){
  'use strict';
  const key='raikiba-home-timer-v1';
  let timer=null;
  const dismissedWarmups=new Set();
  const valid=t=>t&&['rest','warmup'].includes(t.kind)&&/^\d{4}-\d{2}-\d{2}$/.test(t.day)&&['a','b','c'].includes(t.routine)&&
    Number.isFinite(t.remaining)&&t.remaining>=0&&t.remaining<=600&&typeof t.paused==='boolean'&&Number.isFinite(t.deadline);
  try{const value=JSON.parse(root.sessionStorage?.getItem(key)||'null');if(valid(value))timer=value;}catch{}
  const save=()=>{try{if(timer)root.sessionStorage?.setItem(key,JSON.stringify(timer));else root.sessionStorage?.removeItem(key);}catch{}};
  const remaining=(now=Date.now())=>timer?timer.paused?timer.remaining:Math.min(timer.remaining,Math.max(0,Math.ceil((timer.deadline-now)/1000))):0;
  const matches=(day,routine)=>!!timer&&timer.day===day&&timer.routine===routine;
  const announce=()=>root.document?.dispatchEvent(new root.CustomEvent('raikiba-home-timer-change'));
  function start({day,routine,kind='rest',seconds=45},now=Date.now()){
    const next={day,routine,kind,remaining:seconds,paused:false,deadline:now+seconds*1000};
    if(!valid(next))throw Error('Invalid home timer');timer=next;save();
  }
  function pause(now=Date.now()){if(timer){timer.remaining=remaining(now);timer.paused=true;save();}}
  function resume(now=Date.now()){if(timer){timer.deadline=now+timer.remaining*1000;timer.paused=false;save();}}
  function extend(now=Date.now()){if(timer){timer.remaining=Math.min(600,remaining(now)+15);timer.deadline=now+timer.remaining*1000;save();}}
  function clear(){timer=null;save();}
  function panel(day,routine,next){
    if(!matches(day,routine))return '';
    const seconds=remaining(),label=timer.kind==='rest'?'Rest and breathe':'Easy warm-up';
    return `<section class="home-timer" data-home-timer data-kind="${timer.kind}" tabindex="-1" aria-label="${label}">
      <p class="micro">${label.toUpperCase()}</p><div class="home-timer-ring"><output data-home-time aria-live="off">${format(seconds)}</output></div>
      <p data-home-timer-status role="status">${seconds?(timer.paused?'Paused. Continue when you are ready.':'Keep breathing comfortably. Take longer if you need it.'):'Ready when you are.'}</p>
      <p class="small">Next: ${escape(next||'your first movement')}</p>
      <div class="home-timer-controls"><button type="button" class="subtle-button" data-home-clock="pause">${timer.paused?'Resume timer':'Pause timer'}</button><button type="button" class="subtle-button" data-home-clock="extend">+15 seconds</button></div>
      <button type="button" class="home-timer-next" data-home-clock="finish">${seconds?(timer.kind==='rest'?'Skip rest':'Skip warm-up'):'Continue to movement'}</button>
    </section>`;
  }
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const format=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  function tick(){
    const el=root.document?.querySelector('[data-home-timer]');if(!el||!timer)return;
    const seconds=remaining(),output=el.querySelector('[data-home-time]'),status=el.querySelector('[data-home-timer-status]');
    output.textContent=format(seconds);el.classList.toggle('is-paused',timer.paused);el.classList.toggle('is-ready',seconds===0);
    if(!seconds&&el.dataset.ready!=='true'){
      el.dataset.ready='true';status.textContent='Ready when you are.';el.querySelector('[data-home-clock="finish"]').textContent='Continue to movement';
    }
  }
  if(root.document){
    root.document.addEventListener('click',e=>{
      const action=e.target.closest('[data-home-clock]')?.dataset.homeClock;
      const starter=e.target.closest('[data-home-warmup]');
      if(starter){start({day:starter.dataset.day,routine:starter.dataset.routine,kind:'warmup',seconds:120});announce();return;}
      if(!action||!timer)return;
      if(action==='pause'){if(timer.paused)resume();else pause();}
      if(action==='extend')extend();if(action==='finish'){if(timer.kind==='warmup')dismissedWarmups.add(timer.day+'/'+timer.routine);clear();}announce();
    });
    root.setInterval(tick,250);
    root.document.addEventListener('visibilitychange',tick);root.addEventListener('focus',tick);
    // Reveal only once per earned receipt in this tab. No new reward or mandatory intro.
    const motion=()=>{
      const hero=root.document.querySelector('.training-camp[data-camp-reveal]');if(!hero||!hero.dataset.campReveal)return;
      const receipt=hero.dataset.campReveal;
      try{if(root.sessionStorage.getItem('raikiba-camp-reveal')===receipt)return;root.sessionStorage.setItem('raikiba-camp-reveal',receipt);}catch{}
      hero.classList.add('camp-celebrate');
    };
    new root.MutationObserver(motion).observe(root.document.documentElement,{childList:true,subtree:true});
  }
  return {start,pause,resume,extend,clear,remaining,matches,panel,format,warmupDismissed:(day,routine)=>dismissedWarmups.has(day+'/'+routine)};
});
