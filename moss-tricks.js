/* Training milestones teach Moss tricks. XP buys things; showing up teaches skills. Nothing here is stored: tricks come from the earned milestones. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MossTricks=factory()})(globalThis,function(){
'use strict';
const TRICKS=[
 {id:'twirl',name:'Settling leaves',ms:2600,burst:''},
 {id:'dance',name:'Slow waltz',ms:5400,burst:'waltz'},
 {id:'bounce',name:'Light leap',ms:2400,burst:''},
 {id:'blush',name:'Quiet glance',ms:3000,burst:''},
 {id:'roll',name:'Long stretch',ms:3200,burst:''},
 {id:'sneeze',name:'Cherry blossom',ms:4200,burst:'petal'},
 {id:'peek',name:'Hidden in moss',ms:3200,burst:''},
 {id:'fireflies',name:'Firefly call',ms:3800,burst:'glow'},
 {id:'float',name:'Deep breath',ms:5200,burst:'breath'},
 {id:'stars',name:'Starlight',ms:3800,burst:'star'}
];
/* Small everyday gestures he always knows, so taps vary from the first day. They are not milestones and are not listed anywhere. */
const EVERYDAY=[{id:'nod',ms:2600,burst:'m0'},{id:'wink',ms:2400,burst:'m1'},{id:'steps',name:'Little dance',ms:4000,burst:'waltz'}];
/* Each symbol belongs to one thing: heart = nod, spark = wink, note = dancing. Other movements have none, unless they have a look of their own (petals, fireflies, starlight, breath). */
const byId=new Map([...TRICKS,...EVERYDAY].map(t=>[t.id,t]));
/* Milestones are earned in order, so the number earned is the number of tricks learned. */
const learned=count=>TRICKS.slice(0,Math.max(0,count));
const forMilestone=index=>TRICKS[index]||null;
let last='';
function pick(count,random=Math.random){const pool=[...learned(count),...EVERYDAY].filter(t=>t.id!==last),t=pool[Math.floor(random()*pool.length)%pool.length];last=t.id;return t}
const timers=new WeakMap();
function play(host,id,still=false){const t=byId.get(id),moss=host?.querySelector?.('.moss');if(!t||!moss)return 0;
 clearTimeout(timers.get(moss));moss.querySelector('.moss-burst')?.remove();delete moss.dataset.trick;void moss.offsetWidth;
 const kind=t.burst||(still?'m0':''),burst=document.createElement('span');burst.className='moss-burst b-'+kind+(still?' is-still':'');burst.setAttribute('aria-hidden','true');burst.innerHTML='<i></i>'.repeat({light:6,glow:7,star:7,petal:6,breath:1,m0:1,m1:1,waltz:2}[kind]||0);moss.appendChild(burst);if(!still)moss.dataset.trick=id;timers.set(moss,setTimeout(()=>{burst.remove();delete moss.dataset.trick},t.ms)); return t.ms}
