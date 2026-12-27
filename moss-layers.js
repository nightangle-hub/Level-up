(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MossLayers=factory()})(globalThis,function(){
'use strict';
const KEY='raikiba-wardrobe-v1',DIR='assets/companion/layers/',THUMB='assets/companion/thumbs/';
// slot = where it sits. One item per slot, two items at most plus one little friend beside him, so nothing crowds Moss.
// fx = a few drifting lights or petals that belong to the item.
const ITEMS=[
 {id:'glasses_round',name:'Round glasses',slot:'face',xp:100,layer:'glasses_round',z:'front'},
 {id:'crown',name:'Flower crown',slot:'hat',xp:200,layer:'crown',z:'front'},
 {id:'scarf',name:'Cosy scarf',slot:'neck',xp:300,layer:'scarf',z:'front'},
 {id:'beanie',name:'Knitted beanie',slot:'hat',xp:500,layer:'beanie',z:'front'},
 {id:'matcha',name:'Iced matcha',slot:'held',xp:700,layer:'matcha',z:'held'},
 {id:'cat_front',name:'Cat ears',slot:'hat',xp:1000,layer:'cat_front',back:'cat_back',z:'front'},
 {id:'glasses_star',name:'Star glasses',slot:'face',xp:1300,layer:'glasses_star',z:'front'},
 {id:'mochi',name:'Mochi',slot:'friend',xp:1600,layer:'mochi',z:'friend'},
 {id:'velvetbow',name:'Velvet bow',slot:'hat',xp:2000,layer:'velvetbow',z:'front'},
 {id:'sunhat',name:'Big sunhat',slot:'hat',xp:2500,layer:'sunhat',z:'front'},
 {id:'lantern',name:'Firefly lantern',slot:'held',xp:3000,layer:'lantern',fx:'glow',z:'held'},
 {id:'storybook',name:'Open storybook',slot:'held',xp:3500,layer:'storybook',z:'held'},
 {id:'puff',name:'Puff',slot:'friend',xp:4100,layer:'puff',z:'friend'},
 {id:'garland',name:'Hibiscus garland',slot:'neck',xp:4800,layer:'garland',z:'front'},
 {id:'sunglasses',name:'Sunglasses',slot:'face',xp:5400,layer:'sunglasses',z:'front'},
 {id:'kopi',name:'Cup of kopi',slot:'held',xp:6200,layer:'kopi',z:'held'},
 {id:'mushroom',name:'Mushroom hat',slot:'hat',xp:7000,layer:'mushroom',z:'front'},
 {id:'branch',name:'Blossom branch',slot:'held',xp:8000,layer:'branch',fx:'petal',z:'held'},
 {id:'sprig',name:'Sprig',slot:'friend',xp:9000,layer:'sprig',z:'friend'},
 {id:'moon',name:'Moonlight crown',slot:'hat',xp:10000,layer:'moon',fx:'star',z:'front'}
];
const MAX=2,byId=new Map(ITEMS.map(i=>[i.id,i]));
const unlocked=xp=>ITEMS.filter(i=>Number.isFinite(xp)&&xp>=i.xp);
const next=xp=>ITEMS.find(i=>!(xp>=i.xp))||null;
const worn=ids=>ids.filter(id=>byId.get(id)?.slot!=='friend');
function clean(ids,xp){const have=new Set(unlocked(xp).map(i=>i.id)),slots=new Set(),out=[];for(const id of Array.isArray(ids)?ids:[]){const it=byId.get(id);if(!it||!have.has(id)||slots.has(it.slot)||it.slot!=='friend'&&worn(out).length>=MAX)continue;slots.add(it.slot);out.push(id)}return out}
function load(storage){try{const o=JSON.parse(storage.getItem(KEY)||'{}');return{equipped:Array.isArray(o.equipped)?o.equipped.filter(x=>typeof x==='string'):[],...(Array.isArray(o.seen)?{seen:o.seen.filter(x=>byId.has(x))}:{})}}catch{return{equipped:[]}}}
function save(storage,eq,seen=load(storage).seen){try{storage.setItem(KEY,JSON.stringify({equipped:eq,...(seen?{seen}:{})}));return true}catch{return false}}
// Tapping an item: take it off if worn; otherwise put it on, replacing the same slot, and drop the oldest if that would make three. A friend never pushes anything off.
function toggle(equipped,id,xp){const it=byId.get(id);if(!it||!(xp>=it.xp))return equipped.slice();if(equipped.includes(id))return equipped.filter(x=>x!==id);let out=equipped.filter(x=>byId.get(x)&&byId.get(x).slot!==it.slot);out.push(id);while(worn(out).length>MAX)out.splice(out.indexOf(worn(out)[0]),1);return out}
const img=n=>`<img src="${DIR}${n}.webp" alt="" draggable="false">`;
function html({mood='awake',equipped=[],label='Moss'}={}){
 const items=equipped.map(id=>byId.get(id)).filter(Boolean),has=items.some(i=>i.z==='held');
 const back=items.filter(i=>i.back).map(i=>`<span class="moss-l moss-back">${img(i.back)}</span>`).join('');
 const front=items.filter(i=>i.z==='front').map(i=>`<span class="moss-l moss-acc">${img(i.layer)}</span>`).join('');
 const held=items.filter(i=>i.z==='held').map(i=>`<span class="moss-l moss-acc">${img(i.layer)}</span>`).join('');
 const friend=items.filter(i=>i.z==='friend').map(i=>`<span class="moss-l moss-friend">${img(i.layer)}</span>`).join(''),fx=items.filter(i=>i.fx).map(i=>`<span class="moss-fx fx-${i.fx}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`).join('');
 return `<span class="moss" data-mood="${mood}" role="img" aria-label="${label}"><span class="moss-in">${back}<span class="moss-l moss-body">${img('body')}</span><span class="moss-l">${img('cheekL')}${img('cheekR')}</span><span class="moss-l moss-eyeL">${img('eyeL')}</span><span class="moss-l moss-eyeR">${img('eyeR')}</span><span class="moss-l moss-lids">${img('lids')}</span><span class="moss-l moss-closed">${img('closed')}</span><span class="moss-l">${img('mouth')}</span><span class="moss-l moss-sprout">${img('sprout')}</span>${front}${held}${has?`<span class="moss-l">${img('hands')}</span>`:''}${fx}</span>${friend}</span>`}
const css=`.moss{position:relative;display:block;width:100%;aspect-ratio:1000/1070;pointer-events:none}.moss-in{position:absolute;inset:0;display:block;transform-origin:50% 95%;animation:moss-breathe 4.2s ease-in-out infinite}.moss-l{position:absolute;inset:0;display:block}.moss-l img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;animation:none!important;filter:none!important}.moss-eyeL{transform-origin:36.3% 54.4%;animation:moss-eyeL 16.2s infinite}.moss-eyeR{transform-origin:62.2% 53.2%;animation:moss-eyeR 16.2s infinite}.moss-sprout{transform-origin:50.5% 24.3%;animation:moss-sway 6s ease-in-out infinite}.moss-lids,.moss-closed{visibility:hidden}.moss:is([data-mood=sleep],[data-mood=happy],[data-mood=drowsy]) :is(.moss-eyeL,.moss-eyeR){visibility:hidden}.moss:is([data-mood=sleep],[data-mood=happy]) .moss-closed,.moss[data-mood=drowsy] .moss-lids{visibility:visible}.moss[data-mood=drowsy] .moss-closed{visibility:visible;opacity:0;animation:moss-dozeon 9s linear infinite}.moss[data-mood=drowsy] .moss-lids{animation:moss-dozeoff 9s linear infinite}@keyframes moss-dozeon{0%,29.9%,33%,66.9%,86%,100%{opacity:0}30%,32.9%,67%,85.9%{opacity:1}}@keyframes moss-dozeoff{0%,29.9%,33%,66.9%,86%,100%{opacity:1}30%,32.9%,67%,85.9%{opacity:0}}.moss[data-mood=drowsy] .moss-in{animation:moss-drowse 9s ease-in-out infinite}@keyframes moss-drowse{0%,52%,100%{transform:none}84%{transform:translateY(.8%) rotate(2.4deg) scaleY(.98)}90%{transform:rotate(-.5deg) scaleY(1.006)}}.moss[data-mood=sleep] .moss-in{animation-duration:6s}.moss[data-mood=happy] .moss-in{animation:moss-hop 2.2s ease-in-out 1}.moss-friend{transform-origin:82% 98%;animation:moss-friend 3.4s ease-in-out infinite}.moss[data-mood=happy] .moss-friend{animation:moss-hop 2.2s ease-in-out .2s 1}@keyframes moss-friend{0%,100%{transform:none}50%{transform:scale(1.02,.97)}}.moss-fx{position:absolute;inset:0;pointer-events:none}.moss-fx i{position:absolute;width:3.2%;aspect-ratio:1;opacity:0;animation:fx-rise 5s ease-in-out infinite}.moss-fx i:nth-child(1){left:26%;top:70%}.moss-fx i:nth-child(2){left:52%;top:78%;animation-delay:1.3s}.moss-fx i:nth-child(3){left:14%;top:84%;animation-delay:2.6s}.moss-fx i:nth-child(4){left:64%;top:66%;animation-delay:3.7s}.fx-glow i{width:5%!important;background:radial-gradient(circle,#fff4d2 0 14%,#f3cd7e 34%,#eebd5f55 52%,#eebd5f00 72%)}.fx-petal i{width:6%!important;background:url(assets/companion/bits.webp) 66.67% 50%/400% 300% no-repeat;animation-name:fx-fall;top:60%!important}.fx-star i{width:5%!important;background:radial-gradient(circle,#fff4d2 0 14%,#f3cd7e 34%,#eebd5f55 52%,#eebd5f00 72%);animation-name:fx-twinkle}.fx-star i:nth-child(1){left:8%;top:14%}.fx-star i:nth-child(2){left:88%;top:10%}.fx-star i:nth-child(3){left:24%;top:4%}.fx-star i:nth-child(4){left:74%;top:3%}@keyframes fx-rise{0%{opacity:0;transform:none}25%,65%{opacity:1}100%{opacity:0;transform:translate(180%,-900%)}}@keyframes fx-fall{0%{opacity:0;transform:none}20%,70%{opacity:1}100%{opacity:0;transform:translate(260%,1100%) rotate(200deg)}}@keyframes fx-twinkle{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.2)}}@keyframes moss-breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.012)}}@keyframes moss-sway{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}@keyframes moss-hop{0%,100%{transform:none}35%{transform:translateY(-1.5%) rotate(-1.5deg) scaleY(1.012)}70%{transform:rotate(1deg) scaleY(.992)}}@keyframes moss-eyeR{0%,31%,36%,64%,69%,100%{transform:scaleY(1)}33.3%,66.6%{transform:scaleY(.08)}}@keyframes moss-eyeL{0%,31%,36%,64%,69%,93%,100%{transform:scaleY(1)}33.3%,66.6%,96.5%{transform:scaleY(.08)}}@keyframes moss-pop{0%{transform:scale(1)}40%{transform:scale(1.06)}100%{transform:scale(1)}}.moss.moss-pop{animation:moss-pop .45s ease-out}@media(prefers-reduced-motion:reduce){.moss,.moss *{animation:none!important}}.buddy-still .moss *{animation:none!important}`;
return {KEY,ITEMS,MAX,worn,byId,unlocked,next,clean,load,save,toggle,html,css,thumb:id=>THUMB+(byId.get(id)?.layer||id)+'.webp'};
});
