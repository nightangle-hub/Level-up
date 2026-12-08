/* Viewport presentation only: no records, credentials or device details are stored. */
(() => {
  'use strict';
  const root = document.documentElement;
  const viewport = window.visualViewport;
  let frame = 0;
  let reveal = false;
  const editable = element => element instanceof HTMLElement &&
    element.matches('textarea,input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="file"]):not([type="date"]):not([type="range"]):not([type="color"])');
  function update() {
    frame = 0;
    const height = viewport?.height || innerHeight;
    const top = viewport?.offsetTop || 0;
    root.style.setProperty('--rk-visible-height', height + 'px');
    root.style.setProperty('--rk-visible-top', top + 'px');
    const keyboard = matchMedia('(pointer: coarse)').matches &&
      editable(document.activeElement) && Math.abs((viewport?.scale || 1) - 1) < .05 &&
      Math.max(innerHeight, root.clientHeight) - height - top > 120;
    root.toggleAttribute('data-keyboard-open', keyboard);
    root.style.setProperty('--rk-keyboard-space', keyboard ? Math.max(0, Math.max(innerHeight, root.clientHeight) - height - top) + 'px' : '0px');
    // Respect normal scrolling and pinch zoom. Only uncover an obscured typing field.
    if (keyboard && reveal) {
      const rect = document.activeElement.getBoundingClientRect();
      if (rect.bottom > top + height - 16) scrollBy({top: rect.bottom - top - height + 16, behavior:'instant'});
      else if (rect.top < top + 16) scrollBy({top: rect.top - top - 16, behavior:'instant'});
    }
    reveal = false;
  }
  function schedule(event) { if (event?.type !== 'scroll') reveal = true; if (!frame) frame = requestAnimationFrame(update); }
  viewport?.addEventListener('resize', schedule);
  viewport?.addEventListener('scroll', schedule);
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  document.addEventListener('focusin', schedule);
  document.addEventListener('focusout', schedule);
  document.addEventListener('visibilitychange', schedule);
  schedule();
})();
