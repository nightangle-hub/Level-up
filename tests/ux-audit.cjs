/* Independent end-to-end navigation and compactness audit against the preceding staging UI. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events'),{chromium}=require('playwright');
const out='ux-audit-review',snapshot=path.resolve('research_notes/ux-baseline-cf56c91');
async function fixture(root){const child=spawn(process.execPath,['tests/journey-preview.cjs'],{env:{...process.env,RAIKIBA_FIXTURE_APP_ROOT:root},stdio:['ignore','pipe','inherit']});const [line]=await once(child.stdout,'data');return {child,base:line.toString().match(/http:\/\/127.0.0.1:\d+\//)[0]}}
(async()=>{fs.mkdirSync(out,{recursive:true});if(!fs.existsSync(path.join(snapshot,'index.html'))){fs.mkdirSync(snapshot,{recursive:true});execFileSync('git',['archive','--format=tar','--output='+snapshot+'.tar','cf56c91']);execFileSync('tar',['-xf',snapshot+'.tar','-C',snapshot])}const before=await fixture(snapshot),after=await fixture(process.cwd()),browser=await chromium.launch(),evidence=[];
try{for(const [width,height]of [[320,650],[390,844],[430,932],[1440,1000]])for(const theme of ['light','dark']){
 const rows={width,theme};
 for(const [stage,f]of [['before',before],['after',after]]){
  const context=await browser.newContext({viewport:{width,height},timezoneId:'Australia/Sydney',reducedMotion:'reduce'});await context.route('**/*',r=>r.request().url().startsWith(f.base)?r.continue():r.abort());const page=await context.newPage(),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));await page.goto(f.base+'?scene=camp-starlight');await page.evaluate(theme=>{const s=JSON.parse(localStorage.getItem('bloom-zen-v1'));s.theme=theme;localStorage.setItem('bloom-zen-v1',JSON.stringify(s))},theme);await page.reload();
  const measure=()=>page.evaluate(()=>Math.max(0,Math.round(document.documentElement.scrollHeight-innerHeight)));
  const shot=async label=>{await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>scrollTo(0,0));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:path.join(out,width+'-'+theme+'-'+stage+'-'+label+'.png'),animations:'disabled'})};
  await page.locator('.camp-secondary [data-view="training-camp-journey"]').click();await shot('journey');rows[stage]={journeyScroll:await measure()};
  if(stage==='after'){
   assert.equal(await page.locator('.camp-current').count(),1);assert.equal(await page.locator('.camp-chapters>li').count(),2);assert.equal(await page.locator('.camp-latest,.camp-next').count(),0);
   const original=await page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1'))),openDawn=async()=>{const collection=page.locator('.camp-collection');if(!await collection.evaluate(d=>d.open))await collection.locator('summary').click();await collection.locator('.camp-collection-item').filter({has:page.getByRole('heading',{name:'Dawn Mark',exact:true})}).getByRole('button',{name:'Open milestone',exact:true}).click()};
   await openDawn();await page.getByRole('heading',{name:'Dawn Mark',exact:true}).waitFor();await page.locator('.camp-reward.camp-celebrate').waitFor();await page.getByRole('button',{name:/^Back to Your journey$/i}).click();await openDawn();await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.camp-reward.camp-celebrate').count(),0,'automatic reveal is not duplicated');await page.getByRole('button',{name:'Replay celebration'}).click();assert.equal(await page.locator('.camp-reward.camp-celebrate').count(),1);await page.getByRole('button',{name:/^Back to Your journey$/i}).click();
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')).trainingCamp),original.trainingCamp,'opening an older reward cannot duplicate or revoke progression');
  }
  await page.getByRole('button',{name:'Your development',exact:true}).click();await shot('development');rows[stage].developmentScroll=await measure();
  if(stage==='after'){
   assert.equal(await page.getByRole('heading',{name:'Your development',exact:true}).count(),1);assert.equal(await page.locator('.camp-comparison:visible').count(),1);await page.locator('.camp-other-records>summary').click();assert(await page.locator('.camp-comparison:visible').count()>1);await page.locator('.camp-other-records>summary').click();
   await page.getByRole('button',{name:/^Back to Your journey$/i}).click();assert.equal(await page.locator('.camp-current').count(),1);
   await page.locator('nav.bottom [data-view="dinner"]').click();await page.locator('[data-action="mood"][data-mood="quick"]').click();await page.getByRole('button',{name:'Open recipe',exact:true}).first().click();await page.getByRole('button',{name:'Back to Food',exact:true}).click();assert.equal(await page.locator('[data-action="mood"][data-mood="quick"]').getAttribute('aria-pressed'),'true','Back preserves meal filters');
   await page.locator('nav.bottom [data-view="beauty"]').click();await page.locator('[data-view="appearance-morning"]').click();await page.getByRole('button',{name:'Back to Looks',exact:true}).click();assert(await page.locator('[data-view="appearance-morning"]').evaluate(b=>b===document.activeElement),'Back restores the originating control');
  }
  assert.deepEqual(errors,[]);await context.close();
 }
 assert(rows.after.journeyScroll<rows.before.journeyScroll,'Journey requires less scrolling');assert(rows.after.developmentScroll<rows.before.developmentScroll,'Development requires less scrolling');evidence.push(rows);console.log('PASS end-to-end Back, older rewards, no duplicate reveal/headings and less scrolling:',JSON.stringify(rows));
}fs.writeFileSync(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2));}finally{await browser.close();before.child.kill();after.child.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
