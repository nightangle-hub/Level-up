/* Next event: a countdown to the next occasion. `look` and `photo` are no longer shown, but older saves that hold them stay valid. Names and dates live only in the signed-in save, never in this public file. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RaiKibaEvents=api})(globalThis,function(){
'use strict';
const MAX=6,LOOKS=['office','street','event','lazy','date','glass','cherry','grunge','clean','strawberry','redbean'];
const isDate=d=>{if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const t=Date.parse(d+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===d};
const cleanName=n=>String(n??'').replace(/\s+/g,' ').trim();
const validPhoto=p=>typeof p==='string'&&p.length<=90000&&/^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(p);
function validate(list){
  if(list===undefined)return;
  if(!Array.isArray(list)||list.length>MAX)throw Error('Invalid events');
  const ids=new Set();
  for(const e of list){
    if(!e||typeof e!=='object'||typeof e.id!=='string'||!/^[A-Za-z0-9-]{1,60}$/.test(e.id)||ids.has(e.id)||typeof e.name!=='string'||!cleanName(e.name)||e.name.length>60||!isDate(e.date)||
      e.look!==undefined&&!LOOKS.includes(e.look)||e.photo!==undefined&&!validPhoto(e.photo))throw Error('Invalid event');
    ids.add(e.id);
  }
}
const daysTo=(date,today)=>Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);
/* Someone who had joined Wedding Ready keeps that countdown until they edit their events. */
function list(state){return state.events||(state.weddingQuest?.joined?[{id:'wedding',name:'Wedding',date:'2027-01-02'}]:[])}
const upcoming=(state,today)=>list(state).filter(e=>e.date>=today).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
function countdown(e,today){const n=daysTo(e.date,today);return n===0?'Today':n===1?'Tomorrow':n+' days'}
function chip(e,today){const n=daysTo(e.date,today);return n===0?e.name+' is today':n===1?e.name+' is tomorrow':n+' days to '+e.name}
/* Finished events make room for new ones, so old photos never pile up in the save. */
function put(state,event,today){
  const next=list(state).filter(e=>e.date>=today&&e.id!==event.id).concat(event);
  if(next.length>MAX)throw Error('You can keep '+MAX+' events. Remove one first.');
  validate(next);state.events=next;
}
function remove(state,id){state.events=list(state).filter(e=>e.id!==id)}
return {MAX,LOOKS,isDate,cleanName,validate,daysTo,list,upcoming,countdown,chip,put,remove};
});
