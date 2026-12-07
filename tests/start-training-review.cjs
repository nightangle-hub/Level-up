/* Local owner review: sample progress and a separate account-capable staging origin. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const types={'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.wasm':'application/wasm'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');res.setHeader('Cache-Control','no-store');
  if(url.pathname==='/'){
    res.setHeader('Content-Type','text/html; charset=utf-8');
    const banner='<aside class="staging-account-notice" style="padding:10px 16px;font:13px/1.5 system-ui;background:#243c31;color:#fff3d5">Personal staging · Sign in to access your saved pictures and progress. Activities you record here can sync to your account. Production app code is unchanged.</aside>';
    return res.end(fs.readFileSync(path.join(root,'index.html'),'utf8').replace('<body>','<body>'+banner));
  }
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  const relative=path.relative(root,file);
  const allowed=!relative.includes(path.sep)||/^(assets|vendor|prizes)[\\/]/.test(relative);
  if(!file.startsWith(root+path.sep)||!allowed||relative==='service-worker.js'||!types[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);return res.end();
  }
  res.setHeader('Content-Type',types[path.extname(file)]);fs.createReadStream(file).pipe(res);
});
let samples;
server.listen(0,'127.0.0.1',()=>{
  const personal='http://127.0.0.1:'+server.address().port+'/';
  console.log('PERSONAL STAGING '+personal);
  samples=spawn(process.execPath,['tests/journey-preview.cjs'],{stdio:['ignore','pipe','inherit'],env:{...process.env,RAIKIBA_PERSONAL_PREVIEW_URL:personal}});
  samples.stdout.pipe(process.stdout);
});
const stop=()=>{samples?.kill();server.close();};process.on('SIGINT',stop);process.on('SIGTERM',stop);
