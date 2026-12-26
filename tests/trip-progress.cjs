/* Trip mode, Progress tabs, level up timing and empty workouts. Synthetic data only. Run: node tests/trip-progress.cjs */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..'),Core=require('../bloom-core.js');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const b0={schemaVersion:3,theme:'light',page:'today',userRecipes:[]};
Core.validate({...b0,trip:{from:'2026-12-29',to:'2027-01-10'}});for(const trip of [null,{},{from:'2027-01-10',to:'2026-12-29'},{from:'x',to:'y'}])assert.throws(()=>Core.validate({...b0,trip}));
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(d=>server.listen(0,'127.0.0.1',d));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();
 try{for(const width of [320,390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',timezoneId:'Australia/Melbourne'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await ctx.newPage(),errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()===404)missing.push(r.url())});
  await page.clock.install({time:new Date('2026-12-22T10:00:00+11:00')});
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));
  const today=async()=>{const d=page.locator('dialog[open] button');if(await d.count())await d.first().click();await page.locator('.bottom [data-page="today"]').click();await page.locator('.tv').waitFor()};
  const text=()=>page.locator('#content').innerText(),fits=async()=>assert.strictEqual(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  await page.goto(base);await page.locator('.bottom').waitFor();
  // 9 days of one set a day = 90 XP plus one voided gym set
  await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('bloom-zen-v1')||'null')||{};const set=(i,d,x)=>({id:'s'+i,date:d,createdAt:d+'T01:00:00Z',kind:'set',exercise:x,reps:8,load:null,...(i===0?{workoutId:'ghost',planId:'foundation-v1',voided:true}:{})});s.trainingLogs=[set(0,'2026-12-18','Chest press'),set(1,'2026-12-01','Squats'),set(2,'2026-12-03','Squats')];localStorage.setItem('bloom-zen-v1',JSON.stringify(s))});
  await page.reload();await page.locator('.bottom').waitFor();await today();
  // progress tabs, Back in one step, no ghost
  await page.locator('#moreMenu').click();await page.locator('#content [data-view="training-progress"]').click();
  assert.match(await text(),/Progress[\s\S]*This week/);await page.locator('#luToday').waitFor();assert.strictEqual(await page.locator('#content .care-chip').count(),0,'Kind to self is only on Today');await fits();
  await page.locator('[data-progress-tab="training-foundation-detail"]').first().click();await page.locator('[data-progress-tab="training-camp-development"]').click();await fits();
  await page.locator('[data-progress-tab="training-history"]').click();const h=await text();assert.doesNotMatch(h,/Gym workout/);assert.doesNotMatch(h,/18 Dec/);assert.strictEqual(await page.locator('#content h1').count(),1);await fits();
  await page.locator('#content [data-action="back"]').click();assert.match(await text(),/MORE/i,'Back leaves Progress in one step');
  // rewards first
  await today();await page.locator('.tv-xp').click();assert.strictEqual(await page.locator('#content h1').innerText(),'Rewards');assert((await page.locator('.rw-moss').boundingBox()).y<400);await fits();
  // trip
  await today();await page.locator('.tv-link',{hasText:'Pause'}).click();
  await page.locator('[name=from]').fill('2026-12-29');await page.locator('[name=to]').fill('2026-12-20');await page.locator('[data-trip-form]').evaluate(f=>f.noValidate=true);await page.locator('[data-trip-form] [type=submit]').click();assert.strictEqual((await saved()).trip,undefined);
  await page.locator('[name=from]').fill('2026-12-29');await page.locator('[name=to]').fill('2027-01-10');await page.locator('[data-trip-form] [type=submit]').click();
  assert.deepStrictEqual((await saved()).trip,{from:'2026-12-29',to:'2027-01-10'});assert.match(await text(),/29 Dec to 10 Jan/);await fits();
  await today();assert.match(await text(),/Start Foundation/,'the trip waits for its first day');
  for(const [when,re]of [['2026-12-29T10:00:00+11:00',/Trip day/],['2027-01-10T20:00:00+08:00',/Trip day/],['2027-01-11T09:00:00+11:00',/Start Foundation/]]){await page.clock.setSystemTime(new Date(when));await page.reload();await page.locator('.bottom').waitFor();await today();assert.match(await text(),re,when)}
  await page.locator('.bottom [data-tab="train"]').click();assert.match(await text(),/Start Foundation[\s\S]*Train at home/,'gym comes first again after the trip');
  await page.clock.setSystemTime(new Date('2026-12-30T10:00:00+11:00'));await page.reload();await page.locator('.bottom').waitFor();await today();await fits();
  await page.locator('.tv-go').click();assert.match(await text(),/Log an activity/);await today();await page.locator('.tv-link',{hasText:'Room session'}).click();assert.match(await text(),/Set 1/i);
  await today();await page.locator('.tv-link',{hasText:'Trip'}).click();await page.locator('[data-trip-end]').click();assert.strictEqual((await saved()).trip,undefined);
  // level up plays once, when XP is earned, and never on opening
  await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('bloom-zen-v1'));let i=0;while(BloomCore.trainingXP(s).total%100<90&&i<60){const d='2026-0'+(i<28?8:9)+'-'+String(i%28+1).padStart(2,'0');s.trainingLogs.push({id:'l'+i,date:d,createdAt:d+'T01:00:00Z',kind:'set',exercise:'Squats',reps:5,load:null});i++}localStorage.setItem('bloom-zen-v1',JSON.stringify(s))});
  await page.reload();await page.locator('.bottom').waitFor();await page.clock.runFor(3000);assert(!/Level/.test((await page.locator('.lu-unlock h2,.lu-xpbar').allInnerTexts()).join()),'no level up on open');const missed=page.locator('.lu-unlock[open] [data-lu-done]');if(await missed.count())await missed.click();await today();
  const before=await page.locator('.tv-xp').innerText(),levelled=()=>page.evaluate(()=>/Level up/i.test(document.querySelector('.lu-unlock')?.textContent||'')||/^Level \d/.test(document.querySelector('.lu-xpbar')?.textContent||''));let n=0;let hit=false;while(!hit&&n<8){await page.evaluate(n=>{const s=JSON.parse(localStorage.getItem('bloom-zen-v1'));return s.trainingLogs.length},n);await page.locator('.bottom [data-tab="train"]').click();await page.locator('[data-view="training-free"]').click();await page.locator('#trainingMoveLog button',{hasText:/^30$/}).first().click();await page.locator('#trainingMoveLog [type=submit]').click();await page.clock.runFor(1500);hit=await levelled();await page.clock.runFor(1000);const d=page.locator('dialog[open] button');if(await d.count()){await d.first().click();await page.clock.runFor(2500)}n++}
  console.log(width,'level bar before',before.replace(/\n/g,' '),'logs needed',n);
  assert(hit,'level up did not show');const card=page.locator('.lu-unlock[open]');if(await card.count())await card.locator('[data-lu-done]').click();await page.clock.runFor(4000);await page.waitForTimeout(100);assert.strictEqual(await levelled(),false,'plays once');
  assert.deepStrictEqual(errors,[]);assert.deepStrictEqual(missing,[]);console.log('PASS trip and progress',width);await ctx.close();
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
