/* Browser walkthrough of the actual app using a disposable loopback origin. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');
const Core = require('../bloom-core.js');
const Backup = require('../prizes/backup.js');

const out = path.resolve('camp-integrated-review');
const root = path.resolve(__dirname, '..');
const legacy = {schemaVersion:3, theme:'light', page:'today', welcomeSeen:true, userRecipes:[]};
const progress = {startedOn:'2026-12-10', earnedOn:'2026-12-18'};
assert.equal(Core.validate(legacy), legacy);
assert.throws(() => Core.validate({...legacy,trainingCamp:{...progress,earnedOn:'2026-12-09'}}), /Training Camp/);
const storage = {getItem: () => null};
assert.deepEqual(Backup.prepare(Backup.encode({...legacy,trainingCamp:progress},storage),storage).record.trainingCamp,progress);

async function run() {
  const demo = spawn(process.execPath, [path.join(__dirname,'journey-preview.cjs')], {cwd:root});
  let browser;
  try {
    const url = await new Promise((resolve, reject) => {
      let output = '';
      demo.stdout.on('data', chunk => {
        output += chunk;
        const address = output.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
        if (address) resolve(address);
      });
      demo.on('error', reject);
      demo.on('exit', code => reject(Error('Fixture exited: ' + code)));
    });
    browser = await chromium.launch();
    fs.mkdirSync(out, {recursive:true});
    for (const [width, height] of [[320,650], [390,844], [1440,1000]]) {
      for (const theme of ['light','dark']) {
        const context = await browser.newContext({viewport:{width,height},timezoneId:'Australia/Melbourne',reducedMotion:'reduce'});
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await context.route('**/*', route => route.request().url().startsWith(url)?route.continue():route.abort());
        await page.goto(url+'?scene=focus');
        // Reuse the returning fixture and replace its clock with one that supports crossing days.
        await page.evaluate(theme => {
          const record = JSON.parse(localStorage.getItem('bloom-zen-v1'));
          localStorage.setItem('bloom-zen-v1', JSON.stringify({...record, theme}));
        },theme);
        await page.reload();
        await page.locator('.training-camp[data-camp-state="train"]').waitFor();
        await page.evaluate(() => {
          const Prior = Date;
          const epoch = Prior.now();
          window.campTestTime = new Prior(epoch).toISOString();
          window.Date = class extends Prior {
            constructor(...args) { super(...(args.length ? args : [Date.now()])); }
            static now() { return Prior.parse(window.campTestTime); }
          };
        });
        const setTime = time => page.evaluate(time => {
          window.campTestTime = time;
          window.dispatchEvent(new Event('focus'));
        },time);
        const hero = page.locator('.training-camp');
        const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('bloom-zen-v1')));
        const count = () => hero.locator('progress').getAttribute('value');
        const runName = width + '-' + theme;
        const capture = async name => {
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'horizontal overflow at ' + runName + '/' + name);
          await page.evaluate(() => scrollTo(0,0));
          await page.screenshot({path:path.join(out,runName+'-'+name+'.png'),animations:'disabled'});
          if (runName === '390-dark' && ['today-training', 'today-dawn-mark'].includes(name)) {
            const preview = await page.screenshot({type:'jpeg',quality:68,animations:'disabled'});
            console.log('CAMP_REVIEW_FRAME',name,preview.toString('base64'));
          }
        };
        const nav = destination => page.locator('nav.bottom [data-view="' + destination + '"]').click();
        const today = () => page.locator('nav.bottom [data-page="today"]').click();
        const open = () => hero.locator('.camp-primary').click();
        const saveSet = () => page.locator('.home-exercise[data-home-next] .home-set-form > .home-set-actions button').click();
        const train = async (expectedCount) => {
          await open();
          await page.locator('.home-exercise[data-home-next]').waitFor();
          await saveSet();
          assert.equal((await state()).trainingCamp.earnedOn,undefined);
          await saveSet();
          await saveSet();
          await page.locator('[data-home-complete]').waitFor();
          await page.getByRole('button',{name:'Back to Today',exact:true}).click();
          assert.equal(await count(),String(expectedCount));
        };
        assert.equal(await count(),'0');
        const cta = await hero.locator('.camp-primary').boundingBox();
        assert(cta && cta.height >= 44 && cta.y + cta.height < height - 60, 'primary action leaves initial phone screen');
        await page.waitForFunction(() => document.querySelector('.camp-scene img')?.naturalWidth > 0);
        await capture('today-training');
        await hero.getByRole('button',{name:'Go lighter'}).click();
        await hero.locator('[data-camp-lighter]').waitFor();
        assert.equal(await hero.getAttribute('data-camp-state'),'recovery');
        await capture('today-recovery');
        await open();
        await page.getByRole('button',{name:'Choose recovery',exact:true}).click();
        assert.equal((await state()).weddingQuest.days['2026-12-10'].recovery,true);
        assert.equal((await state()).trainingCamp,undefined);
        await page.getByRole('button',{name:'Undo recovery',exact:true}).click();
        await today();
        await hero.getByRole('button',{name:'Usual session'}).click();
        await open();
        assert.equal((await state()).trainingCamp,undefined,'opening the guided session must not award progress');
        await page.waitForFunction(() => document.querySelector('.wedding-home-art')?.naturalWidth > 0);
        await capture('native-home-guide');
        await today();
        await train(1);
        assert.equal((await state()).trainingLogs.length,3);
        assert.equal(await hero.getAttribute('data-camp-state'),'logged');
        await setTime('2026-12-10T18:00:00+11:00');
        await page.locator('.wedding-next [data-view^="wedding-cook-"]').waitFor();
        await capture('today-session-and-dinner');
        await page.locator('.wedding-next [data-view^="wedding-cook-"]').click();
        await page.getByRole('heading',{name:'Garlic tofu bowl',exact:true}).waitFor();
        await capture('native-recipe');
        await today();
        await setTime('2026-12-11T14:00:00+11:00');
        await page.waitForFunction(() => document.querySelector('.training-camp')?.dataset.campState === 'recovery');
        assert.equal(await count(),'1');
        await setTime('2026-12-14T21:00:00+11:00');
        await page.waitForFunction(() => document.querySelector('.training-camp')?.dataset.campState === 'later');
        assert.equal(await count(),'1');
        assert.equal(await hero.locator('.camp-primary').count(),0);
        await capture('today-late-return');
        await setTime('2026-12-15T13:00:00+11:00');
        await hero.getByRole('heading',{name:'Home B'}).waitFor();
        await train(2);
        await setTime('2026-12-18T13:00:00+11:00');
        await hero.getByRole('heading',{name:'Home A'}).waitFor();
        await train(3);
        const earned = await state();
        assert.equal(earned.trainingCamp.earnedOn,'2026-12-18');
        assert.equal(earned.trainingLogs.length,9);
        assert.deepEqual(earned.weddingChapterAwards || [],[]);
        await capture('today-dawn-mark');
        await open();
        await page.getByRole('heading',{name:'Dawn Mark',exact:true}).waitFor();
        await capture('journey-collectible');
        await nav('dinner');
        await capture('food');
        await nav('training');
        await capture('train');
        await nav('beauty');
        await capture('looks');
        await today();
        await setTime('2027-01-02T18:00:00+11:00');
        await page.getByText('Wedding Ready archive',{exact:true}).waitFor();
        await page.waitForFunction(() => JSON.parse(localStorage.getItem('bloom-zen-v1')).weddingQuest.archive);
        assert.deepEqual((await state()).trainingCamp,earned.trainingCamp);
        assert.deepEqual((await state()).trainingLogs,earned.trainingLogs);
        await capture('today-wedding-archive');
        await page.reload();
        assert.equal(await count(),'3');
        assert.deepEqual((await state()).trainingCamp,earned.trainingCamp);
        assert.deepEqual(errors,[]);
        await context.close();
        console.log('PASS integrated Training Camp, preserved wedding and native tabs:',runName);
      }
    }
  } finally {
    await browser?.close();
    demo.kill();
  }
}

run().catch(error => {console.error(error);process.exitCode = 1;});
