/* Nonblocking earned reveal. Workout controls and rest use the original WX3 UI. */
(function(root){
  'use strict';
  function reveal(){
    const hero=root.document.querySelector('.camp-reward[data-camp-reveal],.training-camp[data-camp-reveal]');
    if(!hero||!hero.dataset.campReveal)return;
    const receipt=hero.dataset.campReveal+':'+(hero.classList.contains('camp-reward')?'reward':'today');
    try{
      const saved=JSON.parse(root.sessionStorage.getItem('raikiba-camp-reveal-seen')||'[]');
      const seen=new Set(Array.isArray(saved)?saved:[]);
      if(seen.has(receipt))return;
      seen.add(receipt);
      root.sessionStorage.setItem('raikiba-camp-reveal-seen',JSON.stringify([...seen].slice(-100)));
    }catch{}
    hero.classList.add('camp-celebrate');
  }
  if(root.document)new root.MutationObserver(reveal).observe(root.document.documentElement,{childList:true,subtree:true});
  root.document?.addEventListener('click',event=>{
    const room=event.target.closest('[data-camp-room]');
    if(room){
      try{root.localStorage.setItem('raikiba-camp-room',room.dataset.campRoom)}catch{}
      root.document.querySelectorAll('[data-camp-room]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.campRoom===room.dataset.campRoom));
      if(room.classList.contains('studio-use'))room.textContent='Atmosphere selected';
      root.document.querySelectorAll('.camp-reward').forEach(node=>node.dataset.campScene=room.dataset.campRoom);
      const status=root.document.querySelector('.camp-room-status');if(status)status.textContent=room.dataset.campRoom[0].toUpperCase()+room.dataset.campRoom.slice(1)+' atmosphere selected.';
    }
    const replay=event.target.closest('[data-camp-replay]');
    if(replay){const reward=replay.closest('.camp-reward');reward?.classList.remove('camp-celebrate');if(reward){void reward.offsetWidth;reward.classList.add('camp-celebrate')}}
  });
})(globalThis);
