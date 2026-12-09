/* Original single-screen workout, native XP and private Looks regression evidence. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{chromium}=require('playwright');
const out=path.resolve('clean-training-review');
async function run(){
 fs.mkdirSync(out,{recursive:true});
 const server=spawn(process.execPath,['tests/journey-preview.cjs'],{stdio:['ignore','pipe','inherit']});let browser;
 try{
  const [line]=await once(server.stdout,'data'),base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch();
  for(const [width,height]of [[320,650],[390,844],[1440,1000]])for(const theme of ['light','dark']){
   const context=await browser.newContext({viewport:{width,height},timezoneId:'Australia/Sydney',reducedMotion:'reduce'});
   await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   const page=await context.newPage(),errors=[];page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));
   const name=width+'-'+theme;
   const capture=async label=>{
    await page.locator('#content img[src]:not([src=""]):not([data-pfile])').evaluateAll(async images=>{await Promise.all(images.map(async img=>{img.loading='eager';await img.decode()}))});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.screenshot({path:path.join(out,name+'-'+label+'.png'),animations:'disabled'});
   };
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));
   const active=async()=>((await save()).trainingLogs||[]).filter(l=>!l.voided);
   await page.goto(base+'?scene=focus');
   await page.evaluate(theme=>{const r=JSON.parse(localStorage.getItem('bloom-zen-v1'));r.theme=theme;localStorage.setItem('bloom-zen-v1',JSON.stringify(r));},theme);
   await page.reload();await page.locator('.training-camp').waitFor();
   await page.locator('.camp-utilities [data-view="camp-care"]').click();
   const weekly=page.locator('.camp-weekly-host');
   assert.equal(await weekly.locator('[data-action="care-tap"]').count(),8);
   await weekly.scrollIntoViewIfNeeded();await capture('01-preferred-care');
   const offline=page.locator('.today-offline').filter({has:page.getByText('Go offline',{exact:true})});
   await offline.locator('summary').click();await offline.scrollIntoViewIfNeeded();await capture('02-go-offline');
   await page.locator('nav.bottom [data-page="today"]').click();
   await page.locator('.training-camp .camp-primary').click();
   await page.locator('[data-home-clean]').waitFor();
   assert.equal(await page.locator('.home-clean h1').innerText(),'Dead bug');
   assert.equal(await page.locator('.home-clean [data-home-done]').count(),1);
   assert.equal(await page.locator('[data-home-timer],.home-session-progress,.camp-warmup').count(),0,'no added panels inside the workout');
   const action=await page.locator('[data-home-done]').boundingBox();
   assert(action.height>=44&&action.y+action.height<height-60,'Done fits the initial phone screen: '+JSON.stringify(action));
   assert(await page.locator('.home-clean .wx2-tips').evaluate(d=>!d.open));
   assert(await page.locator('.home-clean .wx3-opts').evaluate(d=>!d.open));
   await capture('03-original-workout');
   await page.getByRole('button',{name:'More reps',exact:true}).click();
   assert.equal(await page.getByLabel('Reps completed per side',{exact:true}).inputValue(),'5');
   await page.evaluate(()=>{const Prior=Date;window.cleanNow=Prior.now();window.Date=class extends Prior{constructor(...args){super(...(args.length?args:[window.cleanNow]))}static now(){return window.cleanNow}}});
   await page.evaluate(()=>{const form=document.querySelector('.home-clean-form');form.requestSubmit();form.requestSubmit()});
   assert.equal((await active()).length,1,'repeated submission cannot duplicate a set');
   await page.getByRole('dialog',{name:'Rest',exact:true}).waitFor();await capture('04-original-timer');
   await page.locator('.wx3-rest [data-r="add"]').click();
   assert.equal(await page.locator('.wx3-rest-num').innerText(),'60');
   await page.evaluate(()=>window.cleanNow+=61000);
   await page.locator('.wx3-rest').waitFor({state:'hidden'});
   assert.equal((await active()).length,1,'elapsed rest never records another movement');
   assert.equal(await page.locator('.home-clean .wx2-xp').innerText(),'+10 XP');await capture('05-earned-xp');
   await page.getByRole('button',{name:'Undo set',exact:true}).click();assert.equal((await active()).length,0);
   await page.locator('[data-home-done]').click();await page.locator('.wx3-rest [data-r="skip"]').click();
   await page.locator('[data-home-next-move]').click();
   assert.equal(await page.locator('.home-clean h1').innerText(),'Incline push-up');
   await page.reload();await page.locator('.training-camp .camp-primary').click();
   assert.equal(await page.locator('.home-clean h1').innerText(),'Incline push-up','resume derives the next movement from saved native records');
   await page.locator('[data-home-done]').click();await page.locator('.wx3-rest [data-r="skip"]').click();
   await page.locator('[data-home-next-move]').click();await page.locator('[data-home-done]').click();
   await page.locator('[data-home-complete]').waitFor();assert.equal((await active()).length,3);
   assert.match(await page.locator('.home-clean-finish').innerText(),/30 XP recorded/);
   assert.equal((await save()).trainingWorkoutDraft,undefined,'home training does not create or replace a gym draft');
   await capture('06-happy-completion');
   await page.locator('[data-home-finish]').click();
   assert.equal(await page.locator('.camp-progress progress').getAttribute('value'),'1');
   await capture('07-camp-progress');
   assert.deepEqual(errors,[]);await context.close();
   console.log('PASS original one-screen workout, initial CTA, original ring timer, XP, undo, reload and canonical Camp progress:',name);
  }
  await privateLooks(browser,base);await recoveryCue(browser,base);await recordDemo(browser,base);
 }finally{await browser?.close();server.kill()}
}
async function recordDemo(browser,base){
 const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney',recordVideo:{dir:path.join(out,'video'),size:{width:390,height:844}}});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const page=await context.newPage();
 await page.goto(base+'?scene=focus');await page.locator('.training-camp .camp-primary').click();await page.waitForTimeout(1400);
 await page.locator('[data-home-done]').click();await page.locator('.wx3-rest').waitFor();await page.waitForTimeout(3500);
 await page.locator('.wx3-rest [data-r="skip"]').click();await page.waitForTimeout(1100);
 await page.locator('[data-home-next-move]').click();await page.waitForTimeout(900);await page.locator('[data-home-done]').click();
 await page.locator('.wx3-rest [data-r="skip"]').click();await page.locator('[data-home-next-move]').click();await page.locator('[data-home-done]').click();
 await page.locator('[data-home-complete]').waitFor();await page.waitForTimeout(1400);
 const video=page.video();await context.close();await video.saveAs(path.join(out,'restored-workout-demo.webm'));
 console.log('PASS real-time original workout, ring timer, XP and happy completion demo recorded');
}
async function recoveryCue(browser,base){
 const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney'});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const page=await context.newPage();
 try{
  await page.goto(base+'?scene=focus');
  await page.evaluate(()=>{const state=JSON.parse(localStorage.getItem('bloom-zen-v1'));state.physioPlan={status:'active',startedOn:'2026-12-10'};localStorage.setItem('bloom-zen-v1',JSON.stringify(state));});
  await page.reload();await page.locator('nav.bottom [data-view="training"]').click();await page.locator('#content [data-view="training-home-preview"]').click();await page.locator('#content [data-view="wedding-home"]').click();
  assert.match(await page.locator('.home-clean .wx2-safe').innerText(),/prescribed rehab first/);
  await page.locator('.home-clean .wx3-opts > summary').click();
  assert(await page.locator('.home-clean [data-view="training-knee"]').isVisible());
  console.log('PASS existing prescribed recovery cue and rehab entry preserved in the clean screen');
 }finally{await context.close()}
}
async function privateLooks(browser,base){
 const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney'});
 let privateRequests=0,failPictures=true;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="400"><rect width="480" height="400" fill="#dbe5d5"/><circle cx="240" cy="145" r="70" fill="#b3c5a6"/><path d="M100 340Q240 170 380 340" fill="#6d846a"/><text x="240" y="380" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#233e31">Synthetic private reference</text></svg>';
 await context.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(req.url().startsWith(base)){
   if(url.pathname==='/'){
    const response=await route.fetch(),headers={...response.headers()};delete headers['content-security-policy'];
    return route.fulfill({response,headers,body:(await response.text()).replace("url:'https://preview.invalid'","url:'https://private-fixture.invalid'")});
   }return route.continue();
  }
  if(url.origin!=='https://private-fixture.invalid')return route.abort();
  const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};
  const reply=json=>route.fulfill({json,headers});
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
  if(url.pathname==='/auth/v1/token')return reply({access_token:'synthetic',refresh_token:'synthetic',expires_in:3600});
  if(url.pathname==='/auth/v1/logout')return reply({});
  if(url.pathname.startsWith('/storage/v1/object/sign/private/'))return route.fulfill({contentType:'image/svg+xml',body:svg,headers});
  assert.equal(req.headers().authorization,'Bearer synthetic');
  if(url.pathname==='/storage/v1/object/sign/private'){
   privateRequests++;return reply(failPictures?[]:req.postDataJSON().paths.map(path=>({path,signedURL:'/object/sign/private/'+encodeURIComponent(path)+'?token=synthetic'})));
  }
  if(url.pathname.includes('/storage/'))return reply(null);
  if(url.pathname.endsWith('/saves'))return reply([]);
  if(url.pathname.endsWith('/push_save'))return reply({ok:true,version:1});
  return reply([]);
 });
 const page=await context.newPage();page.setDefaultTimeout(9000);
 try{
  await page.goto(base+'?scene=focus');await page.locator('nav.bottom [data-view="beauty"]').click();
  await page.locator('[data-view="appearance-looks"]').click();
  await page.getByRole('button',{name:'Open sign-in',exact:true}).waitFor();assert.equal(privateRequests,0);
  await page.screenshot({path:path.join(out,'looks-01-private-access.png')});
  await page.getByRole('button',{name:'Open sign-in',exact:true}).click();
  await page.locator('#rkSyncEmail').fill('fixture@example.invalid');await page.locator('#rkSyncPw').fill('synthetic-fixture');
  await page.locator('[data-sync="signin"]').click();await page.waitForFunction(()=>RaiKibaSync.signedIn());
  await page.locator('nav.bottom [data-view="beauty"]').click();await page.locator('[data-view="appearance-looks"]').click();
  await page.getByRole('button',{name:'Retry pictures',exact:true}).waitFor();
  await page.screenshot({path:path.join(out,'looks-02-retry.png')});failPictures=false;
  await page.getByRole('button',{name:'Retry pictures',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#luApp #hero img')?.naturalWidth>0);
  assert(await page.locator('#privateLookStatus').isHidden());
  await page.screenshot({path:path.join(out,'looks-03-loaded-synthetic-reference.png')});
  await page.locator('nav.bottom [data-page="library"]').click();await page.locator('[data-view="settings"]').first().click();
  await page.locator('[data-sync="signout"]').click();
  await page.locator('nav.bottom [data-view="beauty"]').click();await page.locator('[data-view="appearance-looks"]').click();
  await page.getByRole('button',{name:'Open sign-in',exact:true}).waitFor();
  assert.equal(await page.locator('img[data-pfile][src]').count(),0);
  console.log('PASS private Looks sign-in route, failed request, retry, loaded synthetic references and sign-out cleanup');
 }finally{await context.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
