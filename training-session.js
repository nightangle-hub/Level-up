/* Nonblocking earned reveal. Workout controls and rest use the original WX3 UI. */
(function(root){
  'use strict';
  function reveal(){
    const hero=root.document.querySelector('.training-camp[data-camp-reveal]');
    if(!hero||!hero.dataset.campReveal)return;
    const receipt=hero.dataset.campReveal;
    try{
      if(root.sessionStorage.getItem('raikiba-camp-reveal')===receipt)return;
      root.sessionStorage.setItem('raikiba-camp-reveal',receipt);
    }catch{}
    hero.classList.add('camp-celebrate');
  }
  if(root.document)new root.MutationObserver(reveal).observe(root.document.documentElement,{childList:true,subtree:true});
})(globalThis);