const S='.moss[data-trick][data-trick]';
/* Everything here is slow and small on purpose: weight shifts, breath and light. No squash and stretch, no symbols. Only slides, tilts and gentle scaling of the usual picture (a flat Moss that spins looks like paper, and drawing a round one glitched on her iPhone). */
const MOTE='radial-gradient(circle,#fff4d2 0 14%,#f3cd7e 34%,#eebd5f55 52%,#eebd5f00 72%)';
/* left, top, size, drift */
const spots=[[6,58,5,120],[90,52,4,-140],[14,30,3.4,160],[82,26,5.4,-90],[2,74,3,90],[94,70,3.6,-110],[48,10,3.2,60]];
const css=`${S} .moss-in,${S} .moss-friend{animation-iteration-count:1;animation-fill-mode:both;animation-timing-function:cubic-bezier(.45,.05,.4,1)}
${S}[data-trick=twirl]{--t:2.45s}${S}[data-trick=twirl] .moss-in{animation-name:mt-twirl;animation-duration:var(--t)}
${S}[data-trick=dance]{--t:5.25s}${S}[data-trick=dance] .moss-in{animation-name:mt-dance;animation-duration:var(--t)}
${S}[data-trick=bounce]{--t:2.25s}${S}[data-trick=bounce] .moss-in{animation-name:mt-bounce;animation-duration:var(--t)}
${S}[data-trick=blush]{--t:2.85s}${S}[data-trick=blush] .moss-in{animation-name:mt-blush;animation-duration:var(--t)}
${S}[data-trick=roll]{--t:3.05s}${S}[data-trick=roll] .moss-in{animation-name:mt-roll;animation-duration:var(--t)}
${S}[data-trick=sneeze]{--t:4.05s}${S}[data-trick=sneeze] .moss-in{animation-name:mt-sneeze;animation-duration:var(--t)}
${S}[data-trick=peek]{--t:3.05s}${S}[data-trick=peek] .moss-in{animation-name:mt-peek;animation-duration:var(--t)}
${S}[data-trick=fireflies]{--t:3.65s}${S}[data-trick=fireflies] .moss-in{animation-name:mt-fireflies;animation-duration:var(--t)}
${S}[data-trick=float]{--t:5.05s}${S}[data-trick=float] .moss-in{animation-name:mt-float;animation-duration:var(--t)}
${S}[data-trick=stars]{--t:3.65s}${S}[data-trick=stars] .moss-in{animation-name:mt-stars;animation-duration:var(--t)}
${S}[data-trick=wink]{--t:2.25s}${S}[data-trick=wink] .moss-in{animation-name:mt-wink;animation-duration:var(--t)}
${S}[data-trick=steps]{--t:3.85s}${S}[data-trick=steps] .moss-in{animation-name:mt-steps;animation-duration:var(--t);animation-timing-function:ease-in-out}
${S}[data-trick=nod]{--t:2.45s}${S}[data-trick=nod] .moss-in{animation-name:mt-nod;animation-duration:var(--t)}
${S} .moss-friend{animation-name:mt-friend;animation-duration:var(--t)}@keyframes mt-friend{0%,100%{transform:none}35%{transform:translateY(-1.5%) rotate(2.5deg)}70%{transform:rotate(-2deg)}}
/* Eyes: closed while he enjoys it, half closed when he is shy. */
${S}:is([data-trick=dance],[data-trick=roll],[data-trick=float],[data-trick=peek],[data-trick=nod]) .moss-closed,${S}[data-trick=blush]:not([data-mood=drowsy]) .moss-lids{animation:mt-show var(--t) linear both}
${S}:is([data-trick=dance],[data-trick=roll],[data-trick=float],[data-trick=peek],[data-trick=nod],[data-trick=blush]) :is(.moss-eyeL,.moss-eyeR){animation:mt-hide var(--t) linear both}
${S}[data-mood=drowsy]:is([data-trick=dance],[data-trick=roll],[data-trick=float],[data-trick=peek],[data-trick=nod]) .moss-lids{transform-origin:50% 54%;animation:mt-hide var(--t) linear both}
@keyframes mt-show{0%,20.9%{opacity:0}21%,85%{opacity:1}85.1%,100%{opacity:0}}@keyframes mt-hide{0%,17%{opacity:1;transform:none}20.9%{opacity:1;transform:scaleY(.16)}21%,85%{opacity:0;transform:scaleY(.16)}85.1%{opacity:1;transform:scaleY(.16)}89%,100%{opacity:1;transform:none}}
@keyframes mt-twirl{0%,100%{transform:none}16%{transform:rotate(-3.6deg)}32%{transform:rotate(3.2deg)}48%{transform:rotate(-2.4deg)}64%{transform:rotate(1.6deg)}80%{transform:rotate(-.7deg)}}
@keyframes mt-bounce{0%,100%{transform:none}20%{transform:translateY(.6%) scale(1.012,.97)}46%{transform:translateY(-10%) scale(.995,1.012)}56%{transform:translateY(-10.4%)}76%{transform:translateY(.5%) scale(1.01,.978)}}
@keyframes mt-blush{0%,100%{transform:none}28%,72%{transform:translateX(-1.6%) rotate(-4.5deg) scale(.985)}50%{transform:translateX(-1.9%) rotate(-5.2deg) scale(.983)}}
@keyframes mt-roll{0%,100%{transform:none}14%{transform:scale(1.01,.98)}44%{transform:scale(.982,1.055)}60%{transform:scale(.982,1.06) rotate(1.5deg)}82%{transform:scale(1.006,.988)}}
/* He looks up and watches the petals come down. */
@keyframes mt-sneeze{0%,100%{transform:none}22%{transform:rotate(-3.4deg) scaleY(1.012)}50%{transform:rotate(-1deg) scaleY(1.01)}78%{transform:rotate(3deg) scaleY(1.008)}}
@keyframes mt-peek{0%,100%{transform:none}30%,58%{transform:translateY(1%) scale(1.02,.88)}78%{transform:scale(.995,1.012)}}
@keyframes mt-fireflies{0%,100%{transform:none}25%{transform:rotate(-2deg)}50%{transform:rotate(2.2deg)}75%{transform:rotate(-1.4deg)}}
/* In, hold, and a longer breath out. The light behind him grows and fades with it. */
@keyframes mt-float{0%,100%{transform:none}36%{transform:translateY(-1.2%) scale(1.03,1.05)}48%{transform:translateY(-1.2%) scale(1.032,1.052)}88%{transform:scale(1.004,.975)}}
@keyframes mt-stars{0%,100%{transform:none}30%,74%{transform:translateY(-1%) rotate(-2.6deg) scaleY(1.012)}}
/* Four side steps, two small hops, then a lean to finish. The whole picture moves; his feet never come apart from him. */
@keyframes mt-steps{0%,100%{transform:none}7%,31%{transform:translate(-4%,.3%) rotate(-6.5deg)}13%,25%,37%{transform:translateY(-2.4%)}19%,43%{transform:translate(4%,.3%) rotate(6.5deg)}50%{transform:translateY(.6%) scale(1.012,.968)}57%{transform:translateY(-8%) rotate(-4deg)}64%{transform:translateY(.6%) scale(1.012,.968)}71%{transform:translateY(-8%) rotate(4deg)}78%{transform:translateY(.6%) scale(1.012,.97)}85%,93%{transform:translate(2.6%,0) rotate(6deg)}}
@keyframes mt-nod{0%,100%{transform:none}20%,50%{transform:translateY(2.2%) scale(1.012,.95)}35%{transform:translateY(-.8%) scale(.998,1.008)}66%{transform:translateY(-.4%)}}
/* One eye closes, the other stays open, with a small lean towards the spark. */
@keyframes mt-wink{0%,100%{transform:none}30%,62%{transform:rotate(-3.6deg) translateY(-.4%)}}
${S}[data-trick=wink] .moss-closed{clip-path:inset(0 50% 0 0);animation:mt-winkon var(--t) linear both}${S}[data-trick=wink] .moss-eyeL{animation:mt-winkoff var(--t) linear both}${S}[data-trick=wink] .moss-eyeR{animation:none}
${S}[data-mood=drowsy][data-trick=wink] .moss-closed{animation:none;opacity:1}${S}[data-mood=drowsy][data-trick=wink] .moss-lids{animation:none;clip-path:inset(0 0 0 50%)}
@keyframes mt-winkon{0%,27.9%{opacity:0}28%,60%{opacity:1}60.1%,100%{opacity:0}}@keyframes mt-winkoff{0%,23%{opacity:1;transform:none}27.9%{opacity:1;transform:scaleY(.16)}28%,60%{opacity:0;transform:scaleY(.16)}60.1%{opacity:1;transform:scaleY(.16)}65%,100%{opacity:1;transform:none}}
/* The dance is a slow waltz: sway one way, sway the other, rise a little, then a small bow. */
@keyframes mt-dance{0%,100%{transform:none}10%{transform:translate(-2.6%,.2%) rotate(-4.2deg)}20%{transform:translateY(-1.4%)}30%{transform:translate(2.6%,.2%) rotate(4.2deg)}40%{transform:translateY(-1.4%)}50%{transform:translate(-2.6%,.2%) rotate(-4.6deg)}60%{transform:translateY(-1.2%) rotate(0)}70%{transform:translate(1%,-4.6%) rotate(2.4deg)}80%{transform:translateY(.2%) scale(1.004,.988)}89%{transform:translateY(.9%) rotate(-1.4deg) scale(1.01,.955)}}
@keyframes mt-sprout{0%,20%,40%,60%,80%,100%{transform:none}14%,54%{transform:rotate(6deg)}34%,72%{transform:rotate(-6deg)}91%{transform:rotate(4deg)}}
${S}[data-trick=dance] .moss-sprout{animation:mt-sprout var(--t) ease-in-out both}

/* Light: small warm motes that drift, fade and never spin. */
.moss-burst{position:absolute;inset:-12%;z-index:3;pointer-events:none}.moss-burst i{position:absolute;aspect-ratio:1;opacity:0;background:${MOTE};animation:mt-mote calc(var(--t,2.4s)*.62) ease-in-out both}
${spots.map(([x,y,w,dx],i)=>`.moss-burst i:nth-child(${i+1}){left:${x}%;top:${y}%;width:calc(${w}%*var(--k,1));--dx:${dx}%;animation-delay:calc(var(--t,2.4s)*${(i*.055).toFixed(3)})}`).join('')}
@keyframes mt-mote{0%{opacity:0;transform:none}30%{opacity:.9}65%{opacity:.7}100%{opacity:0;transform:translate(var(--dx),-520%)}}
#bloomCompanion .moss-burst{--k:1.35}#bloomCompanion .moss-burst:is(.b-m0,.b-m1,.b-waltz){--k:1.75}
.b-glow i{animation-name:mt-glow}@keyframes mt-glow{0%,100%{opacity:0;transform:none}22%{opacity:.95}45%{opacity:.25;transform:translate(var(--dx),-160%)}70%{opacity:.9;transform:translate(calc(var(--dx)*-.6),-300%)}}
.b-star i{animation-name:mt-fall}@keyframes mt-fall{0%{opacity:0;transform:translate(var(--dx),-600%)}35%{opacity:.95}100%{opacity:0;transform:translateY(120%)}}
.moss-burst.b-petal i{width:7%;top:-8%;background:url(assets/companion/bits.webp) 66.67% 50%/400% 300% no-repeat;animation-name:mt-petal}
${[[8,0],[72,.12],[34,.2],[90,.3],[18,.36],[58,.42]].map(([x,d],i)=>`.moss-burst.b-petal i:nth-child(${i+1}){left:${x}%;animation-delay:calc(var(--t,2.4s)*${d})}`).join('')}.moss-burst.b-petal i:nth-child(3n){width:5.5%}
@keyframes mt-petal{0%{opacity:0;transform:rotate(-30deg)}14%{opacity:.95}30%{transform:translate(110%,330%) rotate(28deg)}52%{transform:translate(-10%,650%) rotate(-24deg)}76%{opacity:.9;transform:translate(100%,1010%) rotate(22deg)}100%{opacity:0;transform:translate(40%,1330%) rotate(-10deg)}}
.moss-burst.b-breath{z-index:-1}.moss-burst.b-breath i{left:-6%;top:-6%;width:112%;background:radial-gradient(closest-side,#f3d28a66,#f3d28a22 62%,#f3d28a00);animation:mt-breath var(--t,2.4s) ease-in-out both}@keyframes mt-breath{0%{opacity:0;transform:scale(.72)}36%,48%{opacity:1;transform:scale(1.04)}90%,100%{opacity:0;transform:scale(.76)}}
.moss-burst:is(.b-m0,.b-m1,.b-waltz) i{left:calc(15% - 15%*var(--k,1));top:13%;width:calc(15%*var(--k,1));background:url(assets/companion/marks-v2.webp) 0 0/300% 100% no-repeat;animation:mt-mark var(--t,2.4s) ease-in-out both}.moss-burst.b-m1 i{background-position:50% 0;animation-duration:calc(var(--t,2.4s)*.7);animation-delay:calc(var(--t,2.4s)*.24)}.moss-burst.b-waltz i{background-position:100% 0}
.moss-burst.b-waltz i{animation-duration:calc(var(--t,2.4s)*.46);animation-delay:calc(var(--t,2.4s)*.06)}.moss-burst.b-waltz i:nth-child(2){left:84%;top:12%;animation-delay:calc(var(--t,2.4s)*.48)}
@keyframes mt-mark{0%{opacity:0;transform:translateY(24%) scale(.8)}14%{opacity:1;transform:none}76%{opacity:1}100%{opacity:0;transform:translateY(-34%)}}
.moss-burst.is-still i{animation:mt-still 2s ease both}@keyframes mt-still{0%,100%{opacity:0}30%,70%{opacity:.85}}
@media(prefers-reduced-motion:reduce){.moss .moss-burst i{animation:mt-still 2s ease both!important}}`;
return {TRICKS,byId,learned,forMilestone,pick,play,css};
});
