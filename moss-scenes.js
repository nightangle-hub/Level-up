/* Moss scenes: painted places that unlock with XP and sit softly behind the Today page. */
(function(){
const KEY='raikiba-scene-v1';
const ITEMS=[['s07','Firefly footbridge',150],['s08','Little herb terrace',350],['s09','Seashell inlet',550],['s10','Autumn picnic',800],['s11','Snowdrop path',1100],['s12','Quiet station',1400],['s14','Aurora cove',1800],['r02','Glowmoss hollow',2200],['r05','Tidewind meadow',2700],['r03','Cotton cloud stairs',3200],['m03','Maple lantern walk',3800],['m07','The waking woodland',4400],['r01','Lantern moon creek',5100],['m06','Festival of little lights',5800],['m04','Crystal spring',6600],['m08','Drifting cloud harbour',7500],['m02','Floating tea house',8500],['m09','Moonlit paper garden',9500],['r04','Harbour of paper boats',10500],['r06','Starlit tea garden',11000]].map(([id,name,xp])=>({id,name,xp}));
const byId=id=>ITEMS.find(i=>i.id===id)||null;
function choice(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}').choice;return v==='none'||byId(v)?v:'auto'}catch(e){return 'auto'}}
function setChoice(v){try{localStorage.setItem(KEY,JSON.stringify({choice:v}));if(localStorage.getItem('raikiba-camp-room')==='lantern')localStorage.removeItem('raikiba-camp-room')}catch(e){}}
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
window.MossScenes={ITEMS,life,KEY,choice,setChoice,unlocked,current,next,recordEarned,bg,tall,wide,mirrored,thumb,apply,html};
})();
