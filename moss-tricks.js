/* Training milestones teach Moss tricks. XP buys things; showing up teaches skills. Nothing here is stored: tricks come from the earned milestones. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MossTricks=factory()})(globalThis,function(){
'use strict';
const TRICKS=[
 {id:'twirl',name:'Happy wiggle',ms:1800,burst:'leaf'},
 {id:'dance',name:'Little dance',ms:3900,burst:'note'},
 {id:'bounce',name:'Big bounce',ms:1700,burst:'leaf'},
 {id:'blush',name:'Shy blush',ms:2200,burst:'heart'},
 {id:'roll',name:'Big stretch',ms:2100,burst:'leaf'},
 {id:'sneeze',name:'Flower sneeze',ms:1700,burst:'petal'},
 {id:'peek',name:'Peekaboo',ms:2300,burst:'heart'},
 {id:'fireflies',name:'Firefly call',ms:2800,burst:'glow'},
 {id:'float',name:'Cloud float',ms:3000,burst:'puff'},
 {id:'stars',name:'Star shower',ms:2800,burst:'star'}
];
const byId=new Map(TRICKS.map(t=>[t.id,t]));
/* Milestones are earned in order, so the number earned is the number of tricks learned. */
const learned=count=>TRICKS.slice(0,Math.max(0,count));
const forMilestone=index=>TRICKS[index]||null;
let last='';
function pick(count,random=Math.random){const have=learned(count);if(!have.length)return null;const pool=have.length>1?have.filter(t=>t.id!==last):have;const t=pool[Math.floor(random()*pool.length)%pool.length];last=t.id;return t}
const timers=new WeakMap();
/* For the dance his feet and ears are separate pieces, so he can step while the rest of him sways. They sit over the usual picture and go away afterwards. */
const DIR='assets/companion/layers/part_',PARTS=['footL','footR','back','earL','earR','core','joy'];let ready=null,loaded=false;
function preload(){if(ready||typeof Image==='undefined')return ready;return ready=Promise.all(PARTS.map(n=>{const i=new Image();i.src=DIR+n+'.webp';return i.decode()})).then(()=>loaded=true,()=>{ready=null;return false})}
function loosen(moss){const inner=moss.querySelector('.moss-in'),body=moss.querySelector('.moss-body');if(!inner||!body)return;
 const part=n=>{const s=document.createElement('span');s.className='moss-l moss-part p-'+n;s.innerHTML='<img src="'+DIR+n+'.webp" alt="" draggable="false">';return s};
 inner.before(part('footL'),part('footR'));body.before(part('back'),part('earL'),part('earR'),part('core'));inner.querySelector('.moss-eyeR')?.after(part('joy'));moss.classList.add('is-loose')}
function tighten(moss){moss.querySelectorAll('.moss-part').forEach(e=>e.remove());moss.classList.remove('is-loose')}
function play(host,id,still=false){const t=byId.get(id),moss=host?.querySelector?.('.moss');if(!t||!moss)return 0;
 clearTimeout(timers.get(moss));moss.querySelector('.moss-burst')?.remove();delete moss.dataset.trick;tighten(moss);void moss.offsetWidth;
 const burst=document.createElement('span');burst.className='moss-burst b-'+t.burst+(still?' is-still':'');burst.setAttribute('aria-hidden','true');burst.innerHTML='<i></i>'.repeat(9);const go=()=>{if(!moss.isConnected)return;moss.appendChild(burst);if(!still)moss.dataset.trick=id;timers.set(moss,setTimeout(()=>{burst.remove();delete moss.dataset.trick;tighten(moss)},t.ms))};const token=(moss.mossPlay=(moss.mossPlay||0)+1);
 if(id==='dance'&&!still&&loaded){loosen(moss);go()}else if(id==='dance'&&!still)Promise.race([preload(),new Promise(r=>setTimeout(r,500,false))]).then(ok=>{if(moss.mossPlay!==token)return;if(ok)loosen(moss);go()});else go();
 return t.ms}
