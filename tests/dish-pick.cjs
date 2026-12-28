/* One dish on Food, and Looks from the menu. Run: node tests/dish-pick.cjs (needs playwright). Synthetic data only. */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..'),Core=require('../bloom-core.js');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const recipe=(id,title)=>({id,title,servings:'2',ingredients:['1 cup rice'],steps:['Cook.'],notes:'',createdAt:'2026-10-01T00:00:00.000Z'});
const meal=(id,recipeId,recipeTitle,date)=>({id,recipeId,recipeVersionId:'legacy',recipeTitle,date,note:'',portions:'1 person',source:'user-confirmed',fromStock:false});
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(d=>server.listen(0,'127.0.0.1',d));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();
 const open=async(width,data)=>{const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',timezoneId:'Australia/Melbourne'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await ctx.newPage();page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));page.on('dialog',d=>d.accept());await page.clock.install({time:new Date('2026-11-11T16:30:00+11:00')});
  await page.goto(base);await page.evaluate(d=>localStorage.setItem('bloom-zen-v1',JSON.stringify(d)),data);await page.goto(base);const dlg=page.locator('.scene-preview-dialog[open] button');await page.locator('.bottom [data-page="today"]').waitFor();if(await dlg.count())await dlg.click();
  page.saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));page.flat=async()=>assert.strictEqual(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,'no sideways scroll at '+width);
  page.tap=async x=>{await page.locator('#content button:visible').filter({hasText:x}).first().click();await page.clock.runFor(300)};page.train=()=>page.locator('.bottom [data-tab="train"]').click();page.food=()=>page.locator('.bottom [data-tab="food"]').click();return page};
 try{
  const base0=(x={})=>({schemaVersion:3,theme:'dark',page:'today',mealsReadyV1:true,everydayLibraryV1:true,userRecipes:[recipe('r1','Tomato noodles'),recipe('r2','Rice bowl'),recipe('r3','Prawn soup')],cookedMeals:[meal('m1','r2','Rice bowl','2026-11-08')],...x});
  const title=p=>p.locator('.dish-pick h2').innerText();
  for(const width of [320,390,844,1280]){
   const page=await open(width,base0());await page.food();await page.flat();const seen=new Set();for(let i=0;i<6;i++){seen.add(await title(page));await page.locator('[data-action="dish-next"]').click()}
   assert.deepStrictEqual([...seen].sort(),['Prawn soup','Tomato noodles'],'cooked this week is left out');
   assert.strictEqual(await page.locator('#content h1').innerText(),'How about this?');assert.match(await page.locator('.dish-needs').innerText(),/^You.ll need: rice$/i);const now=await title(page);await page.reload();await page.clock.runFor(500);await page.food();const first=await title(page);await page.reload();await page.clock.runFor(500);await page.food();assert.strictEqual(await title(page),first,'same dish all day');
   assert.strictEqual(await page.locator('.recipe-tile').count(),3);assert.strictEqual((await page.locator('.recipe-tile').first().innerText()).replace(/\s+/g,' '),'Rice bowl Cooked once','cooked dishes lead, once each');
   await page.locator('#moreMenu').click();await page.flat();const more=await page.locator('#content').innerText();assert.match(more,/Level 1/);assert.match(more,/Add one/);for(const v of ['companion-rewards','training-progress','next-event','camp-care','settings'])assert.strictEqual(await page.locator(`#content [data-view="${v}"]`).count(),1,v);await page.food();
   assert.strictEqual(+(await page.locator('.dinner-count').innerText()),3,'the count matches every saved recipe');
   await page.locator('.dish-pick-row [data-action="open"]').click();assert.strictEqual(await page.locator('#content h1').innerText(),first);await page.food();
   await page.locator('[data-action="dish-cooked"]').click();const s=Core.validate(await page.saved());assert.strictEqual(s.cookedMeals.length,2);assert.strictEqual(s.cookedMeals[1].recipeTitle,first);assert.strictEqual(await page.locator('.dish-pick').count(),0);assert((await page.locator('.dish-done').innerText()).includes(first));
   await page.locator('.dish-done button').click();assert.match(await page.locator('#content').innerText(),/Meal recorded today/);
   assert.deepStrictEqual(page.errors,[]);await page.context().close();console.log('PASS dish pick '+width)}
  let page=await open(390,base0({confirmedPreferences:[{id:'p1',kind:'avoid',value:'prawn',date:'2026-11-01'}]}));await page.food();assert.strictEqual(await title(page),'Tomato noodles','avoided food is never picked');await page.context().close();
  page=await open(390,base0({trip:{from:'2026-11-10',to:'2026-11-12'}}));await page.food();assert.strictEqual(await page.locator('.dish-pick').count(),0,'quiet on a trip');await page.context().close();
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
