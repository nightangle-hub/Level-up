/* Real native interactions across fifteen synthetic training days; no live services. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright');
const Core=require('../bloom-core.js');
const Backup=require('../prizes/backup.js');
const output=path.resolve('camp-progression-review');
async function run(){
  fs.mkdirSync(output,{recursive:true});
  const server=spawn(process.execPath,['tests/journey-preview.cjs'],{stdio:['ignore','pipe','inherit']});
  let browser;
  const evidence=[];
  try{
    const [line]=await once(server.stdout,'data');
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch();
    for(const [width,height]of [[320,650],[390,844],[1440,1000]])for(const theme of ['light','dark']){
      const context=await browser.newContext({viewport:{width,height},timezoneId:'Australia/Sydney',reducedMotion:'reduce',serviceWorkers:'block'});
      await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
      const page=await context.newPage();page.setDefaultTimeout(9000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      page.on('dialog',async dialog=>{errors.push(dialog.message());await dialog.dismiss()});
      const name=width+'-'+theme;
      const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-zen-v1')));
      const acknowledgeLevel=async()=>{
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const scene=page.locator('.scene-preview-dialog[open]').getByRole('button',{name:'Continue to Today',exact:true});
        if(await scene.isVisible())await scene.click();
        const dialog=page.locator('.lu-unlock');if(await dialog.isVisible())await dialog.click();
      };
      const today=async()=>{await acknowledgeLevel();await page.locator('nav.bottom [data-page="today"]').click();await acknowledgeLevel();};
      const hero=page.locator('.training-camp');
      const openHero=async()=>{await acknowledgeLevel();await hero.locator('.camp-primary').click();};
      const capture=async(scene,fullPage=false)=>{
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const levelUp=page.locator('.lu-unlock');
        if(await levelUp.isVisible()){
          await page.screenshot({path:path.join(output,name+'-'+scene+'-level-up.png'),animations:'disabled'});
          await levelUp.click();
        }
        await page.evaluate(()=>scrollTo(0,0));
        await page.locator('#content img[src]:not([src=""]):not([data-pfile])').evaluateAll(async images=>{
          await Promise.all(images.map(async img=>{img.loading='eager';await img.decode()}));
        });
        await page.locator('#content svg image').evaluateAll(async images=>{
          await Promise.all(images.map(node=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=node.getAttribute('href')})));
        });
        await page.evaluate(()=>document.fonts.ready);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+'/'+scene+' overflow');
        await page.screenshot({path:path.join(output,name+'-'+scene+'.png'),animations:'disabled',fullPage});
      };
      await page.goto(url+'?scene=focus');
      await page.evaluate(theme=>{const r=JSON.parse(localStorage.getItem('bloom-zen-v1'));r.theme=theme;localStorage.setItem('bloom-zen-v1',JSON.stringify(r));},theme);
      await page.reload();await hero.waitFor();
      await page.evaluate(()=>{
        const Prior=Date;window.campJourneyTime=Prior.now();
        window.Date=class extends Prior{constructor(...args){super(...(args.length?args:[window.campJourneyTime]))}static now(){return window.campJourneyTime}};
      });
      const setDay=async(day,hour=13)=>{
        const stamp=new Date(Date.UTC(2026,11,10+day*2,hour-11)).toISOString();
        await page.evaluate(stamp=>{window.campJourneyTime=Date.parse(stamp);window.dispatchEvent(new Event('focus'));},stamp);
      };
      await capture('01-first-light');
      const primary=await hero.locator('.camp-primary').boundingBox();
      assert(primary.height>=44&&primary.y+primary.height<height-60,'Today action is initially reachable');
      for(let day=0;day<15;day++){
        await today();await setDay(day);
        await openHero();
        await page.locator('.home-clean-form').waitFor();
        if(day===3){
          assert.match(await page.locator('.home-clean .wx2-top').innerText(),/Control & balance/i);
          await capture('04-control-unlocked');
        }
        for(let move=0;move<3;move++){
          const rest=page.locator('.wx3-rest [data-r="skip"]');if(await rest.isVisible())await rest.click();
          const next=page.locator('[data-home-next-move]');if(await next.isVisible())await next.click();
          const form=page.locator('.home-clean-form');
          const reps=form.locator('input[name="reps"]');
          // Simulate an editable user record, within the existing comfortable rep range.
          if(day===6||day===9){const current=Number(await reps.inputValue());await reps.fill(String(Math.min(current+1,8)));}
          await form.locator('[data-home-done]').click();
        }
        await page.locator('[data-home-complete]').waitFor();
        await page.locator('[data-home-finish]').click();
        const record=await save();
        assert.equal(record.trainingLogs.length,(day+1)*3,'one canonical record per set');
        if([2,5,8,14].includes(day)){
          const expected=['dawn','lantern','starlight','practice-1'][[2,5,8,14].indexOf(day)];
          assert.equal(record.trainingCamp.awards.at(-1).id,expected);
          const scene={2:'03-dawn-reveal',5:'06-lantern-reveal',8:'09-starlight-reveal',14:'15-practice-crest'}[day];
          await capture(scene);
          await openHero();
          await capture(scene+'-celebration');
          await page.getByRole('button',{name:'Continue your journey',exact:true}).click();
          await capture(scene+'-journey',true);
          await page.getByRole('button',{name:'Your development',exact:true}).first().click();
          await capture(scene+'-development',true);
          if(day>=8)assert.match(await page.locator('.camp-development').innerText(),/→/,'development uses repeated actual sets');
          await today();
        }
        if(day===3){
          await setDay(day,18);
          await page.locator('.wedding-next [data-view^="wedding-cook-"]').waitFor();
          await capture('05-session-and-dinner');
          await page.locator('.wedding-next [data-view^="wedding-cook-"]').click();
          await capture('05-native-recipe');
          assert(await page.locator('.recipe-picture img').evaluate(img=>img.complete&&img.naturalWidth>0));
          await today();
        }
      }
      const finished=await save();
      const xp=await page.evaluate(()=>{const record=JSON.parse(localStorage.getItem('bloom-zen-v1'));const withCamp=BloomCore.trainingXP(record);delete record.trainingCamp;return {withCamp,withoutCamp:BloomCore.trainingXP(record)}});
      assert.deepEqual(xp.withCamp,xp.withoutCamp,'Camp never adds a second XP source');
      assert.equal(xp.withCamp.freeSets,45,'native training still counts each recorded exercise once per day');
      assert.deepEqual(finished.trainingCamp.awards.map(a=>a.id),['dawn','lantern','starlight','practice-1']);
      assert.deepEqual(Backup.prepare(Backup.encode(finished,{getItem:()=>null}),{getItem:()=>null}).record.trainingCamp,finished.trainingCamp);
      await openHero();
      await page.getByRole('button',{name:'Continue your journey',exact:true}).click();
      await page.getByRole('button',{name:'Your development',exact:true}).first().click();
      await page.getByRole('button',{name:'Training records and corrections',exact:true}).click();
      await page.locator('.review-history>button').first().click();
      const correction=page.locator('.review-record [data-view^="training-edit-"]').first();
      const correctionID=decodeURIComponent((await correction.getAttribute('data-view')).slice(14));
      await correction.click();await page.getByRole('button',{name:'Remove this record',exact:true}).click();
      assert.deepEqual((await save()).trainingCamp,finished.trainingCamp,'native record correction cannot revoke an earned milestone');
      await page.locator('.review-removed>summary').click();
      await page.locator('[data-review-restore="'+correctionID+'"]').click();
      assert.deepEqual((await save()).trainingCamp,finished.trainingCamp,'restoring a record cannot duplicate a reward');
      await today();await setDay(16);
      assert.match(await hero.innerText(),/CHAPTER 05 \/ BALANCE · 2/i);
      assert.match(await hero.innerText(),/6 training days to Practice crest 2/);
      await capture('16-next-practice-arc');
      await hero.getByRole('button',{name:'Go lighter'}).click();
      await capture('17-recovery-with-progress');
      await openHero();
      await page.getByRole('button',{name:'Choose recovery',exact:true}).click();
      assert.deepEqual((await save()).trainingCamp,finished.trainingCamp);
      await today();await setDay(21,21);
      assert.deepEqual((await save()).trainingCamp,finished.trainingCamp,'missed days and seasonal rollover preserve receipts');
      await capture('18-late-return-and-archive');
      await page.reload();await hero.waitFor();
      assert.deepEqual((await save()).trainingCamp,finished.trainingCamp,'reload preserves receipts');
      await page.locator('nav.bottom [data-view="dinner"]').click();
      await capture('19-food-artwork');
      assert(await page.locator('.recipe-picture img').first().evaluate(img=>img.naturalWidth>0));
      await page.locator('nav.bottom [data-view="beauty"]').click();
      await capture('20-looks');
      await page.locator('#content [data-view="appearance-looks"]').click();
      await page.locator('#luApp #hero img[data-pfile]').waitFor({state:'attached'});
      await page.waitForFunction(()=>document.querySelector('#luApp #hero img')?.classList.contains('rk-locked'));
      await capture('21-looks-private-gate');
      assert.equal(await page.locator('#luApp img[data-pfile][src]').count(),0,'private images remain locked when signed out');
      assert.deepEqual(errors,[]);
      evidence.push({viewport:width,theme,trainingDays:15,sets:45,awards:finished.trainingCamp.awards,next:'practice-2',extraCampXP:0,foodImages:'decoded',privateLooks:'sign-in gate preserved'});
      await context.close();
      console.log('PASS continuing journey, room unlocks, native records, development, art and recovery:',name);
    }
    fs.writeFileSync(path.join(output,'evidence.json'),JSON.stringify(evidence,null,2));
  }finally{await browser?.close();server.kill()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
