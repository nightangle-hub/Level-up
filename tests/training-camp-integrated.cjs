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

function fixture(appRoot) {
  const child = spawn(process.execPath, [path.join(__dirname,'journey-preview.cjs')], {
    cwd:root,
    env:{...process.env, RAIKIBA_FIXTURE_APP_ROOT:appRoot}
  });
  const url = new Promise((resolve, reject) => {
    let output = '';
    child.stdout.on('data', chunk => {
      output += chunk;
      const address = output.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
      if (address) resolve(address);
    });
    child.on('error', reject);
    child.on('exit', code => reject(Error('Fixture exited: ' + code)));
  });
  return { child, url };
}

async function seedTheme(page, url, theme) {
  await page.goto(url+'?scene=focus');
  await page.evaluate(theme => {
    const record = JSON.parse(localStorage.getItem('bloom-zen-v1'));
    localStorage.setItem('bloom-zen-v1', JSON.stringify({...record, theme}));
  },theme);
  await page.reload();
  await page.locator('#app.home-screen').waitFor();
}

async function baseline(browser, url, options, theme, name) {
  const context = await browser.newContext(options);
  try {
    const page = await context.newPage();
    await context.route('**/*', route => route.request().url().startsWith(url)?route.continue():route.abort());
    await seedTheme(page,url,theme);
    await page.screenshot({path:path.join(out,name+'-before-today.png'),animations:'disabled'});
    for (const [view,tab] of [['dinner','food'],['training','train'],['beauty','looks']]) {
      await page.locator('nav.bottom [data-view="' + view + '"]').click();
      await page.screenshot({path:path.join(out,name+'-before-'+tab+'.png'),animations:'disabled'});
    }
  } finally {
    await context.close();
  }
}

async function run() {
  const demo = fixture(root);
  const before = process.env.RAIKIBA_BASELINE_APP_ROOT && fixture(process.env.RAIKIBA_BASELINE_APP_ROOT);
  let browser;
  try {
    const url = await demo.url;
    const beforeUrl = await before?.url;
    browser = await chromium.launch();
    fs.mkdirSync(out, {recursive:true});
    for (const [width, height] of [[320,650], [390,844], [1440,1000]]) {
      for (const theme of ['light','dark']) {
        const options = {viewport:{width,height},timezoneId:'Australia/Melbourne',reducedMotion:'reduce'};
        const runName = width + '-' + theme;
        if (beforeUrl) await baseline(browser,beforeUrl,options,theme,runName);
        const context = await browser.newContext(options);
        const page = await context.newPage();
        page.setDefaultTimeout(9000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await context.route('**/*', route => route.request().url().startsWith(url)?route.continue():route.abort());
        await seedTheme(page,url,theme);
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
        const capture = async name => {
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'horizontal overflow at ' + runName + '/' + name);
          await page.evaluate(() => scrollTo(0,0));
          await page.locator('#content .recipe-picture img').evaluateAll(async images=>{
            await Promise.all(images.map(async image=>{image.loading='eager';await image.decode()}));
          });
          await page.screenshot({path:path.join(out,runName+'-'+name+'.png'),animations:'disabled'});
          if (runName === '390-dark' && ['today-training', 'today-session-and-dinner', 'today-dawn-mark'].includes(name)) {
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
          await page.getByRole('button',{name:'View Camp progress',exact:true}).click();
          assert.equal(await count(),String(expectedCount===3?0:expectedCount));
        };
        assert.equal(await count(),'0');
        const cta = await hero.locator('.camp-primary').boundingBox();
        assert(cta && cta.height >= 44 && cta.y + cta.height < height - 60, 'primary action leaves initial phone screen');
        await page.waitForFunction(() => document.querySelector('#bloomCompanion .moss-body img')?.naturalWidth > 0);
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
        const distinct = await page.evaluate(({logs, progress}) => {
          const routines = {
            a: {moves: [['Dead bug'],['Incline push-up'],['Glute bridge']]},
            b: {moves: [['One-arm dumbbell row'],['Side kicks'],['Dead bug']]}
          };
          const duplicate = logs.filter(log => log.date === '2026-12-18')
            .map((log, index) => ({...log, id: 'duplicate-' + index}));
          const future = duplicate.map(log => ({...log, date:'2026-12-19'}));
          const first = logs.find(log => log.date === '2026-12-10');
          const dayCount = records => RaiKibaTrainingCamp.completedDays(records,routines,progress.startedOn,'2026-12-18');
          return {dayCount:dayCount([...logs,...duplicate,...future]),
            corrected:dayCount(logs.map(log => log.id === first.id ? {...log, voided:true} : log))};
        },{logs:earned.trainingLogs,progress:earned.trainingCamp});
        assert.deepEqual(distinct.dayCount,['2026-12-10','2026-12-15','2026-12-18']);
        assert.deepEqual(distinct.corrected,['2026-12-15','2026-12-18']);
        assert.equal(earned.trainingCamp.earnedOn,'2026-12-18');
        assert.equal(earned.trainingLogs.length,9);
        assert.deepEqual(earned.weddingChapterAwards || [],[]);
        await capture('today-dawn-mark');
        await open();
        await page.getByRole('heading',{name:'Dawn Mark',exact:true}).waitFor();
        await capture('journey-collectible');
        await today();
        await setTime('2026-12-20T13:00:00+11:00');
        await hero.getByRole('heading',{name:'Home C · Control'}).waitFor();
        assert.equal(await count(),'0');
        await hero.getByText(/Lantern Studio/).waitFor();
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
        assert.equal(await count(),'0');
        assert.deepEqual((await state()).trainingCamp,earned.trainingCamp);
        assert.deepEqual(errors,[]);
        await context.close();
        console.log('PASS integrated Training Camp, preserved wedding and native tabs:',runName);
      }
    }
  } finally {
    await browser?.close();
    demo.child.kill();
    before?.child.kill();
  }
}

run().catch(error => {console.error(error);process.exitCode = 1;});
