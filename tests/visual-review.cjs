/* Capture the same synthetic journeys before and after, using the app's own navigation. */
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const sizes = [[320,740],[390,844],[768,900],[1440,900]];
const routes = {
  today: ['today'], food: ['dinner'], train: ['training'], looks: ['beauty'], more: ['library'],
  recipe: ['today','wedding-cook-preview-tofu'], shopping: ['dinner','groceries'], stock: ['dinner','stock'],
  receipt: ['dinner','receipt-scan'], home: ['today','wedding-home'],
  morning: ['today','appearance-morning'], evening: ['today','appearance-evening'],
  settings: ['library','settings'], bedtime: ['today','wedding-wind-down'], focus: ['today','wedding-focus'],
  rewards: ['library','companion-rewards']
};
const scene = {home:'morning',morning:'morning',evening:'evening',bedtime:'evening',focus:'focus'};
const output = path.resolve('visual-review');
async function launch(root) {
  const child=spawn(process.execPath,['tests/journey-preview.cjs'],{cwd:root,stdio:['ignore','pipe','inherit']});
  try {
    const [line]=await once(child.stdout,'data');
    return {child,base:new URL(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0])};
  } catch(error) { child.kill(); throw error; }
}
async function run(){
  fs.mkdirSync(output,{recursive:true});
  const targets=[['before',process.env.RAIKIBA_VISUAL_BASE]];
  if(process.env.RAIKIBA_VISUAL_COMPARE==='1')targets.push(['after',process.cwd()]);
  const browser=await chromium.launch();
  const results=[];
  try{
    for(const [stage,root] of targets){
      const {child,base}=await launch(root);
      try{
        for(const [width,height] of sizes)for(const theme of ['light','dark']){
          const context=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,
            timezoneId:'Australia/Sydney',serviceWorkers:'block',reducedMotion:'reduce'});
          await context.route('**/*',r=>r.request().url().startsWith(base.href)?r.continue():r.abort());
          try{
            for(const [name,[tab,view]] of Object.entries(routes)){
              const page=await context.newPage();
              page.setDefaultTimeout(2600);
              const errors=[];
              page.on('pageerror',e=>errors.push(e.message));
              try{
                const url=new URL('?scene='+(scene[name]||'ready'),base);
                await page.addInitScript(theme=>{
                  const set=Storage.prototype.setItem;
                  Storage.prototype.setItem=function(key,value){
                    if(key==='bloom-zen-v1'){
                      const record=JSON.parse(value);
                      record.theme=theme;
                      value=JSON.stringify(record);
                    }
                    return set.call(this,key,value);
                  };
                },theme);
                await page.goto(url.href);
                await page.locator('#bloomWelcome[aria-hidden="true"]').waitFor({state:'attached'});
                await page.locator('nav.bottom').locator('[data-page="'+tab+'"],[data-view="'+tab+'"]').first().click();
                if(name==='home'){
                  await page.locator('.wedding-next [data-view="appearance-morning"]').click();
                  await page.getByRole('button',{name:'Finish routine',exact:true}).click();
                }
                if(name==='bedtime'){
                  await page.locator('.wedding-next [data-view="appearance-evening"]').click();
                  await page.getByRole('button',{name:'Finish routine',exact:true}).click();
                }
                if(view)await page.locator('#content [data-view="'+view+'"]').first().click();
                await page.evaluate(()=>window.scrollTo(0,0));
                await page.locator('#content').evaluate(el=>el.getBoundingClientRect());
                const info=await page.evaluate(()=>{
                  const rect=selector=>{const el=document.querySelector(selector);if(!el)return null;const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
                  return {heading:document.querySelector('#content h1,.wedding-quest h2')?.innerText,overflow:document.documentElement.scrollWidth-innerWidth,
                    header:rect('.header'),card:rect('.wedding-next'),nav:rect('nav.bottom'),
                    moss:rect('#bloomCompanion'),main:rect('#content'),theme:document.querySelector('#app').classList.contains('dark')?'dark':'light'};
                });
                const stem=[stage,width,theme,name].join('-');
                await page.screenshot({path:path.join(output,stem+'.png'),animations:'disabled'});
                if(process.env.RAIKIBA_VISUAL_SAMPLES==='1'&&((width===390&&theme==='light'&&['today','morning','settings'].includes(name))||
                   (width===1440&&theme==='dark'&&['train','settings'].includes(name)))){
                  const jpeg=await page.screenshot({type:'jpeg',quality:30,scale:'css',animations:'disabled'});
                  console.log('VISUAL '+stem+' '+jpeg.toString('base64'));
                }
                if(process.env.RAIKIBA_VISUAL_COMPARE==='1'){
                  assert(info.overflow<=1,'horizontal overflow');
                  assert.equal(info.theme,theme,'rendered theme');
                  assert.deepEqual(errors,[]);
                }
                results.push({stage,width,theme,name,...info});
              }catch(error){results.push({stage,width,theme,name,error:error.message.split('\n')[0]});}
              finally{await page.close()}
            }
          }finally {await context.close()}
        }
      }finally{child.kill()}
    }
  }finally{await browser.close()}
  if(process.env.RAIKIBA_VISUAL_COMPARE==='1'){
    const pairBrowser=await chromium.launch();
    try{
      const names=['today','food','train','looks','more','morning','recipe','stock','settings','rewards'];
      for(const [width,height] of sizes.filter(([width])=>width===390||width===1440))for(const theme of ['light','dark']){
        for(const name of names){
          const files=['before','after'].map(stage=>path.join(output,[stage,width,theme,name].join('-')+'.png'));
          if(!files.every(file=>fs.existsSync(file)))continue;
          const sources=files.map(file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64'));
          const page=await pairBrowser.newPage({viewport:{width:width*2+40,height:height+68}});
          try{
            await page.setContent('<body style="margin:0;background:#e9ede5;color:#293a2f;font:16px system-ui"><main style="display:flex;gap:16px;padding:12px">'+sources.map((src,i)=>'<section><p style="margin:0 0 8px;font-weight:650">'+(i?'After':'Before')+'</p><img width="'+width+'" height="'+height+'" src="'+src+'"></section>').join('')+'</main></body>');
            await page.screenshot({path:path.join(output,'compare-'+width+'-'+theme+'-'+name+'.png')});
          }finally{await page.close()}
        }
      }
    }finally{await pairBrowser.close()}
  }
  fs.writeFileSync(path.join(output,'layout.json'),JSON.stringify(results,null,2));
  for(const row of results.filter(r=>r.error||r.overflow>1||r.width===390&&r.theme==='light'))console.log(JSON.stringify(row));
  assert(results.every(r=>!r.error),'Some visual review screens could not be reached');
}
run().catch(e=>{console.error(e);process.exitCode=1});
