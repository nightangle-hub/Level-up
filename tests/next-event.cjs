/* Next event and milestone rewards. Run: node tests/next-event.cjs (needs playwright). Synthetic data only. */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..'),E=require('../next-event.js'),Core=require('../bloom-core.js');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const base0={schemaVersion:3,theme:'light',page:'today',userRecipes:[]};
// rules
assert.strictEqual(E.daysTo('2027-01-02','2026-12-22'),11);
assert.strictEqual(E.daysTo('2027-04-10','2027-03-30'),11,'daylight saving changes do not shift the count');
for(const bad of [[{id:'a',name:'',date:'2027-01-01'}],[{id:'a',name:'x',date:'2027-02-30'}],[{id:'a',name:'x',date:'2027-01-01',look:'nope'}],[{id:'a',name:'x',date:'2027-01-01',photo:'https://example.com/a.jpg'}]])assert.throws(()=>Core.validate({...base0,events:bad}));
Core.validate({...base0,events:[{id:'a',name:'x',date:'2027-01-01',look:'event'}]});
const s={weddingQuest:{joined:true}};assert.strictEqual(E.upcoming(s,'2027-01-02').length,1);assert.strictEqual(E.upcoming(s,'2027-01-03').length,0);
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(d=>server.listen(0,'127.0.0.1',d));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();
 try{for(const width of [320,390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',timezoneId:'Australia/Melbourne'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.clock.install({time:new Date('2026-12-22T16:30:00+11:00')});
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));
  const today=async()=>{await page.goto(base);const dlg=page.locator('.scene-preview-dialog[open] button');await page.locator('.bottom [data-page="today"]').waitFor();if(await dlg.count())await dlg.click();await page.locator('.bottom [data-page="today"]').click();if(await dlg.count())await dlg.click();await page.locator('.tv').waitFor()};
  const event=async()=>{await page.locator('#moreMenu').click();await page.locator('[data-view="next-event"]').click()};
  await today();assert.strictEqual(await page.locator('.tv-chip').count(),0,'no event, no chip');
  await event();
  const fill=async(form,name,date)=>{await form.locator('[name=name]').fill(name);await form.locator('[name=date]').fill(date);await form.locator('[type=submit]').click()};
  await fill(page.locator('[data-event-form=""]'),'Garden party <b>','2027-01-23');
  await page.locator('summary',{hasText:'Add another'}).click();await fill(page.locator('[data-event-form=""]'),'Family wedding','2027-01-02');
  assert.match(await page.locator('.ev-hero').innerText(),/11 days[\s\S]*Family wedding[\s\S]*Saturday,? 2 January/);
  assert.match(await page.locator('.ev-later').innerText(),/Garden party <b>[\s\S]*32 days/);
  assert.strictEqual(await page.locator('.ev-hero input,.ev-hero select').count(),0,'only a countdown');
  assert.strictEqual(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,'no sideways scroll');
  await today();assert.match(await page.locator('.tv-chip').innerText(),/11 days to Family wedding/);
  const st=await saved();assert.strictEqual(st.events.length,2);assert(st.events.every(e=>!e.look&&!e.photo));
  for(const [when,text]of [['2027-01-01T10:00:00+11:00',/Family wedding is tomorrow/],['2027-01-02T10:00:00+11:00',/Family wedding is today/],['2027-01-03T10:00:00+11:00',/20 days to Garden party/]]){
   await page.clock.setSystemTime(new Date(when));await page.clock.runFor(31000);assert.match(await page.locator('.tv-chip').innerText(),text,'chip moves while the app stays open')}
  await page.locator('.tv-chip').click();await page.locator('summary',{hasText:'Edit or remove'}).click();await page.locator('[data-event-remove]').click();
  await today();assert.strictEqual(await page.locator('.tv-chip').count(),0);
  // milestones: one session type is enough, and milestones teach Moss tricks
  await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('bloom-zen-v1'));s.trainingCamp={startedOn:'2026-12-01'};s.trainingLogs=[];
   for(let d=1;d<=9;d++)for(const x of ['Chest press','Chest-supported row','Dead bug'])s.trainingLogs.push({id:'t'+d+x,date:'2026-12-0'+d,createdAt:'2026-12-0'+d+'T01:00:00Z',kind:'set',planId:'foundation-v1',workoutId:'w'+d,exercise:x,reps:8,load:null});localStorage.setItem('bloom-zen-v1',JSON.stringify(s))});
  await today();const m=await saved();assert.deepStrictEqual(m.trainingCamp.awards.map(a=>a.id),['dawn','lantern','starlight']);
  const bonus=Object.values(m.earnedScenes).filter(x=>x.milestone==='starlight');assert.strictEqual(bonus.length,0,'third milestone teaches a trick, not a scene');assert.strictEqual(await page.evaluate(()=>window.mossTricks()),3);
  const dialog=page.locator('.scene-preview-dialog[open] button');if(await dialog.count())await dialog.click();
  await page.locator('.tv-xp').click();assert.match(await page.locator('#content').innerText(),/0 of 6 training days/);
  await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('bloom-zen-v1'));s.trainingLogs.push({id:'walk',date:'2026-12-10',createdAt:'2026-12-10T01:00:00Z',kind:'cardio',exercise:'Walk',minutes:20});localStorage.setItem('bloom-zen-v1',JSON.stringify(s))});
  await page.reload();await page.locator('.tv-xp').click();await page.locator('[data-view="training-camp-journey"]').first().click();const why=await page.locator('.camp-why').innerText();assert.match(why,/Days that counted/);assert.doesNotMatch(why,/Did not|Cardio/);assert.strictEqual(await page.locator('.camp-why li').count(),5);
  await page.evaluate(()=>{const b=document.createElement('button');b.dataset.action='open';b.dataset.view='beauty';document.querySelector('#content').append(b);b.click()});assert.doesNotMatch(await page.locator('#content').innerText(),/Get ready|rehearsal/i);await page.locator('[data-view="appearance-base"]').click();assert.match(await page.locator('#content h1').innerText(),/Light base/);
  await page.locator('.bottom [data-page="today"]').click();await page.locator('.tv-xp').click();
  await page.locator('[data-scene-studio]').click();assert.match(await page.locator('.rw-now-label').innerText(),/Lantern Studio/);
  await page.locator('.bottom [data-page="today"]').click();assert.match(await page.locator('#todayArt').getAttribute('style'),/lantern-studio/);
  const before=Object.keys((await saved()).earnedScenes).length;await today();assert.strictEqual(Object.keys((await saved()).earnedScenes).length,before,'a reload never gives a second scene');
  assert.deepStrictEqual(errors,[]);console.log('PASS next event',width);await ctx.close();
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
