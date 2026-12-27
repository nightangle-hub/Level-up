/* Moss scenes: painted places that unlock with XP and sit softly behind the Today page. */
(function(){
const KEY='raikiba-scene-v1';
const ITEMS=[['s07','Firefly footbridge',150],['s08','Little herb terrace',350],['s09','Seashell inlet',550],['s10','Autumn picnic',800],['s11','Snowdrop path',1100],['s12','Quiet station',1400],['s14','Aurora cove',1800],['r02','Glowmoss hollow',2200],['r05','Tidewind meadow',2700],['r03','Cotton cloud stairs',3200],['m03','Maple lantern walk',3800],['m07','The waking woodland',4400],['r01','Lantern moon creek',5100],['m06','Festival of little lights',5800],['m04','Crystal spring',6600],['m08','Drifting cloud harbour',7500],['m02','Floating tea house',8500],['m09','Moonlit paper garden',9500],['r04','Harbour of paper boats',10500],['r06','Starlit tea garden',11000]].map(([id,name,xp])=>({id,name,xp}));
const byId=id=>ITEMS.find(i=>i.id===id)||null;
function choice(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}').choice;return v==='none'||byId(v)?v:'auto'}catch(e){return 'auto'}}
const saved=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}};
function setChoice(v){try{localStorage.setItem(KEY,JSON.stringify({...saved(),choice:v}));if(localStorage.getItem('raikiba-camp-room')==='lantern')localStorage.removeItem('raikiba-camp-room')}catch(e){}}
function unlocked(xp,earned){return ITEMS.filter(i=>xp>=i.xp||earned?.[i.id])}
function current(xp,earned){const c=choice(),u=unlocked(xp,earned);if(c==='none')return null;return u.find(i=>i.id===c)||u.at(-1)||null}
function next(xp,earned){return ITEMS.find(i=>xp<i.xp&&!earned?.[i.id])}
function recordEarned(previous,state,before,after,day){
 const earned={...previous.earnedScenes,...state.earnedScenes};
 if(!previous.earnedScenes)for(const item of unlocked(before))earned[item.id]??={earnedOn:day,seen:true};
 const oldAwards=new Set((previous.trainingCamp?.awards||[]).map(a=>a.id));
 if(previous.trainingCamp?.earnedOn)oldAwards.add('dawn');
 const fresh=(state.trainingCamp?.awards||[]).filter(a=>!oldAwards.has(a.id)),milestone=fresh[0];
 for(const item of unlocked(after))earned[item.id]??=milestone?{earnedOn:day,seen:true,milestone:milestone.id}:{earnedOn:day,seen:false};
 // Milestones teach Moss a trick. Only once every trick is learned does a milestone bring the next scene early.
 const tricks=globalThis.MossTricks?.TRICKS.length??0,order=(state.trainingCamp?.awards||[]).map(a=>a.id);
 for(const a of fresh){if(a.id==='dawn'||a.id==='lantern'||order.indexOf(a.id)<tricks)continue;const item=next(after,earned);if(item)earned[item.id]={earnedOn:day,seen:true,milestone:a.id}}
 state.earnedScenes=earned;
}
const tall=id=>'assets/scenes/'+id+'-tall.webp',bg=id=>'assets/scenes/'+id+'.webp',thumb=id=>'assets/scenes/'+id+'-t.webp';
function apply(app,on,xp,earned){let el=document.getElementById('mossScene');const s=on?current(xp,earned):null;app.classList.toggle('scene-on',!!s);if(!s){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='mossScene';el.setAttribute('aria-hidden','true');app.insertBefore(el,app.firstChild)}const u=new URL(bg(s.id),document.baseURI).href;if(el.dataset.id!==s.id){el.dataset.id=s.id;el.style.setProperty('--scene-img','url("'+u+'")')}}
function html(xp,earned){const c=choice(),cur=current(xp,earned),nx=next(xp,earned),owned=new Set(unlocked(xp,earned).map(i=>i.id)),have=owned.size;
const tile=(id,label,img,ok,pressed,extra)=>'<button type="button" class="sc" data-scene-pick="'+id+'" aria-pressed="'+pressed+'" '+(ok?'':'disabled')+'>'+(img?'<img src="'+img+'" alt="" loading="lazy">':'<i class="sc-none"></i>')+'<span>'+label+'</span>'+(extra||'')+'</button>';
const mine=ITEMS.filter(i=>owned.has(i.id)).map(i=>tile(i.id,i.name,thumb(i.id),true,cur?.id===i.id&&c!=='auto')).join('');
const upcoming=ITEMS.filter(i=>!owned.has(i.id)).map(i=>tile(i.id,i.name,null,false,false,'<small>At '+i.xp+' XP</small>')).join('');
return '<h2 class="wd-h">My scenes</h2><p class="capture-note">'+have+' of '+ITEMS.length+' owned.'+(nx?' Next: '+nx.name+' at '+nx.xp+' XP.':'')+'</p><div class="scenes">'+tile('auto','Newest',null,true,c==='auto')+tile('none','None',null,true,c==='none')+mine+'</div>'+(upcoming?'<details class="detail"><summary>Upcoming scenes</summary><div class="scenes">'+upcoming+'</div></details>':'')}

