/* Run with node tests/journey-preview.cjs. Each launch uses a fresh loopback origin. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const Q = require('../wedding-quest.js');
const Camp = require('../training-camp.js');
const root = process.env.RAIKIBA_FIXTURE_APP_ROOT || path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const recipe = {
  id: 'preview-tofu', title: 'Garlic tofu bowl', servings: '2 servings', artworkId: 'garlic-tofu-bowl',
  ingredients: ['200 g firm tofu', '100 g broccoli', '150 g cooked rice'],
  steps: ['Pan-fry the tofu until golden. Serve with rice and broccoli.'],
  notes: '', createdAt: '2026-12-05T00:00:00Z'
};
const stock = [
  {id:'tofu', name:'firm tofu', amount:200, unit:'g', precision:'exact'},
  {id:'broccoli', name:'broccoli', amount:100, unit:'g', precision:'exact'},
  {id:'rice', name:'cooked rice', amount:150, unit:'g', precision:'exact'}
];
// Owner-facing Food preview uses a complete existing dish. Other minimal fixtures remain stable for domain regression checks.
if(process.env.RAIKIBA_COMPLETE_FOOD_PREVIEW==='1'){
 const catalogue={};require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'recipe-drafts.js'),'utf8'),{window:catalogue});
 const full=catalogue.BloomRecipeDrafts.drafts.find(r=>r.key==='garlic-tofu-bowl');
 Object.assign(recipe,{draftKey:full.key,servings:full.servings,ingredients:[...full.ingredients],steps:[...full.steps],notes:full.notes});
 const core=require('../bloom-core');stock.splice(0,stock.length,...full.ingredients.map(line=>core.parse(line)).filter(r=>!r.optional).map((r,i)=>({id:i===0?'tofu':'food-'+i,name:r.name,amount:['g','ml','pieces','packs'].includes(r.unit)?r.amount:null,unit:['g','ml','pieces','packs'].includes(r.unit)?r.unit:'ml',precision:['g','ml','pieces','packs'].includes(r.unit)?'exact':'presence_only',descriptor:['g','ml','pieces','packs'].includes(r.unit)?'':'Recorded presence; check quantity'})));
}
const scenes = {
  morning: {time:'2026-12-10T09:00:00', stock, theme:'light'},
  focus: {time:'2026-12-10T15:00:00', stock, theme:'light'},
  evening: {time:'2026-12-10T21:00:00', stock, theme:'dark'},
  ready: {time:'2026-12-10T18:00:00', stock, theme:'light'},
  shopping: {time:'2026-12-10T18:00:00', stock:stock.slice(0,1), theme:'dark'},
  returning: {time:'2026-12-10T13:00:00', stock, theme:'dark'},
  archived: {time:'2027-01-02T18:00:00', stock, theme:'light'}
};
// Reviewable chapters on a disposable origin, generated from synthetic native records.
const campRoutines={
  a:{moves:[['Dead bug',4],['Incline push-up',5],['Glute bridge',6]]},
  b:{moves:[['One-arm dumbbell row',5],['Side kicks',5],['Dead bug',4]]},
  c:{moves:[['Side kicks',5],['Glute bridge',6],['Dead bug',4]]}
};
for(const [name,count]of [['camp-dawn',3],['camp-lantern',6],['camp-starlight',9],['camp-ongoing',15]]){
  const record={trainingCamp:{startedOn:'2026-12-10'},trainingLogs:[]};
  for(let day=0;day<count;day++){
    const routine=['a','b','a','c','a','b','c','a','b','c','a','b','c','a','b'][day];
    const date=new Date(Date.UTC(2026,11,10+day*2)).toISOString().slice(0,10);
    record.trainingLogs.push(...campRoutines[routine].moves.map(([exercise,reps],move)=>({id:'camp-demo-'+day+'-'+move,date,createdAt:date+'T02:00:00Z',kind:'set',homeRoutine:routine,exercise,reps:reps+(day>=6?1:0),load:null})));
    Camp.reconcile(record,campRoutines,date);
  }
  const date=new Date(Date.UTC(2026,11,10+(count-1)*2+(count===15?2:0))).toISOString().slice(0,10);
  scenes[name]={time:date+'T13:00:00',stock,theme:'dark',...record};
}
scenes['personal-best']={time:'2026-12-12T15:00:00',stock,theme:'light',trainingCamp:{startedOn:'2026-12-10'},trainingLogs:[{id:'personal-baseline',date:'2026-12-10',createdAt:'2026-12-10T02:00:00Z',kind:'set',homeRoutine:'a',exercise:'Dead bug',reps:4,load:null},{id:'personal-back',date:'2026-12-10',createdAt:'2026-12-10T03:00:00Z',kind:'set',homeRoutine:'b',exercise:'Side kicks',reps:5,load:null}]};
scenes['lantern-studio']={...scenes['camp-lantern'],theme:'light'};
scenes['training-review']={...scenes['personal-best'],trainingLogs:[...scenes['personal-best'].trainingLogs,...campRoutines.a.moves.map(([exercise,reps],homeSlot)=>({id:'review-demo-'+homeSlot,date:'2026-12-12',createdAt:'2026-12-12T02:00:00Z',kind:'set',homeRoutine:'a',homeSlot,exercise,reps,load:null})),{id:'review-extra',date:'2026-12-12',createdAt:'2026-12-12T02:10:00Z',kind:'set',homeRoutine:'a',homeExtra:true,exercise:'Goblet squat',reps:8,load:5}]};
const types = {'.jpg':'image/jpeg', '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.webp':'image/webp',
  '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.wasm':'application/wasm', '.woff2':'font/woff2'};
function render(scene, fixture) {
  const weddingQuest = {...Q.fresh(), joined:true, habits:true};
  for (const key of ['morning','meals','recovery','focus']) Q.editDay(weddingQuest, Q.START, key, true);
  const seed = {schemaVersion:3, theme:fixture.theme, page:'today', welcomeSeen:true,
    stockItems:fixture.stock, userRecipes:[recipe], weddingQuest};
  if(fixture.trainingCamp){seed.trainingCamp=fixture.trainingCamp;seed.trainingLogs=fixture.trainingLogs;}
  const weekly = {weeks:{'2026-12-07':{days:{'2026-12-10':{id:recipe.id,title:recipe.title}}}}};
  // Keep the scenario on its original device-local day during the interaction.
  const setup = `<script>
    (() => {
      const OriginalDate = Date;
      const start = OriginalDate.parse(${JSON.stringify(fixture.time)});
      const elapsed = performance.now();
      window.Date = class extends OriginalDate {
        constructor(...args) { super(...(args.length ? args : [Date.now()])); }
        static now() { return start + performance.now() - elapsed; }
      };
      if (localStorage.getItem('raikiba-preview-scene') !== ${JSON.stringify(scene)}) {
        localStorage.clear();
        localStorage.setItem('bloom-zen-v1', ${JSON.stringify(JSON.stringify(seed))});
        localStorage.setItem('levelup-mealplan-v1', ${JSON.stringify(JSON.stringify(weekly))});
        localStorage.setItem('raikiba-day-entry-v1', '{"day":"2026-12-06","minute":600}');
        localStorage.setItem('raikiba-preview-scene', ${JSON.stringify(scene)});
      }
      if (${JSON.stringify(scene)} === 'evening') {
        localStorage.setItem('raikiba-wedding-schedule-v1', '{"start":"2026-12-06","bedtime":90,"duration":480}');
      }
      window.RAIKIBA_SYNC_CONFIG = {url:'https://preview.invalid', key:'synthetic'};
      window.RAIKIBA_PERSONAL_PREVIEW_URL = ${JSON.stringify(process.env.RAIKIBA_PERSONAL_PREVIEW_URL||'')};
    })();
  </script>`;
  return fs.readFileSync(path.join(root,'index.html'),'utf8').replace('<head>', '<head>' + setup);
}
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  res.setHeader('Content-Security-Policy', "connect-src 'self'; frame-src 'self'; form-action 'self'; worker-src 'self' blob:");
  res.setHeader('Cache-Control', 'no-store');
  if (url.pathname === '/') {
    const candidate = url.searchParams.get('scene');
    const scene = Object.hasOwn(scenes, candidate) ? candidate : 'ready';
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(render(scene, scenes[scene]));
  }
  // Serve only app scripts, styles and assets. The preview does not install a service worker.
  const file = path.resolve(root, '.' + url.pathname);
  if (!file.startsWith(root + path.sep) || file === path.join(root, 'service-worker.js') ||
      !types[path.extname(file)] || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader('Content-Type', types[path.extname(file)]);
  fs.createReadStream(file).pipe(res);
});
server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  for (const scene of Object.keys(scenes)) console.log(scene + '  http://127.0.0.1:' + port + '/?scene=' + scene);
});
