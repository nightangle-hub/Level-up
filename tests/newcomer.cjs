/* What a new person sees, and that a signed in owner still sees everything. Run: node tests/newcomer.cjs (needs playwright). Synthetic data only. */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..'),Core=require('../bloom-core.js');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(d=>server.listen(0,'127.0.0.1',d));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();
 const open=async(width,data)=>{const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',timezoneId:'Australia/Melbourne'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await ctx.newPage();page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));page.on('dialog',d=>d.accept());await page.clock.install({time:new Date('2026-11-11T16:30:00+11:00')});
  await page.goto(base);await page.evaluate(d=>localStorage.setItem('bloom-zen-v1',JSON.stringify(d)),data);await page.goto(base);const dlg=page.locator('.scene-preview-dialog[open] button');await page.locator('.bottom [data-page="today"]').waitFor();if(await dlg.count())await dlg.click();
  page.saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));page.flat=async()=>assert.strictEqual(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,'no sideways scroll at '+width);
  page.tap=async x=>{await page.locator('#content button:visible').filter({hasText:x}).first().click();await page.clock.runFor(300)};page.train=()=>page.locator('.bottom [data-tab="train"]').click();page.food=()=>page.locator('.bottom [data-tab="food"]').click();return page};
 try{
  const base0={schemaVersion:3,theme:'light',page:'today'},rows=p=>p.locator('#content [data-view]').evaluateAll(b=>b.map(x=>x.dataset.view)),hidden=['training-knee','appearance-looks','appearance-care'];
  for(const width of [320,390,1280]){
   const page=await open(width,base0);assert.strictEqual(await page.locator('.tv-welcome').count(),1);await page.flat();
   await page.locator('.bottom button',{hasText:'Looks'}).click();let v=await rows(page);assert(v.includes('appearance-morning')&&v.includes('appearance-base'));assert(!v.some(x=>hidden.includes(x)));
   for(const x of ['appearance-morning','appearance-evening','appearance-hair']){await page.locator(`#content [data-view="${x}"]`).first().click();assert(!/Sign in \(menu|gaming|healing/.test(await page.locator('#content').innerText()),x);await page.locator('.bottom button',{hasText:'Looks'}).click()}
   await page.train();v=await rows(page);assert(!v.includes('training-knee'));
   await page.locator('.bottom [data-page="today"]').click();await page.locator('[data-action="welcome-done"]').click();assert.strictEqual(await page.locator('.tv-welcome').count(),0);await page.reload();await page.clock.runFor(500);assert.strictEqual(await page.locator('.tv-welcome').count(),0,'said once');Core.validate(await page.saved());
   // Food: nothing of the owner's, six starters, adding one keeps the save valid
   await page.food();assert.strictEqual((await page.saved()).userRecipes.length,0);assert.strictEqual(await page.locator('.starter-meals button').count(),6);assert(!/edamame|mapo|doenjang|kimchi/i.test(await page.locator('#content').innerText()));await page.flat();
   await page.locator('.starter-meals button').first().click();await page.flat();await page.locator('[data-action="starter-add"]').click();const s=Core.validate(await page.saved());assert.deepStrictEqual(s.userRecipes.map(r=>r.title),['Banana and peanut oats']);assert.strictEqual(await page.locator('.starter-meals button').count(),5);
   await page.reload();await page.clock.runFor(500);assert.strictEqual((await page.saved()).userRecipes.length,1,'nothing is added behind their back');
   // Signing in on this device brings everything back
   await page.evaluate(()=>localStorage.setItem('raikiba-sync-meta-v1',JSON.stringify({session:{access_token:'x',refresh_token:'y',expires_at:9e9,email:'a@b.co'}})));await page.reload();await page.clock.runFor(500);
   await page.locator('.bottom button',{hasText:'Looks'}).click();v=await rows(page);assert(v.includes('appearance-looks')&&v.includes('appearance-care'),'owner keeps looks');await page.train();assert((await rows(page)).includes('training-knee'),'owner keeps knee plan');
   assert.deepStrictEqual(page.errors,[]);await page.context().close();console.log('PASS newcomer '+width)}
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