/* Each place has its own quiet life: a few drifting lights, leaves, petals, snow or glints over the painting. */
const LIFE={s07:'firefly',r02:'firefly',m06:'firefly',r01:'firefly',s10:'leaf',m03:'leaf',m07:'leaf',s08:'leaf',s11:'snow',s12:'firefly',m09:'petal',s14:'twinkle',r06:'twinkle',r05:'seed',r03:'seed',m08:'seed',s09:'glint',m04:'glint',m02:'glint',r04:'glint'};
const life=id=>LIFE[id]||'';
/* The wide painting of the same place, for screens that are wider than tall. Mirrored where its best part would sit behind the cards on the right. */
const wide=id=>'assets/prizes/'+id+'.webp',MIRROR=new Set(['s07','s14','r05','r03','m04','m02','m09']),mirrored=id=>MIRROR.has(id);
/* Where the best part of each tall painting is: how far across to slide it (%), and how far down it sits (0 to 1). Phones use this to keep it in the clear space above the card. */
const FOCUS={lantern:[50,.62],s07:[85,.6],s08:[8,.64],s09:[35,.6],s10:[2,.69],s11:[75,.57],s12:[8,.61],s14:[65,.47],r02:[0,.58],r05:[92,.57],r03:[60,.58],m03:[4,.63],m07:[60,.6],r01:[10,.63],m06:[92,.645],m04:[92,.54],m08:[38,.69],m02:[100,.6],m09:[70,.52],r04:[60,.64],r06:[6,.655]};
const focus=id=>FOCUS[id]||[50,.5];
/* The light over each place follows the clock on her phone, and a few special nights add their own touch. Nothing is redrawn while the app is open: the light is part of the background, and fireworks only fade and grow. */
const DARK=new Set(['s07','s14','r02','m09','r01']),NOSKY=new Set(['r02']);
const moodsOn=()=>saved().moods!==false;
function setMoods(on){try{const o=saved();if(on)delete o.moods;else o.moods=false;localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function mood(d=new Date()){const h=d.getHours(),m=d.getMonth(),day=d.getDate();
 if(m===11&&day===31&&h>=18||m===0&&day===1&&h<3)return 'newyear';
 return h>=5&&h<10?'morning':h>=20||h<5?'night':''}
/* Special days hang one painted branch in the corner of whatever scene she has. Add a year to GRAND_FINAL when the date is known; otherwise it is the last Saturday in September. */
const GRAND_FINAL={2027:[9,2]};
function easterSunday(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1)}
function holiday(d=new Date()){const y=d.getFullYear(),m=d.getMonth(),day=d.getDate(),off=x=>Math.round((new Date(y,m,day)-x)/864e5);
 if(m===11&&day<=26)return 'christmas';if(m===0&&day===26)return 'australia';
 const e=off(easterSunday(y));if(e>=-2&&e<=1)return 'easter';
 const last=new Date(y,8,30);last.setDate(30-(last.getDay()+1)%7);const f=off(GRAND_FINAL[y]?new Date(y,...GRAND_FINAL[y]):last);if(f===-1||f===0)return 'footy';return ''}
const burst=(()=>{let s='';for(const [n,r0,r1,w,o] of [[26,18,46,1.25,1],[18,10,33,1,.9],[11,4,19,.9,.8]])for(let i=0;i<n;i++){const a=(i+(n%2)/2)/n*6.2832,c=Math.cos(a),q=Math.sin(a),r=r1*(.93+.07*Math.sin(i*5)),f=v=>v.toFixed(1);s+=`<path d="M${f(50+c*r0)} ${f(50+q*r0)}Q${f(50+c*r*.75)} ${f(50+q*r*.75)} ${f(50+c*r)} ${f(50+q*r+r*.07)}" stroke-width="${w}" opacity="${(o*.9).toFixed(2)}"/><circle cx="${f(50+c*r)}" cy="${f(50+q*r+r*.07)}" r="${(w*1.05).toFixed(2)}" fill="#fff3d0" stroke="none" opacity="${o}"/>`}return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round">${s}</svg>`})();
/* Fixed scatter, denser towards the top of the sky. */
const stars=(()=>{const g=(i,k)=>{const x=Math.sin((i+1)*k)*1e4;return x-Math.floor(x)};let s='';for(let i=0;i<64;i++)s+=`<circle cx="${(g(i,12.9)*400).toFixed(1)}" cy="${(Math.pow(g(i,78.2),1.25)*300).toFixed(1)}" r="${(.45+g(i,3.3)*.85).toFixed(2)}" opacity="${(.35+.6*g(i,5.1)).toFixed(2)}"/>`;return `<svg class="sky-stars" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice" fill="#fff">${s}</svg>`})();
function dress(art,id,now,shown=!!id){const on=moodsOn(),m=id&&on?mood(now):'',day=shown&&on?holiday(now):'',key=m||day?m+'|'+id+'|'+day:'';if((art.dataset.mood||'')===key)return m;art.dataset.mood=key;art.classList.toggle('is-dark',DARK.has(id));art.querySelector('.scene-sky')?.remove();
 if(m||day){const el=document.createElement('span');el.className='scene-sky'+(day?' has-day':'')+(m?' k-'+m:'')+(DARK.has(id)?' is-dark':'');el.innerHTML=(m&&m!=='morning'&&!NOSKY.has(id)?stars:'')+(m==='morning'?'<b></b>':'')+(m==='newyear'?`<i class="fw">${burst}</i>`.repeat(5):'')+(day?`<em class="hol h-${day}"></em>`:'');art.appendChild(el)}return m}
window.MossScenes={moodsOn,setMoods,mood,holiday,dress,focus,ITEMS,life,KEY,choice,setChoice,unlocked,current,next,recordEarned,bg,tall,wide,mirrored,thumb,apply,html};
})();
