/* Synthetic visual evidence. Never connects to the owner's signed-in origin. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events'),{chromium}=require('playwright');
const out=path.resolve('creative-review');fs.mkdirSync(out,{recursive:true});
async function fixture(root){const child=spawn(process.execPath,['tests/journey-preview.cjs'],{env:{...process.env,RAIKIBA_FIXTURE_APP_ROOT:root||process.cwd()},stdio:['ignore','pipe','inherit']});const [line]=await once(child.stdout,'data');return {child,url:line.toString().match(/http:\/\/127.0.0.1:\d+\//)[0]};}
async function capture(page,name,fullPage=false){await page.locator('#content img[src]:not([data-pfile])').evaluateAll(async images=>Promise.all(images.map(async i=>{try{i.loading='eager';await i.decode()}catch{}})));await page.screenshot({path:path.join(out,name+'.png'),fullPage,animations:'disabled'});}
async function run(){const browser=await chromium.launch();const servers=[];try{
 for(const [dir,ref]of [['original-c2c2375','c2c2375'],['prior-creative-51ba9cb','51ba9cb']]){const target=path.resolve('research_notes',dir);if(!fs.existsSync(path.join(target,'index.html'))){fs.mkdirSync(target,{recursive:true});const archive=target+'.tar';execFileSync('git',['archive','--format=tar','--output='+archive,ref]);execFileSync('tar',['-xf',archive,'-C',target]);}}
 for(const [name,root] of [['original',path.resolve('research_notes/original-c2c2375')],['prior-creative',path.resolve('research_notes/prior-creative-51ba9cb')],['current',process.cwd()]]){
  if(process.argv.includes('--current')&&name!=='current')continue;
  const f=await fixture(root);servers.push(f.child);const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney',reducedMotion:'reduce'});await context.route('**/*',r=>r.request().url().startsWith(f.url)?r.continue():r.abort());const page=await context.newPage();await page.goto(f.url+'?scene=focus');
  await capture(page,name+'-today');await capture(page,name+'-today-full',true);
  const texts={today:await page.locator('#content').innerText()};
  for(const [view,label]of [['training','train'],['dinner','food'],['beauty','looks']]){await page.locator('nav.bottom [data-view="'+view+'"]').click();await capture(page,name+'-'+label);texts[label]=await page.locator('#content').innerText();if(label==='food'){await page.getByRole('button',{name:'Open recipe',exact:true}).first().click();await capture(page,name+'-recipe');texts.recipe=await page.locator('#content').innerText()}if(label==='looks'){await page.locator('[data-view="appearance-looks"]').click();await capture(page,name+'-looks-guide');texts.lookGuide=await page.locator('#content').innerText()}}
  await page.locator('nav.bottom [data-view="training"]').click();
  if(name==='original'){
   await page.locator('[data-action="workout-start"]').first().click();await capture(page,name+'-exercise');texts.exercise=await page.locator('#content').innerText();
   for(let move=0;move<4;move++){for(let set=0;set<3;set++){const reps=page.locator('[data-workout-value="reps"]').first();await reps.fill(await reps.getAttribute('data-wx-start'));await page.locator('[data-wx3="done"]').click();const rest=page.locator('.wx3-rest');if(await rest.isVisible()){if(move===0&&set===0){await capture(page,name+'-timer');await rest.locator('[data-r="add"]').click();assert.equal(await page.locator('.wx3-rest-num').innerText(),'75')}await rest.locator('[data-r="skip"]').click()}}if(move===0)await capture(page,name+'-xp-feedback');await page.locator('[data-wx3="next"]').first().click()}
   await page.getByRole('button',{name:'Finish workout',exact:true}).click();await capture(page,name+'-completion');texts.completion=await page.locator('#content').innerText();
   await page.locator('nav.bottom [data-page="today"]').click();await page.getByRole('button',{name:'Water',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Water',exact:true}).getAttribute('aria-pressed'),'true');
   await page.getByText('Go offline for holiday or injury',{exact:true}).click();await capture(page,name+'-offline');
   await page.locator('.buddy-handle').press('Shift+F10');await page.locator('[data-buddy="profile"]').click();await capture(page,name+'-moss-rewards');texts.rewards=await page.locator('#content').innerText();
  }
  fs.writeFileSync(path.join(out,name+'-inspection.json'),JSON.stringify(texts,null,2));await context.close();
 }
 }finally{await browser.close();servers.forEach(c=>c.kill())}}
run().catch(e=>{console.error(e);process.exitCode=1});
