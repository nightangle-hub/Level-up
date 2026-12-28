/* Your usual, log all sets, walk minutes, cook it again. Run: node tests/usual.cjs (needs playwright). Synthetic data only. */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..'),Core=require('../bloom-core.js');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
let n=0;const set=(w,date,exercise,reps,load)=>({id:'s'+(++n),kind:'set',exercise,reps,load,date,createdAt:date+'T06:'+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')+'.000Z',workoutId:w,planId:'foundation-v1'});
const workout=(w,date,session,rows)=>[...rows.flatMap(([x,r,l])=>[1,2,3].map(()=>set(w,date,x,r,l))),{id:'e'+w,kind:'session',planId:'foundation-v1',workoutId:w,session,date,createdAt:date+'T07:00:00.000Z',partial:false}];
const walk=(date,minutes)=>({id:'c'+date,kind:'cardio',mode:'Walking',minutes,date,createdAt:date+'T08:00:00.000Z'});
const basic=(w,date,s)=>{const r=workout(w,date,s,[['Leg press',12,40],['Chest press',8,15],['Sit ups',20,null],['Plank (seconds)',30,null]]);return r};
const recipe=(id,title)=>({id,title,servings:'2',ingredients:['1 cup rice'],steps:['Cook.'],notes:'',createdAt:'2026-10-01T00:00:00.000Z'});
const meal=(id,recipeId,recipeTitle,date)=>({id,recipeId,recipeVersionId:'legacy',recipeTitle,date,note:'',portions:'1 person',source:'user-confirmed',fromStock:false});
const save=(logs,extra={})=>({schemaVersion:3,theme:'dark',page:'today',userRecipes:[recipe('r1','Tomato noodles'),recipe('r2','Rice bowl')],trainingLogs:logs,...extra});
const three=()=>[...basic('w1','2026-11-02',0),...basic('w2','2026-11-05',1),...basic('w3','2026-11-08',0),walk('2026-11-02',30),walk('2026-11-05',60),walk('2026-11-08',60)];
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(d=>server.listen(0,'127.0.0.1',d));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();
 const open=async(width,data)=>{const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',timezoneId:'Australia/Melbourne'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await ctx.newPage();page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));page.on('dialog',d=>d.accept());await page.clock.install({time:new Date('2026-11-11T16:30:00+11:00')});
  await page.goto(base);await page.evaluate(d=>localStorage.setItem('bloom-zen-v1',JSON.stringify(d)),data);await page.goto(base);const dlg=page.locator('.scene-preview-dialog[open] button');await page.locator('.bottom [data-page="today"]').waitFor();if(await dlg.count())await dlg.click();
  page.saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));page.flat=async()=>assert.strictEqual(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,'no sideways scroll at '+width);
  page.tap=async x=>{await page.locator('#content button:visible').filter({hasText:x}).first().click();await page.clock.runFor(300)};page.train=()=>page.locator('.bottom [data-tab="train"]').click();page.food=()=>page.locator('.bottom [data-tab="food"]').click();return page};
 try{
  // Two workouts are not a habit yet, and an active knee plan keeps the guided session.
  let page=await open(390,save([...basic('w1','2026-11-02',0),...basic('w2','2026-11-05',1)]));assert.strictEqual(await page.locator('#content button',{hasText:'Start your usual'}).count(),0);assert.strictEqual(await page.locator('#content button',{hasText:'Start Foundation A'}).count(),1);await page.context().close();
  // One-off exercises stay out.
  page=await open(390,save([...three(),set('w3','2026-11-08','Hip thrust',10,20)]));await page.train();await page.locator('.train-preview summary').click();
  assert.deepStrictEqual(await page.locator('.train-preview li').allInnerTexts(),['Leg press','Chest press','Sit ups','Plank (seconds)']);
  await page.tap(/^Foundation B$/);assert.strictEqual(await page.locator('#content h1').innerText(),'Standing dumbbell overhead press','guided plan is still one tap away');await page.context().close();
  for(const width of [320,390,1280]){
   page=await open(width,save(three(),{cookedMeals:[meal('m1','r2','Rice bowl','2026-11-01'),meal('m2','r1','Tomato noodles','2026-10-20'),meal('m3','r1','Tomato noodles','2026-10-02')]}));
   await page.tap(/^Start your usual$/);await page.flat();
   assert.match(await page.locator('.wx3-ready').innerText(),/40 kg for 3 workouts in a row[\s\S]*Try 42\.5 kg/);
   await page.locator('[data-wx3=more]').click();assert.strictEqual(await page.locator('[data-workout-value=load]').inputValue(),'42.5');assert.strictEqual(await page.locator('.wx3-ready').count(),0,'said once');
   await page.locator('[data-wx3=allsets]').click();await page.clock.runFor(300);assert.strictEqual(await page.locator('.wx3-rest').count(),0,'no rest timer');
   let s=await page.saved(),mine=s.trainingLogs.filter(l=>l.date==='2026-11-11');assert.deepStrictEqual(mine.map(l=>[l.exercise,l.reps,l.load]),Array(3).fill(['Leg press',12,42.5]));Core.validate(s);
   await page.locator('[data-wx3=undo]').click();s=await page.saved();assert.strictEqual(s.trainingLogs.filter(l=>l.date==='2026-11-11'&&!l.voided).length,2);
   await page.locator('[data-wx3=allsets]').click();s=await page.saved();assert.strictEqual(s.trainingLogs.filter(l=>l.date==='2026-11-11'&&!l.voided).length,3,'only the missing set is added');
   await page.tap(/^Next exercise/);assert.strictEqual(await page.locator('.wx3-ready').count(),0,'eight reps is not ready for more');
   await page.locator('[data-workout-value=reps]').fill('0');await page.locator('[data-wx3=allsets]').click();s=await page.saved();assert.strictEqual(s.trainingLogs.filter(l=>l.date==='2026-11-11'&&!l.voided).length,3,'a bad number saves nothing');
   await page.locator('[data-workout-value=reps]').fill('8');await page.locator('[data-wx3=done]').click();await page.locator('.wx3-rest [data-r="skip"]').click();await page.locator('[data-wx3=allsets]').click();await page.tap(/^Next exercise/);
   await page.reload();await page.clock.runFor(500);assert.match(await page.locator('#content').innerText(),/Your usual/,'kept after a reload');
   const resume=page.locator('#content button:visible',{hasText:/^Resume Your usual/i});if(await resume.count())await resume.first().click();
   for(const last of [/^Next exercise/,/^Review workout/]){await page.locator('[data-wx3=allsets]').click();await page.tap(last)}
   assert.deepStrictEqual(await page.locator('[data-walk]').allInnerTexts(),['15','30','45','60']);await page.flat();
   assert(await page.evaluate(()=>{const l=document.querySelector('.wx3-walk-set label'),b=document.querySelector('[data-walk-step="5"]').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(l);return r.getBoundingClientRect().right<=b.left}),'minutes stay clear of the plus button');
   await page.locator('[data-walk="60"]').click();await page.locator('[data-walk="60"]').click();assert.strictEqual((await page.saved()).trainingWorkoutDraft.cardioMinutes,'','a second tap clears it');
   await page.locator('[data-walk="60"]').click();await page.locator('[data-walk-step="-5"]').click();assert.strictEqual(await page.locator('#workoutCardioMinutes').inputValue(),'55');assert.strictEqual(await page.locator('[data-walk][aria-pressed=true]').count(),0);
   await page.tap(/^Finish workout/);s=Core.validate(await page.saved());mine=s.trainingLogs.filter(l=>l.date==='2026-11-11'&&!l.voided);
   assert.deepStrictEqual(mine.filter(l=>l.kind==='cardio').map(l=>[l.mode,l.minutes]),[['Walking',55]]);const done=mine.find(l=>l.kind==='session');assert(done.usual&&done.partial===false);assert.strictEqual(mine.filter(l=>l.kind==='set').length,12);
   await page.food();assert.deepStrictEqual(await page.locator('.recipe-tile strong').evaluateAll(b=>b.slice(0,2).map(x=>x.textContent)),['Tomato noodles','Rice bowl']);await page.flat();
   await page.locator('.recipe-tile').first().click();assert.match(await page.locator('#content h1').innerText(),/Tomato noodles/);
   assert.deepStrictEqual(page.errors,[]);await page.context().close();console.log('PASS your usual '+width);
  }
  page=await open(390,save(three()));await page.food();assert(!/Cooked/.test(await page.locator('.recipe-shelf').first().innerText()),'nothing cooked, no counts');await page.context().close();
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
