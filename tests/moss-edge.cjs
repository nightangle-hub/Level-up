/* Moss stays fully on screen, also where the browser shows a scrollbar. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(d=>sv.listen(0,'127.0.0.1',d));const base='http://127.0.0.1:'+sv.address().port+'/';
const b=await chromium.launch({ignoreDefaultArgs:['--hide-scrollbars']}),bad=[];let bar=0;
for(const [w,h]of [[320,640],[390,844],[820,990],[1280,800]]){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base);await p.locator('.bottom').waitFor();await p.waitForTimeout(600);
const at=()=>p.evaluate(()=>{const r=document.querySelector('#bloomCompanion').getBoundingClientRect();return{l:r.left,r:r.right,t:r.top,b:r.bottom,w:document.documentElement.clientWidth,h:innerHeight,bar:innerWidth-document.documentElement.clientWidth}});
const check=async n=>{const m=await at();bar=Math.max(bar,m.bar);if(m.l<0||m.r>m.w||m.t<0||m.b>m.h)bad.push(w+' '+n+' '+JSON.stringify(m))};
await check('start');
for(const [n,x,y]of [['right',w-1,h/2],['left',1,h/2],['top right',w-1,1],['bottom right',w-1,h-1]]){const m=await at();await p.mouse.move((m.l+m.r)/2,(m.t+m.b)/2);await p.mouse.down();await p.mouse.move(x,y,{steps:8});await p.mouse.up();await p.waitForTimeout(150);await check('drag '+n);
 if(n==='right'){await p.screenshot({path:'/tmp/moss-'+(process.env.T||'x')+'-'+w+'.png'});await p.reload();await p.locator('.bottom').waitFor();await p.waitForTimeout(600);await check('reopened');await p.setViewportSize({width:h,height:w});await p.waitForTimeout(400);await check('turned');await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400);await check('turned back')}}
if(errs.length)bad.push(errs.join());await c.close()}
await b.close();sv.close();assert(bar>0,'a scrollbar was showing');assert.deepStrictEqual(bad,[]);console.log('PASS moss-edge')})().catch(e=>{console.error(e.message);process.exit(1)});
