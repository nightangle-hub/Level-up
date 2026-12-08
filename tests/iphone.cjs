/* WebKit mobile checks. Safe-area and keyboard geometry are explicit simulations,
   not a claim of physical iPhone/Safari or VoiceOver acceptance. Synthetic data only. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{webkit,devices}=require('playwright');
const out='iphone-review';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=spawn(process.execPath,['tests/journey-preview.cjs'],{stdio:['ignore','pipe','inherit'],env:{...process.env,RAIKIBA_PERSONAL_PREVIEW_URL:''}});
 let browser;
 try{
  const [line]=await once(server.stdout,'data'),base=line.toString().match(/http:\/\/127.0.0.1:\d+\//)[0];
  browser=await webkit.launch();const evidence=[];
  const profiles=[['SE',375,667,20,0,0],['13',390,844,47,34,0],['Pro-Max',430,932,59,34,0],['landscape',844,390,0,21,44]];
  for(const [name,width,height,top,bottom,side] of profiles)for(const theme of ['light','dark']){
   const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height},screen:{width,height},timezoneId:'Australia/Sydney',reducedMotion:'reduce',serviceWorkers:'block'});
   await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   await context.addInitScript(()=>{
    // WebKit desktop cannot display the iOS keyboard. Exercise the viewport contract.
    const viewport=new EventTarget();window.iphoneViewport={height:null,top:0,scale:1};
    Object.defineProperties(viewport,{height:{get:()=>window.iphoneViewport.height??innerHeight},offsetTop:{get:()=>window.iphoneViewport.top},scale:{get:()=>window.iphoneViewport.scale}});
    Object.defineProperty(window,'visualViewport',{configurable:true,value:viewport});
   });
   const p=await context.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
   p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
   const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));
   const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   async function safe(){await p.evaluate(({top,bottom,side})=>{const s=document.documentElement.style;s.setProperty('--rk-safe-top',top+'px');s.setProperty('--rk-safe-bottom',bottom+'px');s.setProperty('--rk-safe-left',side+'px');s.setProperty('--rk-safe-right',side+'px');window.dispatchEvent(new Event('resize'))},{top,bottom,side});await settle();}
   async function scene(key){await p.goto(base+'?scene='+key);await p.evaluate(theme=>{const s=JSON.parse(localStorage.getItem('bloom-zen-v1'));s.theme=theme;localStorage.setItem('bloom-zen-v1',JSON.stringify(s))},theme);await p.reload();await safe();await p.locator('.training-camp').waitFor();}
   async function shot(label){await p.evaluate(()=>document.fonts.ready);await p.locator('#content img[src]:not([src=""]):not([data-pfile])').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()})));await settle();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:path.join(out,name+'-'+theme+'-'+label+'.png'),animations:'disabled',scale:'css'});}
   async function reachable(locator){await locator.scrollIntoViewIfNeeded();await settle();assert(await locator.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),'44 px target remains reachable');}
   await scene('focus');await shot('01-today');
   const nav=p.locator('nav.bottom');assert.equal(await nav.evaluate(e=>parseFloat(getComputedStyle(e).paddingBottom)),Math.max(10,bottom));
   assert((await p.locator('.header').boundingBox()).y>=top+19);
   const moss=await p.locator('#bloomCompanion .buddy-handle').boundingBox();assert(moss.y>=top&&moss.x>=side&&moss.x+moss.width<=width-side,'Moss also respects the safe area');
   await p.locator('.training-camp .camp-primary').tap();await p.locator('[data-home-clean]').waitFor();await reachable(p.locator('[data-home-done]'));await shot('10-home-workout');
   await p.locator('nav.bottom [data-view="training"]').tap();await p.locator('[data-action="workout-start"]').tap();await shot('02-train');
   const reps=p.locator('[data-workout-value="reps"]');await reps.fill('8');await p.locator('[data-workout-value="load"]').fill('5');await p.locator('[data-wx3="done"]').tap();
   await p.getByRole('dialog',{name:'Rest',exact:true}).waitFor();assert.equal(await p.locator('#app').getAttribute('inert'),'');
   assert.equal(await p.locator('.wx3-rest').evaluate(e=>parseFloat(getComputedStyle(e).paddingTop)),Math.max(20,top));
   if(name==='landscape')assert.equal(await p.locator('.wx3-rest').evaluate(e=>getComputedStyle(e).display),'grid');
   for(const control of await p.locator('.wx3-rest-actions button').all()){const box=await control.boundingBox();assert(box.y>=top&&box.y+box.height<=height-bottom,'timer actions fit the safe visible area');}
   const recorded=await save(),xp=await p.evaluate(()=>BloomCore.trainingXP(JSON.parse(localStorage.getItem('bloom-zen-v1'))).total);
   await reachable(p.getByRole('button',{name:'Skip rest',exact:true}));await shot('03-rest');
   await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.dataset.r),'add');
   await p.keyboard.press('Shift+Tab');assert.equal(await p.evaluate(()=>document.activeElement.dataset.r),'skip');
   const initial=Number(await p.locator('.wx3-rest-num').innerText());
   await p.evaluate(()=>{const now=Date.now;window.iphoneTimerOffset=15000;Date.now=()=>now()+window.iphoneTimerOffset;window.dispatchEvent(new Event('focus'));});
   const returned=Number(await p.locator('.wx3-rest-num').innerText());assert(returned<=initial-14&&returned>0,'return uses deadline, not a restarted countdown');
   await p.getByRole('button',{name:'+15 s',exact:true}).tap();assert(Number(await p.locator('.wx3-rest-num').innerText())>=returned+14);
   await p.evaluate(()=>{window.iphoneTimerOffset=90000;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});
   await p.locator('.wx3-rest').waitFor({state:'detached'});assert.equal(await p.locator('#app').getAttribute('inert'),null);assert.deepEqual((await save()).trainingLogs,recorded.trainingLogs);
   assert.equal(await p.evaluate(()=>BloomCore.trainingXP(JSON.parse(localStorage.getItem('bloom-zen-v1'))).total),xp);
   await p.locator('.wx3-opts>summary').tap();await p.getByRole('button',{name:'Review and finish',exact:true}).tap();await shot('04-summary');
   await p.getByRole('button',{name:'Add an exercise',exact:true}).tap();await p.getByLabel('Exercise',{exact:true}).selectOption('x:');
   const custom=p.getByLabel('Exercise name',{exact:true});await custom.fill('Extra practice');assert(await custom.evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=16));
   await p.evaluate(()=>{window.iphoneViewport.height=Math.max(180,innerHeight-300);visualViewport.dispatchEvent(new Event('resize'));});
   await p.waitForFunction(()=>document.documentElement.hasAttribute('data-keyboard-open'));assert.equal(await nav.isVisible(),false);
   await settle();const field=await custom.boundingBox(),visible=await p.evaluate(()=>visualViewport.height);assert(field.y>=15&&field.y+field.height<=visible-14,'typing field remains in the visible viewport: '+JSON.stringify({field,visible,geometry:await p.evaluate(()=>({height:innerHeight,y:scrollY,total:document.documentElement.scrollHeight}))}));
   await p.evaluate(()=>{scrollTo({top:0,behavior:'instant'});visualViewport.dispatchEvent(new Event('scroll'));});await settle();assert.equal(await p.evaluate(()=>scrollY),0,'viewport updates do not fight deliberate scrolling');
   await p.evaluate(()=>{window.iphoneViewport.scale=2;visualViewport.dispatchEvent(new Event('resize'));});await settle();assert.equal(await p.locator('html').getAttribute('data-keyboard-open'),null,'pinch zoom is not mistaken for typing');
   await p.evaluate(()=>{document.activeElement.blur();window.iphoneViewport.height=null;window.iphoneViewport.scale=1;visualViewport.dispatchEvent(new Event('resize'));});await settle();assert(await nav.isVisible());
   await p.getByRole('button',{name:'Add to workout',exact:true}).tap();await p.getByRole('heading',{name:'Extra practice',exact:true}).waitFor();assert.deepEqual((await save()).trainingLogs,recorded.trainingLogs);
   await p.goBack();await p.getByRole('heading',{name:'Review your workout',exact:true}).waitFor();await p.goForward();await p.getByRole('heading',{name:'Extra practice',exact:true}).waitFor();await p.getByRole('button',{name:'Workout summary',exact:true}).tap();
   await p.getByRole('button',{name:'Edit recorded sets',exact:true}).tap();await p.getByRole('button',{name:'Edit Chest press',exact:true}).tap();await p.getByLabel('Reps completed',{exact:true}).fill('9');await p.getByRole('button',{name:'Save changes',exact:true}).tap();await p.getByRole('heading',{name:'Edit recorded sets',exact:true}).waitFor();assert.equal((await save()).trainingLogs.length,1);assert.equal((await save()).trainingLogs[0].id,recorded.trainingLogs[0].id);await shot('05-correction');
   await p.getByRole('button',{name:'Workout summary',exact:true}).tap();await p.getByRole('heading',{name:'Review your workout',exact:true}).waitFor();
   await p.locator('nav.bottom [data-view="dinner"]').tap();await p.locator('.recipe-picture').first().locator('..').getByRole('button',{name:'Open recipe'}).tap();await reachable(p.getByRole('button',{name:'I cooked this',exact:true}));await shot('06-recipe');await p.goBack();
   await p.locator('nav.bottom [data-view="beauty"]').tap();await p.locator('[data-view="appearance-looks"]').tap();await p.getByText('This sample preview cannot sign in. Your saved pictures are available in your signed-in app.',{exact:true}).waitFor();assert.equal(await p.locator('img[data-pfile][src]').count(),0);await shot('07-looks');
   await p.locator('nav.bottom [data-page="today"]').tap();await p.locator('[data-view="training-camp-journey"]').tap();await p.locator('.camp-path').waitFor();await shot('08-journey');
   await scene('camp-lantern');const earned=await save();await p.locator('.training-camp .camp-primary').tap();await p.getByRole('heading',{name:'Lantern Studio',exact:true}).waitFor();await shot('09-reward');await reachable(p.getByRole('button',{name:'Continue your journey',exact:true}));assert.deepEqual((await save()).trainingCamp,earned.trainingCamp);
   assert.deepEqual(errors,[]);evidence.push({name,width,height,theme,engine:'WebKit',safeArea:'simulated',keyboard:'simulated VisualViewport',physicalDevice:false});await context.close();console.log('PASS iPhone WebKit layout, safe areas, keyboard contract, timer return, touch, Back/Forward, corrections and native journeys:',name,theme);
  }
  fs.writeFileSync(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2));
 }finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