const S='.moss[data-trick][data-trick]';
const spots=[[8,70],[20,38],[34,18],[50,8],[66,18],[80,38],[92,70],[0,46],[100,46]];
const css=`${S} .moss-in{animation-iteration-count:1;animation-fill-mode:both;animation-timing-function:ease-in-out}
${S}[data-trick=twirl] .moss-in{animation-name:mt-twirl;animation-duration:1.7s}
${S}[data-trick=dance] .moss-in{animation-name:mt-dance;animation-duration:3.6s}
.moss.is-loose .moss-body{visibility:hidden}.p-footL{transform-origin:37% 94%}.p-footR{transform-origin:62% 94%}.p-earL{transform-origin:21.4% 40.8%}.p-earR{transform-origin:78.6% 40.8%}
${S}[data-trick=dance] .p-footL{animation:mt-footL 3.6s ease-in-out both}${S}[data-trick=dance] .p-footR{animation:mt-footR 3.6s ease-in-out both}
${S}[data-trick=dance] .p-earL{animation:mt-earL .45s ease-in-out 8}${S}[data-trick=dance] .p-earR{animation:mt-earR .45s ease-in-out 8}
${S}[data-trick=dance] .moss-sprout{animation:mt-sprout .9s ease-in-out 4}
${S}[data-trick=dance] .moss-eyeL,${S}[data-trick=dance] .moss-eyeR{animation:mt-eyes 3.6s linear both;transform:none}
${S}[data-trick=dance] .p-joy{animation:mt-joy 3.6s linear both}.p-joy{opacity:0}
${S}[data-trick=dance] .moss-friend{animation:mt-friend .9s ease-in-out 4}
${S}[data-trick=bounce] .moss-in{animation-name:mt-bounce;animation-duration:1.6s}
${S}[data-trick=blush] .moss-in{animation-name:mt-blush;animation-duration:2.1s}
${S}[data-trick=roll] .moss-in{animation-name:mt-roll;animation-duration:2s}
${S}[data-trick=sneeze] .moss-in{animation-name:mt-sneeze;animation-duration:1.6s}
${S}[data-trick=peek] .moss-in{animation-name:mt-peek;animation-duration:2.2s}
${S}[data-trick=fireflies] .moss-in{animation-name:mt-sway;animation-duration:2.7s}
${S}[data-trick=float] .moss-in{animation-name:mt-float;animation-duration:2.9s}
${S}[data-trick=stars] .moss-in{animation-name:mt-stars;animation-duration:2.7s}
/* Only slides, tilts and stretches of the usual picture. No spins or flips: a flat Moss looks like paper, and drawing a round one glitched on her iPhone. */
@keyframes mt-twirl{0%,100%{transform:none}14%{transform:scale(1.06,.88)}32%{transform:translateY(-12%) rotate(-7deg)}46%{transform:translateY(-12%) rotate(7deg)}60%{transform:translateY(-9%) rotate(-5deg)}76%{transform:scale(1.07,.88)}90%{transform:scale(.99,1.03)}}
/* His little friend hops along with every trick. */
.moss[data-trick] .moss-friend{transform-origin:82% 96%;animation:mt-friend .7s ease-in-out .25s 2}
@keyframes mt-friend{0%,100%{transform:none}20%{transform:scale(1.05,.9)}50%{transform:translateY(-7%) rotate(3deg)}80%{transform:scale(1.04,.93)}}
/* Eight beats: step, step, step, step, hop, hop, kick and hold. */
@keyframes mt-dance{0%,100%{transform:none}6%,31%{transform:translate(-3.5%,.6%) rotate(-6deg) scale(1.03,.96)}12.5%,25%,37.5%,49%{transform:translateY(-2%) scale(.99,1.025)}18.5%,43.5%{transform:translate(3.5%,.6%) rotate(6deg) scale(1.03,.96)}54%{transform:translateY(1%) scale(1.06,.91)}60%{transform:translateY(-10%) rotate(-5deg) scale(.98,1.04)}66%{transform:translateY(1%) scale(1.06,.91)}72%{transform:translateY(-10%) rotate(5deg) scale(.98,1.04)}78%{transform:translateY(1%) scale(1.05,.93)}84%,93%{transform:translate(3%,-1.5%) rotate(8deg) scale(1,1.01)}88.5%{transform:translate(3%,-.6%) rotate(6.5deg) scale(1.01,.99)}}
@keyframes mt-footL{0%,12.5%,25%,37.5%,54%,66%,78%,100%{transform:none}18.5%,43.5%{transform:translate(1%,-4.5%) rotate(14deg)}60%{transform:translate(-1%,-9%) rotate(16deg)}72%{transform:translate(0,-9%) rotate(12deg)}84%,93%{transform:translate(-6%,-2.5%) rotate(26deg)}88.5%{transform:translate(-6.5%,-1.2%) rotate(18deg)}}
@keyframes mt-footR{0%,12.5%,25%,37.5%,49%,54%,66%,78%,100%{transform:none}6%,31%{transform:translate(-1%,-4.5%) rotate(-14deg)}60%{transform:translate(0,-9%) rotate(-12deg)}72%{transform:translate(1%,-9%) rotate(-16deg)}}
@keyframes mt-earL{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-6deg)}}@keyframes mt-earR{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes mt-sprout{0%,100%{transform:none}25%{transform:rotate(9deg)}75%{transform:rotate(-9deg)}}
@keyframes mt-eyes{0%,51%,95%,100%{opacity:1}52%,94%{opacity:0}}@keyframes mt-joy{0%,51%,95%,100%{opacity:0}52%,94%{opacity:1}}
@keyframes mt-bounce{0%,100%{transform:none}14%{transform:scale(1.08,.8)}38%{transform:translateY(-12%) scale(.96,1.05)}60%{transform:scale(1.1,.82)}76%{transform:translateY(-12%)}90%{transform:scale(1.04,.93)}}
@keyframes mt-blush{0%,100%{transform:none}25%,75%{transform:rotate(-5deg) scale(.95)}35%,55%{transform:rotate(-5deg) scale(.95) translateX(-2%)}45%,65%{transform:rotate(-5deg) scale(.95) translateX(2%)}}
@keyframes mt-roll{0%,100%{transform:none}18%{transform:scale(1.08,.84)}42%,62%{transform:scale(.93,1.15)}52%{transform:scale(.93,1.15) rotate(3deg)}80%{transform:scale(1.05,.93)}}
@keyframes mt-sneeze{0%,100%{transform:none}30%{transform:rotate(-9deg) scaleY(1.06)}44%{transform:rotate(-11deg) scaleY(1.08)}52%{transform:rotate(10deg) scale(1.08,.86)}66%{transform:rotate(-3deg)}}
@keyframes mt-peek{0%,100%{transform:none}20%,58%{transform:scale(1.06,.3)}66%{transform:scale(.92,1.16)}78%{transform:scale(1.04,.95)}}
@keyframes mt-sway{0%,100%{transform:none}25%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}75%{transform:rotate(-3deg)}}
@keyframes mt-float{0%,100%{transform:none}25%{transform:translateY(-10%) rotate(-3deg)}50%{transform:translateY(-13%) rotate(3deg)}75%{transform:translateY(-10%) rotate(-2deg)}}
@keyframes mt-stars{0%,100%{transform:none}20%{transform:scale(.96,.92)}35%,70%{transform:translateY(-7%) scale(1.03)}}
#bloomCompanion .moss{transition:transform .25s ease}#bloomCompanion .moss[data-trick]{transform:translateY(20%) scale(1.2)}
#bloomCompanion .moss-burst i{width:19%}#bloomCompanion .b-glow i{width:9%}
.moss-burst{position:absolute;inset:-12%;container-type:inline-size;z-index:3;pointer-events:none}.moss-burst i{position:absolute;width:15%;aspect-ratio:1;opacity:0;animation:mt-out 1.5s ease-out both}
${spots.map(([x,y],i)=>`.moss-burst i:nth-child(${i+1}){left:${x-4}%;top:${y-4}%;--dx:${Math.round((x-50)*.9)}%;--dy:${Math.round((y-70)*.9)}%;animation-delay:${(.25+(i*5%9)*.09).toFixed(2)}s}`).join('')}
@keyframes mt-out{0%{opacity:0;transform:scale(.3)}25%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
/* Leaves and petals are tossed up, then rock from side to side on the way down like real ones. */
@keyframes mt-flutter{0%{opacity:0;transform:translateY(40%) rotate(var(--r)) scale(.4)}18%{opacity:1}35%{transform:translate(calc(var(--dx)*.7),-70%) rotate(calc(var(--r) + 38deg))}58%{transform:translate(calc(var(--dx)*1.15),-15%) rotate(calc(var(--r) - 24deg))}78%{opacity:1;transform:translate(calc(var(--dx)*.95),55%) rotate(calc(var(--r) + 26deg))}100%{opacity:0;transform:translate(calc(var(--dx)*1.2),130%) rotate(calc(var(--r) - 14deg))}}
/* Notes stay upright and sway as they rise. */
@keyframes mt-note{0%{opacity:0;transform:translateY(30%) rotate(-8deg) scale(.5)}16%{opacity:1;transform:translate(0,0) rotate(7deg)}45%{transform:translate(22%,-65%) rotate(-7deg)}75%{opacity:1;transform:translate(-14%,-130%) rotate(7deg)}100%{opacity:0;transform:translate(8%,-185%) rotate(-4deg)}}
.b-leaf i,.b-petal i,.b-heart i,.b-star i,.b-note i{background:url(assets/companion/bits.webp) 0 0/400% 300% no-repeat}.b-leaf i,.b-petal i{animation-name:mt-flutter;animation-duration:1.55s}
.moss-burst i:nth-child(1){--r:-35deg}.moss-burst i:nth-child(2){--r:20deg}.moss-burst i:nth-child(3){--r:-10deg}.moss-burst i:nth-child(4){--r:45deg}.moss-burst i:nth-child(5){--r:-50deg}.moss-burst i:nth-child(6){--r:10deg}.moss-burst i:nth-child(7){--r:30deg}.moss-burst i:nth-child(8){--r:-20deg}.moss-burst i:nth-child(9){--r:55deg}
.b-leaf i:nth-child(4n+1){background-position:0.00% 0%}.b-leaf i:nth-child(4n+2){background-position:33.33% 0%}.b-leaf i:nth-child(4n+3){background-position:100.00% 0%}.b-leaf i:nth-child(4n+4){background-position:66.67% 0%}.b-petal i:nth-child(3n+1){background-position:66.67% 50%}.b-petal i:nth-child(3n+2){background-position:66.67% 50%}.b-petal i:nth-child(3n+3){background-position:100.00% 50%}
.b-heart i{background-position:66.67% 100%}
.b-star i{background-position:100.00% 100%}
.b-glow i{width:6%;border-radius:50%;background:#ffe59a;box-shadow:0 0 8px 3px #ffd76699;animation:mt-glow 2.5s ease-in-out both}
@keyframes mt-glow{0%,100%{opacity:0}20%,70%{opacity:1}45%{opacity:.35;transform:translate(60%,-70%)}80%{transform:translate(-40%,-130%)}}
.b-puff i{background:#f5f7f6;border-radius:50%;opacity:0;animation-duration:2.4s}.b-note i{width:17%;animation:mt-note 1.7s ease-in-out both}.b-note i:nth-child(n+7){display:none}.b-note i:nth-child(2n+1){background-position:0.00% 100%}.b-note i:nth-child(2n+2){background-position:33.33% 100%}.b-note i:nth-child(1){left:1%;top:42%;animation-delay:0.10s}.b-note i:nth-child(2){left:82%;top:40%;animation-delay:0.52s}.b-note i:nth-child(3){left:11%;top:40%;animation-delay:0.94s}.b-note i:nth-child(4){left:72%;top:38%;animation-delay:1.36s}.b-note i:nth-child(5){left:0%;top:44%;animation-delay:1.78s}.b-note i:nth-child(6){left:83%;top:42%;animation-delay:2.20s}
.moss-burst.is-still i{animation:mt-still 1.6s ease both}@keyframes mt-still{0%,100%{opacity:0}30%,70%{opacity:1}}
@media(prefers-reduced-motion:reduce){.moss .moss-burst i{animation:mt-still 1.6s ease both!important}}`;
if(typeof document!=='undefined')setTimeout(preload,1500);
return {TRICKS,byId,learned,forMilestone,pick,play,preload,css};
});
