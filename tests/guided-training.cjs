/* A complete guided session and authenticated Looks loading with synthetic services only. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{chromium}=require('playwright');
const Timer=require('../training-session.js');
Timer.start({day:'2026-12-10',routine:'a',seconds:45},1000);
assert.equal(Timer.remaining(11000),35);Timer.pause(11000);assert.equal(Timer.remaining(51000),35);
Timer.extend(51000);assert.equal(Timer.remaining(71000),50);Timer.resume(71000);assert.equal(Timer.remaining(121000),0);
assert(Timer.matches('2026-12-10','a'));assert(!Timer.matches('2026-12-11','a'));Timer.clear();
assert.equal(Timer.remaining(),0);assert.throws(()=>Timer.start({day:'bad',routine:'a'}),/Invalid home timer/);
const out=path.resolve('guided-training-review');
async function run(){
 fs.mkdirSync(out,{recursive:true});
 const server=spawn(process.execPath,['tests/journey-preview.cjs'],{stdio:['ignore','pipe','inherit']});let browser;
 try{
  const [line]=await once(server.stdout,'data'),base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch();
  for(const [width,height]of [[320,650],[390,844],[1440,1000]])for(const theme of ['light','dark']){
   const recordVideo=width===390&&theme==='dark'?{dir:path.join(out,'video'),size:{width,height}}:undefined;
   const context=await browser.newContext({viewport:{width,height},timezoneId:'Australia/Sydney',reducedMotion:theme==='light'?'reduce':'no-preference',recordVideo});
   await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   const page=await context.newPage(),errors=[];page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));
   const name=width+'-'+theme;
   const capture=async label=>{
    await page.locator('#content img[src]:not([src=""]):not([data-pfile])').evaluateAll(async images=>{await Promise.all(images.map(async img=>{img.loading='eager';await img.decode()}))});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.screenshot({path:path.join(out,name+'-'+label+'.png'),animations:'disabled'});
   };
   await page.goto(base+'?scene=focus');
   await page.evaluate(theme=>{const r=JSON.parse(localStorage.getItem('bloom-zen-v1'));r.theme=theme;localStorage.setItem('bloom-zen-v1',JSON.stringify(r));},theme);
   await page.reload();await page.locator('.training-camp').waitFor();await capture('01-start');
   const weekly=page.locator('[data-wedding-detail="weekly"]');
   assert(await weekly.evaluate(panel=>panel.open),'preferred progress and care group starts open');
   assert.equal(await weekly.locator('[data-action="care-tap"]').count(),8);
   await weekly.scrollIntoViewIfNeeded();await capture('01-weekly-progress-and-care');
   const offline=page.locator('.today-offline').filter({has:page.getByText('Go offline',{exact:true})});
   await offline.locator('summary').click();await offline.scrollIntoViewIfNeeded();await capture('01-go-offline');
   await offline.getByRole('button',{name:'Start break',exact:true}).click();
   await page.getByRole('button',{name:'Resume',exact:true}).click();
   assert.equal(await page.locator('.training-camp').getAttribute('data-camp-state'),'train');
   await page.locator('.training-camp .camp-primary').click();
   await page.getByRole('heading',{name:'Strength & core',exact:true}).waitFor();
   assert.match(await page.locator('.home-session-progress').innerText(),/Move 1 of 3/);
   await page.locator('.camp-warmup > summary').click();
   await page.getByRole('button',{name:'Start 2-minute warm-up',exact:true}).click();
   assert.match(await page.locator('[data-home-time]').innerText(),/2:00|1:59/);await capture('02-warmup');
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')).trainingLogs?.length||0),0);
   await page.locator('[data-home-clock="finish"]').click();
   await page.locator('.home-exercise[data-home-next]').waitFor();await capture('03-movement');
   await page.evaluate(()=>{const Prior=Date;window.guidedNow=Prior.now();window.Date=class extends Prior{constructor(...args){super(...(args.length?args:[window.guidedNow]))}static now(){return window.guidedNow}}});
   const advance=async seconds=>page.evaluate(seconds=>{window.guidedNow+=seconds*1000;window.dispatchEvent(new Event('focus'));},seconds);
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));
   const saveSet=()=>page.locator('.home-exercise[data-home-next] .home-set-actions button').click();
   await saveSet();assert.equal((await save()).trainingLogs.length,1);await capture('04-rest');
   assert(!await page.evaluate(()=>JSON.stringify(RaiKibaSync.snapshot()).includes('raikiba-home-timer')),'temporary clocks must not enter the sync snapshot');
   assert.equal(await page.locator('[data-home-time]').innerText(),'0:45');
   await page.evaluate(()=>document.querySelector('.home-exercise[data-home-next] form').requestSubmit());
   assert.equal((await save()).trainingLogs.length,1,'rest blocks accidental double logging');
   await advance(10);assert.equal(await page.locator('[data-home-time]').innerText(),'0:35');
   await page.getByRole('button',{name:'Pause timer',exact:true}).click();await advance(20);
   assert.equal(await page.locator('[data-home-time]').innerText(),'0:35');
   await page.getByRole('button',{name:'+15 seconds',exact:true}).click();assert.equal(await page.locator('[data-home-time]').innerText(),'0:50');
   await page.getByRole('button',{name:'Resume timer',exact:true}).click();await advance(50);
   await page.getByRole('button',{name:'Continue to movement',exact:true}).waitFor();
   assert.equal((await save()).trainingLogs.length,1,'clock completion never logs exercise');
   await page.locator('[data-home-clock="finish"]').click();
   assert.match(await page.locator('.home-exercise[data-home-next] > summary').innerText(),/Incline push-up/);
   await saveSet();assert.equal((await save()).trainingLogs.length,2);
   await page.reload();await page.locator('.training-camp .camp-primary').click();await page.locator('[data-home-timer]').waitFor();
   await page.locator('[data-home-clock="finish"]').click();await saveSet();
   await page.locator('[data-home-complete]').waitFor();assert.equal((await save()).trainingLogs.length,3);
   await capture('05-session-complete');
   await page.getByRole('button',{name:'View Camp progress',exact:true}).click();
   assert.equal(await page.locator('.camp-progress progress').getAttribute('value'),'1');await capture('06-earned-progress');
   await page.goto(base+'?scene=camp-dawn');await page.locator('.camp-reveal-medal').waitFor();
   const animation=await page.locator('.camp-reveal-medal').evaluate(el=>getComputedStyle(el).animationName);
   assert.equal(animation,theme==='light'?'none':'camp-medal-arrive');
   if(recordVideo)await page.waitForTimeout(1900);
   await capture('07-dawn-reveal');assert.deepEqual(errors,[]);
   const video=page.video();await context.close();if(video)await video.saveAs(path.join(out,'guided-session-and-reveal.webm'));
   console.log('PASS guided warm-up, reps, rest, pause, extension, reload, completion and motion:',name);
  }
  await privateLooks(browser,base);
  await recordDemo(browser,base);
 }finally{await browser?.close();server.kill()}
}
async function recordDemo(browser,base){
 const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney',reducedMotion:'no-preference',recordVideo:{dir:path.join(out,'video'),size:{width:390,height:844}}});
 await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
 const page=await context.newPage();
 await page.goto(base+'?scene=focus');await page.locator('.training-camp').waitFor();await page.locator('#theme').click();
 await page.locator('.training-camp .camp-primary').click();
 await page.locator('.wedding-home-art').evaluate(img=>img.decode());
 await page.waitForTimeout(1200);
 await page.locator('.home-exercise[data-home-next] .home-set-actions button').click();
 await page.locator('[data-home-time]').waitFor();await page.waitForTimeout(4200);
 await page.locator('[data-home-clock="finish"]').click();await page.waitForTimeout(1200);
 await page.goto(base+'?scene=camp-dawn');await page.locator('.camp-reveal-medal').waitFor();await page.waitForTimeout(2100);
 const video=page.video();await context.close();await video.saveAs(path.join(out,'training-session-demo.webm'));
 console.log('PASS real-time session and reward-animation demo recorded with synthetic progress');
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
