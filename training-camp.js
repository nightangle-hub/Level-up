/* Data-driven chapters; evidence comes exclusively from the native training log. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.RaiKibaTrainingCamp=api;})(globalThis,function(){
  'use strict';
  const target=3;
  const Tricks=globalThis.MossTricks||(typeof require==='function'?require('./moss-tricks.js'):null);
  const trickAt=index=>Tricks?.forMilestone(index)||null,rewardAt=index=>trickAt(index)?.name||'Bonus scene';
  const chapters=[
    {id:'dawn',name:'First light',target:3,variety:1,reward:'Dawn Mark',title:'Foundation',scene:'dawn',story:'You brought the practice room to life. A new door opens: Control, a quieter session using familiar movements.'},
    {id:'lantern',name:'Find your balance',target:6,variety:1,reward:'Lantern Studio',title:'Wayfinder',scene:'lantern',story:'Six training days, and a practice that is yours. The lanterns stay lit for the days you return.'},
    {id:'starlight',name:'Make it yours',target:9,variety:1,reward:rewardAt(2),title:'Steady Flame',scene:'starlight',story:'Nine training days, at your own pace. Your records tell your story; the next practice arc is already waiting.'}
  ];
  function chapterAt(index){const themes=['Foundations','Balance','Your rhythm'];return chapters[index]||{id:'practice-'+(index-2),name:themes[(index-3)%3]+' · '+(index-2),target:9+6*(index-2),variety:1,reward:rewardAt(index),title:'Pathkeeper '+(index-2),scene:['dawn','lantern','starlight'][(index-3)%3],story:'Six more training days. Your first and latest recorded sets now sit side by side in Your development. More reps are optional; returning is the achievement.'};}
  function completedSessions(logs,routines,start,today){
    const grouped=new Map(),gym=new Map();
    // A Foundation workout counts once three different exercises have a recorded set.
    for(const log of logs){
      if(log.planId!=='foundation-v1'||log.voided||log.kind!=='set'||!log.workoutId||log.date<start||log.date>today)continue;
      const key=log.date+'/'+log.workoutId;
      if(!gym.has(key))gym.set(key,{date:log.date,names:new Set()});
      gym.get(key).names.add(String(log.exercise).trim().toLowerCase());
    }
    for(const log of logs){
      const moves=Object.hasOwn(routines,log.homeRoutine)&&routines[log.homeRoutine].moves;
      if(!moves||log.voided||log.kind!=='set'||log.date<start||log.date>today)continue;
      const key=log.date+'/'+log.homeRoutine;
      if(!grouped.has(key))grouped.set(key,{date:log.date,routine:log.homeRoutine,moves,slots:new Map()});
      const slot=log.homeSlot===undefined?moves.findIndex(([name])=>name===log.exercise):log.homeSlot;
      if(!Number.isInteger(slot)||slot<0||slot>=moves.length)continue;
      const slots=grouped.get(key).slots;if(!slots.has(slot))slots.set(slot,new Set());
      slots.get(slot).add(String(log.exercise).trim().toLowerCase().replace(/\s+/g,' '));
    }
    // A recorded replacement fills its chosen slot. One repeated exercise cannot fill multiple slots.
    const complete=(session,slot=0,used=new Set())=>slot===session.moves.length||[...(session.slots.get(slot)||[])].some(name=>!used.has(name)&&complete(session,slot+1,new Set([...used,name])));
    return [...grouped.values()].filter(s=>complete(s)).map(({date,routine})=>({date,routine})).concat([...gym.values()].filter(g=>g.names.size>=3).map(g=>({date:g.date,routine:'foundation'}))).sort((a,b)=>a.date.localeCompare(b.date)||a.routine.localeCompare(b.routine));
  }
  // Explains, day by day, whether recorded sessions counted toward a chapter and why not.
  function diagnose(logs,routines,p,today,limit=5){
    const start=p.startedOn||'0000-00-00',done=new Set(p.sessions.map(s=>s.date+'/'+s.routine)),rows=[],prev=p.previous;
    const groups=new Map();
    for(const l of logs){
      if(l.voided||l.date>today||!['set','cardio'].includes(l.kind))continue;
      const home=l.kind==='set'&&Object.hasOwn(routines,l.homeRoutine),gym=l.kind==='set'&&l.planId==='foundation-v1'&&l.workoutId;
      const key=l.kind==='cardio'?l.date+'|cardio':home?l.date+'|home|'+l.homeRoutine:gym?l.date+'|gym|'+l.workoutId:l.date+'|free';
      if(!groups.has(key))groups.set(key,{date:l.date,type:l.kind==='cardio'?'cardio':home?'home':gym?'gym':'free',routine:home?l.homeRoutine:gym?'foundation':'',workoutId:gym?l.workoutId:null,names:new Set(),slots:new Set()});
      const g=groups.get(key);g.names.add(String(l.exercise||'').trim().toLowerCase());if(home)g.slots.add(l.homeSlot===undefined?l.exercise:l.homeSlot);
    }
    for(const g of groups.values()){
      const label=g.type==='gym'?'Foundation workout':g.type==='home'?routines[g.routine].title:g.type==='cardio'?'Cardio':'Free logging';
      let status='no',reason='';
      if(g.type==='cardio'){reason='Cardio earns XP but is not a Foundation or home day.'}
      else if(g.type==='free'){reason='Free logging earns XP but is not a Foundation or home session.'}
      else if(g.date<start){reason='Logged before your journey started.'}
      else if(done.has(g.date+'/'+g.routine)){
        if(p.last&&g.date<=p.last.earnedOn){status='banked';reason='Counted toward '+(prev?prev.reward:'your last milestone')+'.'}
        else{status='counted';reason='Counted toward '+p.chapter.reward+'.'}
      }else if(g.type==='gym'){reason='Only '+Math.min(g.names.size,3)+' of 3 exercises logged. A workout counts at 3.'}
      else{reason=Math.min(g.slots.size,routines[g.routine].moves.length)+' of '+routines[g.routine].moves.length+' moves logged. Every move needs a set.'}
      rows.push({date:g.date,label,status,reason,workoutId:g.workoutId});
    }
    return rows.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,limit);
  }
  function typeHint(p,routines){
    const names={foundation:'Foundation'};for(const k of Object.keys(routines||{}))names[k]=routines[k].title;
    const recent=p.sessions.filter(s=>!p.last||s.date>p.last.earnedOn),done=[...new Set(recent.map(s=>s.routine))];
    const todo=Object.keys(names).filter(k=>!done.includes(k));
    return {done:done.map(k=>names[k]||k),todo:todo.map(k=>names[k])};
  }
  function completedDays(logs,routines,start,today){return [...new Set(completedSessions(logs,routines,start,today).map(s=>s.date))];}
  function receipts(camp){const awards=[...(camp?.awards||[])];if(camp?.earnedOn&&!awards.some(a=>a.id==='dawn'))awards.unshift({id:'dawn',earnedOn:camp.earnedOn});return awards;}
  function progress(record,routines,today){
    const sessions=record.trainingCamp?completedSessions(record.trainingLogs||[],routines,record.trainingCamp.startedOn,today):[];
    const days=[...new Set(sessions.map(s=>s.date))],awards=receipts(record.trainingCamp);
    let index=0;while(awards.some(a=>a.id===chapterAt(index).id))index++;
    const chapter=chapterAt(index),previous=index?chapterAt(index-1):null,last=previous&&awards.find(a=>a.id===previous.id);
    const recent=sessions.filter(s=>!last||s.date>last.earnedOn);
    const variety=new Set(recent.map(s=>s.routine)).size;
    const count=Math.min(chapter.target-(previous?.target||0),new Set(recent.map(s=>s.date)).size);
    const revealed=awards.findLast(a=>a.earnedOn===today);
    return {days,sessions,awards,index,chapter,previous,count,goal:chapter.target-(previous?.target||0),variety,
      earned:awards.some(a=>a.id==='dawn'),revealed:revealed?{...chapterAt(awards.findIndex(a=>a.id===revealed.id)),...revealed}:null,
      last,scene:previous?.scene||'dawn',title:previous?.title||'New arrival',startedOn:record.trainingCamp?.startedOn};
  }
  function reconcile(record,routines,today){
    if(!record.trainingCamp)return false;
    const camp=record.trainingCamp;let changed=false;
    for(let i=0;i<200;i++){
      const p=progress(record,routines,today);
      if(p.count<p.goal||p.variety<p.chapter.variety)break;
      const recent=p.sessions.filter(s=>!p.last||s.date>p.last.earnedOn);
      const date=[...new Set(recent.map(s=>s.date))][p.goal-1];
      const earnedOn=recent.find(s=>s.date>=date&&new Set(recent.filter(x=>x.date<=s.date).map(x=>x.routine)).size>=p.chapter.variety)?.date||today;
      camp.awards=receipts(camp).concat({id:p.chapter.id,earnedOn});
      if(p.chapter.id==='dawn')camp.earnedOn=earnedOn;
      changed=true;
    }
    return changed;
  }
  // Recorded amount at matching context/load; never an assessment of ability.
  function personalBest(entry,logs,today){
    if(!entry||entry.kind!=='set'||entry.voided||entry.date!==today)return null;
    const context=l=>l.homeRoutine?'home/'+l.homeRoutine:l.planId?'plan/'+l.planId:'free';
    const norm=n=>String(n).trim().toLowerCase().replace(/\s+/g,' ');
    const matching=l=>l.kind==='set'&&l.id!==entry.id&&norm(l.exercise)===norm(entry.exercise)&&l.load===entry.load&&context(l)===context(entry);
    const comparable=l=>matching(l)&&!l.voided;
    const previous=logs.filter(l=>comparable(l)&&l.date<today),best=Math.max(0,...previous.map(l=>l.reps));
    // Retained voided sets suppress same-day replays after undo/reload; they never supply a baseline or credit.
    if(!previous.length||entry.reps<=best||logs.some(l=>matching(l)&&l.date===today&&l.reps>best))return null;
    return {id:entry.id,key:today+'/'+context(entry)+'/'+norm(entry.exercise)+'/'+entry.load,exercise:entry.exercise,previous:best,current:entry.reps,unit:/hold|\(seconds\)/i.test(entry.exercise)?'seconds':'reps',load:entry.load};
  }
  function development(logs,routines,start,today){
    const rows=logs.filter(l=>l.kind==='set'&&!l.voided&&routines[l.homeRoutine]&&l.date>=start&&l.date<=today).sort((a,b)=>a.date.localeCompare(b.date)||a.createdAt.localeCompare(b.createdAt));
    const groups=new Map();
    for(const row of rows){const key=row.homeRoutine+'/'+row.exercise+'/'+row.load;if(!groups.has(key))groups.set(key,[]);if(!groups.get(key).some(r=>r.date===row.date))groups.get(key).push(row);}
    return [...groups.values()].map(group=>({first:group[0],latest:group.at(-1),samples:group.length,delta:group.at(-1).reps-group[0].reps})).sort((a,b)=>b.delta-a.delta||b.samples-a.samples);
  }
  // The clearest honest progress in the gym log: heaviest load first, otherwise most reps or longest hold.
  function growth(logs,today){
    const groups=new Map();
    for(const l of logs||[]){if(l.kind!=='set'||l.voided||l.date>today)continue;const key=String(l.exercise).trim().toLowerCase();if(!groups.has(key))groups.set(key,[]);groups.get(key).push(l)}
    const out=[];
    for(const rows of groups.values()){
      const first=rows.reduce((d,l)=>l.date<d?l.date:d,rows[0].date),start=rows.filter(l=>l.date===first),later=rows.filter(l=>l.date>first);if(!later.length)continue;
      const top=(list,f)=>Math.max(0,...list.map(f).filter(Number.isFinite)),load=l=>l.load===null||l.load===undefined?NaN:Number(l.load),reps=l=>Number(l.reps);
      const a=top(start,load),b=top(later,load),name=String(rows.at(-1).exercise),hold=/hold|\(seconds\)/i.test(name),label=name.replace(/\s*\(seconds\)/i,'');
      if(a>0&&b>a)out.push({exercise:label,from:a,to:b,unit:'kg',since:first,ratio:b/a});
      else if(!(a>0)&&!(b>0)){const x=top(start,reps),y=top(later,reps);if(x>0&&y>x)out.push({exercise:label,from:x,to:y,unit:hold?'seconds':'reps',since:first,ratio:y/x})}
    }
    return out.sort((x,y)=>(y.unit==='kg')-(x.unit==='kg')||y.ratio-x.ratio);
  }
  const growthLine=(logs,today)=>{const g=growth(logs,today)[0];return g?`<p class="camp-growth-line"><b>${escape(g.exercise)}</b> ${g.from} → ${g.to} ${g.unit}<br><small>Your own record since ${new Date(g.since+'T12:00:00').toLocaleDateString('en-AU',{day:'numeric',month:'short'})}</small></p>`:''};
  const escape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const button=(label,view,primary=false)=>`<button type="button" class="${primary?'camp-primary':'camp-link'}" data-action="open" data-view="${escape(view)}">${escape(label)}</button>`;
  function seal(c,earned=false){return `<svg class="camp-seal${earned?' is-earned':''}" viewBox="0 0 100 100" aria-hidden="true"><path class="seal-edge" d="M50 3 82 16 96 50 82 84 50 97 18 84 4 50 18 16Z"/><circle cx="50" cy="50" r="35"/>${c.scene==='lantern'?'<path d="M50 65V43 M50 47C34 47 30 35 31 29c13 0 23 6 19 18Z M50 43c0-13 8-20 20-21 0 13-7 22-20 21Z M50 58c-12 15-9 22 0 22s12-7 0-22Z"/>':c.scene==='starlight'?'<path d="m50 21 7 21 22 8-22 8-7 21-7-21-22-8 22-8Z M25 24l3 4 M76 76l-3-4"/>':'<path d="M22 66h56 M29 59a21 21 0 0 1 42 0 M50 19v9 M24 29l7 7 M76 29l-7 7 M20 45l8 3 M80 45l-8 3"/>'}</svg>`;}
  function hero(p){
    const {status,title,copy,view,label,canLighten,canReturn,chapter,count,goal,index,revealed,scene,xp={level:1,towards:0},world}=p;
    const unlock=p.variety<chapter.variety&&count===goal?'Explore '+chapter.variety+' session types to unlock '+chapter.reward:(goal-count)+' training day'+(goal-count===1?'':'s')+' to '+chapter.reward;
    return `<section class="training-camp" data-camp-state="${escape(status)}" data-camp-scene="${escape(scene)}"${revealed?` data-camp-reveal="${escape(revealed.id+':'+revealed.earnedOn)}"`:''} aria-labelledby="camp-title">
      <div class="camp-level" role="img" aria-label="Level ${xp.level}, ${xp.towards} of 100 XP"><span>LEVEL ${xp.level} · ${escape(p.titleRank||p.previous?.title||'New arrival')}</span><span>${xp.towards} / 100 XP</span><i style="--xp:${xp.towards}%"></i></div>
      <figure class="camp-world">${world?`<img class="camp-world-image" src="${escape(world.image)}" alt="${escape(world.name)}" fetchpriority="high">`:`<div class="camp-world-sigil">${seal(chapter)}</div>`}${revealed?`<div class="camp-reveal-medal">${seal(revealed,true)}</div>`:''}<figcaption>${world?escape(world.locked?'Next world · '+world.name+' · '+world.xp+' XP':world.name+' · Your place'):'Your journey starts here'}${world?` <button type="button" class="camp-link camp-world-preview" data-scene-preview="${escape(world.image)}" data-scene-name="${escape(world.name)}" data-scene-locked="${world.locked?'yes':'no'}" data-scene-xp="${escape(world.xp||'')}">Preview</button>`:''}</figcaption></figure>
      <div class="camp-content"><p class="camp-kicker">${revealed?'MILESTONE EARNED':'CHAPTER '+String(index+1).padStart(2,'0')+' / '+escape(chapter.name)}</p>
      <h1 id="camp-title" tabindex="-1">${escape(title)}</h1><p class="camp-copy">${escape(copy)}</p>
      <div class="camp-actions">${view?button(label,view,true):''}</div>
      <div class="camp-progress"><div><span>${count} / ${goal} days</span><span>${escape(revealed?'Next: '+chapter.reward:chapter.reward)}</span></div><progress max="${goal}" value="${count}" aria-label="${escape(chapter.name)} training days"></progress><p class="sr-only">${escape(unlock)}</p></div>
      <div class="camp-secondary">${canLighten||canReturn?'<button class="camp-link" type="button" data-camp-lighter>'+(canReturn?'Usual session':'Go lighter')+'</button>':'<span class="camp-kept">Progress stays yours</span>'}${button('Journey →','training-camp-journey')}</div></div></section>`;
  }
  function developmentCard(p,logs,routines,today,compact=false){
    const comparisons=development(logs,routines,p.startedOn||'9999',today),sample=comparisons.find(x=>x.samples>1)||comparisons[0];
    const unit=exercise=>/hold|\(seconds\)/i.test(exercise)?'seconds':'reps';
    if(compact)return sample&&sample.samples>1?`<p class="camp-growth"><strong>${escape(sample.first.exercise)}</strong> · ${sample.first.reps} → ${sample.latest.reps} ${unit(sample.first.exercise)} at ${sample.latest.load===null?'unrecorded load':sample.latest.load+' kg'}${button('Your development','training-camp-development')}</p>`:'';
    const row=({first,latest,samples})=>`<div class="camp-comparison"><h2>${escape(first.exercise)}</h2><p><strong>${samples>1?first.reps+' → '+latest.reps+' '+unit(first.exercise):first.reps+' '+unit(first.exercise)+' · Baseline'}</strong></p><p class="small">${escape(routines[first.homeRoutine].title)} · ${latest.load===null?'Load not recorded':latest.load+' kg'}</p><p class="small">${first.date}${samples>1?' → '+latest.date:''}</p></div>`;
    const others=comparisons.filter(item=>item!==sample);
    return `<section class="camp-development"><p>Your recorded practice, at your own pace.</p>${sample?row(sample):'<p>Your first home set starts a baseline automatically.</p>'}${others.length?`<details class="detail camp-other-records"><summary>Other movements · ${others.length}</summary>${others.map(row).join('')}</details>`:''}<details class="detail camp-method"><summary>How comparisons work</summary><p>Compares the first set on separate days in the same session, exercise and recorded load. Technique, range and unrecorded equipment changes are not measured. This is a record of practice, not a strength assessment.</p><p>More reps are optional. Comfortable practice still counts.</p></details></section>`;
  }
  function journey(p,extra){
    const next=chapterAt(p.index+1),ex=extra||{},hint=typeHint(p,ex.routines),why=ex.logs?diagnose(ex.logs,ex.routines||{},p,ex.today||'9999-12-31',Infinity).filter(r=>r.status!=='no').slice(0,5):[];
    return `<section class="camp-path"><p class="camp-path-intro">${escape(p.title)} <span>· ${p.days.length} training days in total</span></p><p class="camp-path-note camp-diff">Every milestone here comes from training days.</p>
      <ol class="camp-chapters"><li class="camp-current">${seal(p.chapter)}<div><p class="micro">CURRENT CHAPTER</p><h2>${escape(p.chapter.name)}</h2><p>${p.count} / ${p.goal} training days since ${escape(p.previous?p.previous.reward:'you started')} · ${escape(p.chapter.reward)}</p><progress max="${p.goal}" value="${p.count}" aria-label="Current chapter"></progress>${trickAt(p.index)?`<p class="camp-hint">Moss learns: ${escape(trickAt(p.index).name)}</p>`:''}${p.chapter.variety>1?`<p>${p.variety} / ${p.chapter.variety} different session types${p.count>=p.goal&&p.variety<p.chapter.variety?' · <b>days done, try a new type to unlock</b>':''}</p>${p.variety<p.chapter.variety?`<p class="camp-hint">Done: ${escape(hint.done.join(', ')||'none yet')}. Still to try: ${escape(hint.todo.join(', '))}.</p>`:''}`:''}</div></li><li class="camp-locked">${seal(next)}<div><p class="micro">UP NEXT</p><h2>${escape(next.name)}</h2><p>${trickAt(p.index+1)?'Moss learns: ':''}${escape(trickAt(p.index+1)?.name||next.reward)}</p></div></li></ol>
      <p class="camp-path-note">A day counts when you finish a Foundation workout (3 exercises) or a full home routine, once per day, after your last milestone. Easy day, cardio and free logging earn XP but do not count here. No deadline.</p>${why.length?`<section class="camp-why"><h3>Days that counted</h3><ul>${why.map(r=>`<li class="camp-why-${r.status}"><b>${escape(niceDate(r.date))}</b> · ${escape(r.label)}<br><span>${escape(r.reason)}</span></li>`).join('')}</ul></section>`:''}
      <div class="camp-journey-links">${button('Rewards','companion-rewards')}</div>
      <details class="detail camp-collection"><summary>Your collection · ${p.awards.length} earned</summary>${p.awards.map((a,i)=>{const c=chapterAt(i);return `<div class="camp-collection-item">${seal(c,true)}<div><h3>${escape(c.reward)}</h3><p>${escape(niceDate(a.earnedOn))} · ${escape(c.title)}</p>${button('Open milestone','training-camp-reward-'+c.id)}</div></div>`}).reverse().join('')||'<p>Your first milestone is three workouts on separate days.</p>'}</details>
      <details class="detail"><summary>How your progress works</summary><p>Log three Foundation exercises, or one set of each exercise in a home session, on separate days. Starter reps count. Partial sets and recovery retain their usual records and XP; they do not count as a full Camp day.</p><p>Earned milestones stay yours after corrections or a break. Current chapter progress uses the remaining valid records. There is no extra Camp XP and no reset after absence.</p><p>Dawn Mark opens the Control & balance session. Lantern Studio is a background for Today. Every milestone also teaches Moss a new trick. Tap him to see it.</p><p>After the third milestone, each one takes six training days. New exercises and harder variations are never prescribed automatically.</p></details></section>`;
  }
  const niceDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'}):'';
  const awardIndexOf=(p,c)=>p.awards.findIndex(a=>a.id===c.id);
  const trickRow=index=>{const t=trickAt(index);return t?`<button type="button" class="camp-trick" data-moss-trick="${t.id}"><span><small>Moss learned</small><strong>${escape(t.name)}</strong></span><span>Play</span></button>`:''};
  function reward(p,id){
    const awardIndex=id?p.awards.findIndex(a=>a.id===id):-1;
    const c=id?(awardIndex>=0?chapterAt(awardIndex):null):p.revealed||p.previous;if(!c)return journey(p);
    const receipt=p.awards.find(a=>a.id===c.id);
    if(c.id==='lantern')return `<section class="camp-reward camp-studio" data-camp-scene="lantern" data-camp-reveal="${escape(c.id+':'+receipt?.earnedOn)}"><p class="micro">CHAPTER REWARD · EARNED</p><h1>Lantern Studio</h1><p class="studio-subtitle">A warm place to return.</p><figure class="camp-story-moss studio-illustration"><img src="assets/chapters/lantern-studio-v1.webp" alt="Moss in a warm wooden studio, with glowing paper lanterns, a sprout motif and an open woodland window" width="1456" height="1092"></figure><button type="button" class="camp-primary studio-use" data-camp-room="lantern" aria-pressed="${studioActive(p)}">${studioActive(p)?'Showing on Today':'Show on Today'}</button>${trickRow(awardIndexOf(p,c))}${p.growthLine||''}${p.sceneRewards?.(c.id)||''}${button('Continue your journey','training-camp-journey')}<details><summary>What you unlocked</summary><p>A warm studio background for Today, earned through training days.</p><p>${escape(niceDate(receipt?.earnedOn))} · Wayfinder</p><button type="button" class="camp-link" data-camp-replay>Replay celebration</button></details><p class="camp-room-status" role="status"></p></section>`;
    const benefit=c.id==='dawn'?'Control & balance is now yours.':c.id==='lantern'?'Your practice has found its rhythm.':c.id==='starlight'?'A steady flame, in your own time.':'Another chapter of practice belongs to you.';
    return `<section class="camp-reward" data-camp-scene="${c.scene}" data-camp-reveal="${escape(c.id+':'+receipt?.earnedOn)}">${seal(c,true)}<figure class="camp-story-moss">${p.earnedPlace?`<img class="camp-story-place" src="${escape(p.earnedPlace.image)}" alt="${escape(p.earnedPlace.name)} · your earned XP place">`:""}${p.mossHTML?`<span class="camp-live-moss">${p.mossHTML}</span>`:'<img src="assets/companion/happy.webp" alt="Moss celebrates with you" width="128" height="128">'}<figcaption>${escape(c.id==='dawn'?'A little light. A real beginning.':c.id==='lantern'?'The room is warmer when you return.':c.id==='starlight'?'Look how far your practice has travelled.':'Another page in a story that is yours.')}</figcaption></figure><p class="micro">MILESTONE EARNED · ${escape(niceDate(receipt?.earnedOn))}</p><h1>${escape(c.reward)}</h1><p>${benefit}</p><p class="camp-reward-title">${escape(c.title)}</p>${trickRow(awardIndexOf(p,c))}${p.growthLine||''}${p.sceneRewards?.(c.id)||''}${button('Continue your journey','training-camp-journey',true)}<button type="button" class="camp-link" data-camp-replay>Replay celebration</button><details><summary>What you unlocked</summary><p>${escape(c.story)}</p><p>${c.id==='dawn'?'A new home-session choice, plus your first chapter seal.':trickAt(awardIndexOf(p,c))?'A new trick for Moss. Tap him any time and he may show it off.':'Your next scene, unlocked early.'}</p></details><p class="camp-room-status" role="status"></p></section>`;
  }
  function studioActive(p){try{return p.awards.some(a=>a.id==='lantern')&&globalThis.localStorage?.getItem('raikiba-camp-room')==='lantern'}catch{return false}}
  function roomChoice(p){let choice;try{choice=globalThis.localStorage?.getItem('raikiba-camp-room')}catch{}const available=['dawn',...p.awards.map(a=>chapterAt(p.awards.findIndex(x=>x.id===a.id)).scene)];return available.includes(choice)?choice:p.scene;}
  return {growth,growthLine,trickAt,diagnose,typeHint,studioActive,personalBest,target,chapters,chapterAt,completedSessions,completedDays,progress,reconcile,development,developmentCard,hero,journey,reward,roomChoice,seal};
});
