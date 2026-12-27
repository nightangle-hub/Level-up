/* Training milestones teach Moss tricks. XP buys things; showing up teaches skills. Nothing here is stored: tricks come from the earned milestones. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MossTricks=factory()})(globalThis,function(){
'use strict';
const TRICKS=[
 {id:'twirl',name:'Twirl',ms:2200,burst:'leaf'},
 {id:'dance',name:'Little dance',ms:2200,burst:'note'},
 {id:'bounce',name:'Big bounce',ms:1700,burst:'leaf'},
 {id:'blush',name:'Shy blush',ms:2200,burst:'heart'},
 {id:'roll',name:'Forward roll',ms:2050,burst:'leaf'},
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
const timers=new WeakMap(),stopTurn=new WeakMap();
/* Real turns for a round Moss (moss-turn.js). A small wind up, once all the way round, then a soft settle. */
const ease=x=>x*x*(3-2*x),FULL=Math.PI*2;
const TURNS={twirl:{ms:2050,at:t=>t<.05?0:t<.17?-.28*ease((t-.05)/.12):t<.76?-.28+(FULL+.38)*ease((t-.17)/.59):t<.9?FULL+.1*(1-ease((t-.76)/.14)):FULL},
 dance:{ms:2050,at:t=>.8*Math.sin((t-.06)/.86*FULL*1.5)*ease(Math.max(0,Math.min(1,(t-.06)*8,(.92-t)*8)))},
 roll:{ms:1950,roll:true,at:t=>t<.06?0:t<.2?-.22*ease((t-.06)/.14):t<.8?-.22+(FULL+.34)*ease((t-.2)/.6):t<.91?FULL+.12*(1-ease((t-.8)/.11)):FULL}};
function play(host,id,still=false){const t=byId.get(id),moss=host?.querySelector?.('.moss');if(!t||!moss)return 0;
 clearTimeout(timers.get(moss));moss.querySelector('.moss-burst')?.remove();delete moss.dataset.trick;moss.removeAttribute('data-round');void moss.offsetWidth;
 const burst=document.createElement('span');burst.className='moss-burst b-'+t.burst+(still?' is-still':'');burst.setAttribute('aria-hidden','true');burst.innerHTML='<i></i>'.repeat(9);moss.appendChild(burst);if(!still){moss.dataset.trick=id;stopTurn.get(moss)?.();const turn=globalThis.MossTurn,path=TURNS[id];if(turn&&path)stopTurn.set(moss,turn.play(moss,id,path)||(()=>{}));moss.toggleAttribute('data-round',moss.classList.contains('is-turning'))}
 timers.set(moss,setTimeout(()=>{burst.remove();delete moss.dataset.trick;moss.removeAttribute('data-round')},t.ms));return t.ms}
