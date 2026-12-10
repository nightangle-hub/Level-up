/* RaiKiba private content: Looks photos and personal notes load from your private storage after sign in.
   Nothing personal ships in the public code. */
(function (root) {
  'use strict';
  const d = root.document;
  let pending = false, loaded = false, generation = 0;
  const vaultEntries = new Map();
  function imageStatus() {
    const main=d.querySelector('#luApp #main');if(!main)return;
    const images=Array.from(main.querySelectorAll('img[data-pfile]'));
    if(!images.length)return;
    const signedIn=!!root.RaiKibaSync?.signedIn();
    const failed=images.some(i=>['missing','failed'].includes(i.dataset.privateState));
    const mainImage=main.querySelector('#hero img[data-pfile]')||images[0];
    const ready=mainImage.hasAttribute('src')&&mainImage.complete&&mainImage.naturalWidth>0;
    const sample=root.RAIKIBA_SYNC_CONFIG?.url==='https://preview.invalid';
    let personal='';try{const url=new URL(root.RAIKIBA_PERSONAL_PREVIEW_URL);if(url.protocol==='http:'&&url.hostname==='127.0.0.1')personal=url.href;}catch{}
    const signature=[signedIn,failed,ready,sample].join('/');
    let panel=d.getElementById('privateLookStatus');
    if(!panel){panel=d.createElement('section');panel.id='privateLookStatus';panel.className='detail private-look-status';panel.setAttribute('role','status');main.prepend(panel);}
    if(panel.dataset.signature===signature)return;
    panel.dataset.signature=signature;panel.hidden=ready&&signedIn&&!failed;
    if(ready&&signedIn&&!failed)return;
    if(!signedIn){
      panel.innerHTML='<strong>Your saved look pictures</strong><p>Your reference pictures are private. Sign in to load them on this device.</p>'+
        (sample?(personal?'<p>This sample preview cannot open your account.</p><a class="subtle-button" data-private-personal target="_blank" rel="noopener">Open personal staging</a>':'<p>This sample preview cannot sign in. Your saved pictures are available in your signed-in app.</p>'):
          '<button class="subtle-button" type="button" data-action="open" data-view="settings" data-private-open-sync>Open sign-in</button>');
      if(personal)panel.querySelector('[data-private-personal]')?.setAttribute('href',personal);
    }else if(failed){panel.innerHTML='<strong>Some pictures could not load</strong><p>Check your connection and retry. If they still do not appear, open sign-in to reconnect your account.</p><button class="subtle-button" type="button" data-private-retry>Retry pictures</button> <button class="subtle-button" type="button" data-action="open" data-view="settings" data-private-open-sync>Open sign-in</button>';}
    else panel.innerHTML='<strong>Loading your look pictures…</strong><p>Your references stay private.</p>';
  }
  /* Your routine wording: kept on this device after sign in so it works offline, removed on sign out. */
  const ROUTINE_KEY='raikiba-private-routine';
  const usable=r=>!!(r&&r.version===1&&r.morning&&r.evening?.byDay&&r.hair&&r.knee?.moves);
  function setRoutine(r){if(usable(r))root.RK_ROUTINE=r;else delete root.RK_ROUTINE;d.dispatchEvent(new CustomEvent('raikiba-routine-ready'))}
  try{const kept=JSON.parse(root.localStorage.getItem(ROUTINE_KEY));if(usable(kept))root.RK_ROUTINE=kept}catch{}
  async function loadRoutine(){const S=root.RaiKibaSync;if(!S||!S.signedIn())return;const current=generation;try{const r=await S.privateJson('routine.json');if(!usable(r)||current!==generation||!S.signedIn())return;try{root.localStorage.setItem(ROUTINE_KEY,JSON.stringify(r))}catch{}setRoutine(r)}catch(e){/* keep the saved copy */}}
  function forgetRoutine(){try{root.localStorage.removeItem(ROUTINE_KEY)}catch{}setRoutine(null)}
  async function loadNotes() {
    const S = root.RaiKibaSync;
    if (loaded || !S || !S.signedIn()) return;
    const current = generation;
    try {
      const c = await S.privateJson('content.json');
      if (!c || current !== generation || !S.signedIn()) return;
      loaded = true;
      root.RK_PRIVATE = c;
      if (root.RK_VAULT && c.vault) {
        for (const [key, value] of Object.entries(c.vault)) {
          if (!vaultEntries.has(key)) vaultEntries.set(key, Object.getOwnPropertyDescriptor(root.RK_VAULT, key));
          Object.defineProperty(root.RK_VAULT, key, { value, configurable: true, enumerable: true, writable: true });
        }
      }
    } catch (e) { /* stays hidden until next try */ }
  }
  async function fillImages() {
    pending = false;
    const S = root.RaiKibaSync;
    const imgs = Array.from(d.querySelectorAll('img[data-pfile]:not([src]):not([data-private-state="missing"]):not([data-private-state="failed"])'));
    if (!imgs.length) {imageStatus();return;}
    imgs.forEach(i=>{if(!i.dataset.privateAlt)i.dataset.privateAlt=i.alt;});
    if (!S || !S.signedIn()) { imgs.forEach(i => { i.alt = 'Sign in to view this saved reference'; i.classList.add('rk-locked');i.closest('.ph')?.classList.add('private-reference-locked'); }); imageStatus();return; }
    const current = generation;
    try {
      const urls = await S.privateUrls([...new Set(imgs.map(i => i.getAttribute('data-pfile')))]);
      if (current !== generation || !S.signedIn()) return;
      imgs.forEach(i => { const u = urls[i.getAttribute('data-pfile')]; if (u) { i.classList.remove('rk-locked');i.closest('.ph')?.classList.remove('private-reference-locked');i.alt=i.dataset.privateAlt;delete i.dataset.privateState;i.src=u; }else{i.dataset.privateState='missing';} });
    } catch (e) { if(current===generation&&S.signedIn())imgs.forEach(i=>i.dataset.privateState='failed'); }
    imageStatus();
  }
  function schedule() { if (!pending) { pending = true; root.setTimeout(fillImages, 30); } }
  function clearPrivateContent() {
    generation++;
    loaded = false;
    delete root.RK_PRIVATE;
    if (root.RK_VAULT) {
      for (const [key, entry] of vaultEntries) {
        if (entry) Object.defineProperty(root.RK_VAULT, key, entry);
        else delete root.RK_VAULT[key];
      }
    }
    vaultEntries.clear();
    d.querySelectorAll('img[data-pfile][src]').forEach(img => img.removeAttribute('src'));
    d.querySelectorAll('img[data-pfile]').forEach(img=>{delete img.dataset.privateState;img.classList.add('rk-locked');img.closest('.ph')?.classList.add('private-reference-locked');});
    imageStatus();
    schedule();
  }
  function start() {
    const st = d.createElement('style');
    st.textContent = 'img.rk-locked{min-height:80px;background:var(--soft,#ddd);color:var(--muted,#666);font-size:12px}';
    d.head.appendChild(st);
    new root.MutationObserver(schedule).observe(d.body, { childList: true, subtree: true });
    d.addEventListener('raikiba-signed-out', () => { clearPrivateContent(); forgetRoutine(); });
    d.addEventListener('raikiba-signed-in', () => { clearPrivateContent(); loadNotes(); loadRoutine(); });
    d.addEventListener('load',e=>{if(e.target.matches?.('img[data-pfile]'))imageStatus();},true);
    d.addEventListener('error',e=>{if(e.target.matches?.('img[data-pfile][src]')){e.target.dataset.privateState='failed';imageStatus();}},true);
    d.addEventListener('click',e=>{
      if(e.target.closest('[data-private-retry]')){
        const images=Array.from(d.querySelectorAll('img[data-pfile]'));
        root.RaiKibaSync?.invalidatePrivateUrls?.(images.map(i=>i.dataset.pfile));
        images.filter(i=>i.dataset.privateState).forEach(i=>{delete i.dataset.privateState;i.removeAttribute('src');});schedule();
      }
      if(e.target.closest('[data-private-open-sync]'))root.setTimeout(()=>{
        const card=d.getElementById('raikibaSyncCard');card?.scrollIntoView({block:'start'});card?.querySelector('input')?.focus({preventScroll:true});
      },150);
    });
    loadNotes(); loadRoutine(); schedule();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})(window);