/* Get the turning tricks he knows ready in the background. */
function rehearse(host,count){const moss=host?.querySelector?.('.moss');if(moss&&globalThis.MossTurn)for(const t of learned(count))if(TURNS[t.id])MossTurn.prepare(moss,t.id,TURNS[t.id])}
const S='.moss[data-trick][data-trick]';
const spots=[[8,70],[20,38],[34,18],[50,8],[66,18],[80,38],[92,70],[0,46],[100,46]];
const css=`${S} .moss-in{animation-iteration-count:1;animation-fill-mode:both;animation-timing-function:ease-in-out}
${S}[data-trick=twirl] .moss-in{animation-name:mt-twirl;animation-duration:2.1s}
${S}[data-trick=dance] .moss-in{animation-name:mt-dance;animation-duration:2.1s}
${S}[data-trick=bounce] .moss-in{animation-name:mt-bounce;animation-duration:1.6s}
${S}[data-trick=blush] .moss-in{animation-name:mt-blush;animation-duration:2.1s}
${S}[data-trick=roll] .moss-in{animation-name:mt-roll;animation-duration:1.4s;transform-origin:50% 58%}
${S}[data-trick=sneeze] .moss-in{animation-name:mt-sneeze;animation-duration:1.6s}
${S}[data-trick=peek] .moss-in{animation-name:mt-peek;animation-duration:2.2s}
${S}[data-trick=fireflies] .moss-in{animation-name:mt-sway;animation-duration:2.7s}
${S}[data-trick=float] .moss-in{animation-name:mt-float;animation-duration:2.9s}
${S}[data-trick=stars] .moss-in{animation-name:mt-stars;animation-duration:2.7s}
/* Flat flips are only the spare, for when the turning pictures have not loaded. */
@keyframes mt-twirl{0%,100%{transform:translateY(0) scale(1,1)}10%{transform:translateY(0) scale(1.06,.88)}20%{transform:translateY(-12%) scale(1,1)}32%{transform:translateY(-14%) scale(-1,1)}44%{transform:translateY(-14%) scale(1,1)}56%{transform:translateY(-14%) scale(-1,1)}68%{transform:translateY(-12%) scale(1,1)}80%{transform:translateY(0) scale(1.08,.86)}90%{transform:translateY(-3%) scale(.98,1.03)}}
.moss[data-round][data-trick][data-trick][data-trick=twirl] .moss-in{animation-name:mt-turn}
@keyframes mt-turn{0%,100%{transform:none}13%{transform:scale(1.05,.9)}26%{transform:translateY(-7%) scale(.98,1.03)}60%{transform:translateY(-7%)}78%{transform:scale(1.07,.88)}90%{transform:translateY(-2%) scale(.99,1.02)}}
/* His little friend hops along with every trick. */
.moss[data-trick] .moss-friend{transform-origin:82% 96%;animation:mt-friend .7s ease-in-out .25s 2}
@keyframes mt-friend{0%,100%{transform:none}20%{transform:scale(1.05,.9)}50%{transform:translateY(-7%) rotate(3deg)}80%{transform:scale(1.04,.93)}}
.moss[data-round][data-trick][data-trick][data-trick=roll] .moss-in{animation-name:mt-tumble;animation-duration:1.95s;transform-origin:50% 95%}
@keyframes mt-tumble{0%,100%{transform:none}14%{transform:scale(1.06,.88)}30%{transform:translateY(-9%)}50%{transform:translateY(-15%)}68%{transform:translateY(-9%)}81%{transform:scale(1.08,.87)}91%{transform:translateY(-2%) scale(.99,1.02)}}
@keyframes mt-dance{0%,100%{transform:none}12%,44%,76%{transform:translateX(-7%) rotate(-8deg)}28%,60%,90%{transform:translateX(7%) rotate(8deg)}}
@keyframes mt-bounce{0%,100%{transform:none}14%{transform:scale(1.08,.8)}38%{transform:translateY(-12%) scale(.96,1.05)}60%{transform:scale(1.1,.82)}76%{transform:translateY(-12%)}90%{transform:scale(1.04,.93)}}
@keyframes mt-blush{0%,100%{transform:none}25%,75%{transform:rotate(-5deg) scale(.95)}35%,55%{transform:rotate(-5deg) scale(.95) translateX(-2%)}45%,65%{transform:rotate(-5deg) scale(.95) translateX(2%)}}
@keyframes mt-roll{0%,100%{transform:none}15%{transform:scale(1.04,.88)}80%{transform:translateY(-4%) rotate(360deg)}90%{transform:rotate(360deg) scale(1.05,.92)}}
@keyframes mt-sneeze{0%,100%{transform:none}30%{transform:rotate(-9deg) scaleY(1.06)}44%{transform:rotate(-11deg) scaleY(1.08)}52%{transform:rotate(10deg) scale(1.08,.86)}66%{transform:rotate(-3deg)}}
@keyframes mt-peek{0%,100%{transform:none}20%,58%{transform:scale(1.06,.3)}66%{transform:scale(.92,1.16)}78%{transform:scale(1.04,.95)}}
@keyframes mt-sway{0%,100%{transform:none}25%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}75%{transform:rotate(-3deg)}}
@keyframes mt-float{0%,100%{transform:none}25%{transform:translateY(-10%) rotate(-3deg)}50%{transform:translateY(-13%) rotate(3deg)}75%{transform:translateY(-10%) rotate(-2deg)}}
@keyframes mt-stars{0%,100%{transform:none}20%{transform:scale(.96,.92)}35%,70%{transform:translateY(-7%) scale(1.03)}}
#bloomCompanion .moss{transition:transform .25s ease}#bloomCompanion .moss[data-trick]{transform:translateY(20%) scale(1.2)}
#bloomCompanion .moss-burst i{width:14%}#bloomCompanion .b-glow i{width:9%}
.moss-burst{position:absolute;inset:-12%;container-type:inline-size;z-index:3;pointer-events:none}.moss-burst i{position:absolute;width:9%;aspect-ratio:1;opacity:0;animation:mt-out 1.5s ease-out both}
${spots.map(([x,y],i)=>`.moss-burst i:nth-child(${i+1}){left:${x-4}%;top:${y-4}%;--dx:${Math.round((x-50)*.9)}%;--dy:${Math.round((y-70)*.9)}%;animation-delay:${(.25+(i*5%9)*.09).toFixed(2)}s}`).join('')}
@keyframes mt-out{0%{opacity:0;transform:scale(.3)}25%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(80deg) scale(1)}}
.b-leaf i{background:#a9c47a;border-radius:85% 10%}.b-petal i{background:#f3b6bd;border-radius:80% 15%}.b-petal i:nth-child(3n){background:#fbe3dc}
.b-heart i{background:#e58f86;clip-path:polygon(50% 92%,8% 48%,4% 26%,18% 10%,36% 11%,50% 28%,64% 11%,82% 10%,96% 26%,92% 48%)}
.b-star i{background:#f2c869;clip-path:polygon(50% 0,63% 36%,100% 38%,70% 60%,81% 96%,50% 75%,19% 96%,30% 60%,0 38%,37% 36%)}
.b-glow i{width:6%;border-radius:50%;background:#ffe59a;box-shadow:0 0 8px 3px #ffd76699;animation:mt-glow 2.5s ease-in-out both}
@keyframes mt-glow{0%,100%{opacity:0}20%,70%{opacity:1}45%{opacity:.35;transform:translate(60%,-70%)}80%{transform:translate(-40%,-130%)}}
.b-puff i{background:#f5f7f6;border-radius:50%;opacity:0;animation-duration:2.4s}.b-note i{background:none;color:#e2b062}.b-note i::before{content:"\\266A";font:700 14cqw/1 Georgia,serif}
.moss-burst.is-still i{animation:mt-still 1.6s ease both}@keyframes mt-still{0%,100%{opacity:0}30%,70%{opacity:1}}
@media(prefers-reduced-motion:reduce){.moss .moss-burst i{animation:mt-still 1.6s ease both!important}}`;
return {TRICKS,byId,learned,forMilestone,pick,play,rehearse,css};
});
