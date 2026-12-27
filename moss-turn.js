/* Gives Moss a real body when he turns. His flat layers are wrapped around a round shape, so his face slides away, his furry back comes past and his clothes go round with him.
   Drawn only while a turning trick plays; the rest of the time he is the usual picture. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MossTurn=factory()})(globalThis,function(){
'use strict';
const DIR='assets/companion/layers/',W=560,H=600,CX=280,TAU=Math.PI*2;
/* dome = solid hat. ring = a band with things on it. held = a solid thing in his paws or on top. face = painted on the face.
   half: the clean half copied for the back. bend: how far the ends dip (or rise) compared with the middle, so brims stay level while turning. cut: no tails below this line at the back. */
const HOW={beanie:{k:'dome',half:'L',bend:48},mushroom:{k:'dome',half:'L',bend:62},sunhat:{k:'dome',half:'R',bend:52},crown:{k:'ring',half:'L',bend:40},moon:{k:'ring',half:'L',bend:75},cat_front:{k:'held',r:.01},
 scarf:{k:'ring',half:'L',bend:-62,cut:468},garland:{k:'ring',half:'L',bend:-105},velvetbow:{k:'held',r:.5},
 glasses_round:{k:'face'},glasses_star:{k:'face'},sunglasses:{k:'face'},matcha:{k:'held'},lantern:{k:'held'},storybook:{k:'held'},kopi:{k:'held'},branch:{k:'held'}};
const own={};
function load(){for(const n of ['ball','ball_back','ears','feet'])if(!own[n]){own[n]=new Image();own[n].decoding='async';own[n].src=DIR+n+'.webp'}}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
const ready=()=>['ball','ball_back','ears','feet'].every(n=>ok(own[n]));
function sheet(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});draw(x);return x.getImageData(0,0,w,h)}
/* Left and right filled edge of every row, so each row turns on its own radius. */
function rows(img){const {width:w,height:h,data}=img,l=new Float32Array(h),r=new Float32Array(h);for(let y=0;y<h;y++){let a=-1,b=-1;for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>120){if(a<0)a=x;b=x}l[y]=a<0?0:a-w/2;r[y]=a<0?0:b+1-w/2}return {l,r}}
/* Paint one wrapped layer at a turn angle. The outline eases from the front shape to the back shape; the picture is pulled in a touch at the sides so the seam is always filled. */
function wrap(out,p,turn,far){const F=p.f,w=F.width,h=F.height,cx=w/2,A=F.data,B=p.b.data,O=out.data,c0=(1+Math.cos(turn))/2,pull=1-(p.solid?.1:.2)*Math.min(1,5*Math.abs(Math.sin(turn))),{l,r}=p.rows;
 for(let y=0;y<h;y++){if(r[y]-l[y]<2)continue;const L=l[y]*c0-r[y]*(1-c0),R=r[y]*c0-l[y]*(1-c0),mid=(L+R)/2,rad=(R-L)/2,sm=(l[y]+r[y])/2,sr=(r[y]-l[y])/2*pull,x0=Math.max(0,Math.floor(cx+L)),x1=Math.min(w-1,Math.ceil(cx+R));
  for(let x=x0;x<=x1;x++){const s=(x+.5-cx-mid)/rad;if(s<-1||s>1)continue;let a=Math.asin(s);if(far)a=Math.PI-a;a-=turn;a-=TAU*Math.floor((a+Math.PI)/TAU);
   let fade=1;const near=Math.abs(a)<=Math.PI/2,src=near?A:B,sx=cx+(near?sm+sr*Math.sin(a):-sm-sr*Math.sin(a))-.5;
   const e=p.bend?(x+.5-cx)/p.wide:0,bend=p.bend?Math.round(p.bend*Math.min(1,e*e)):0,oy=y+bend;if(oy<0||oy>=h)continue;
   let i=Math.floor(sx),f=sx-i;if(i<0){i=0;f=0}if(i>w-2){i=w-2;f=1}const P=(y*w+i)*4,q=P+4,pa=src[P+3]*(1-f),qa=src[q+3]*f,al=pa+qa;if(near&&p.cut&&y>p.cut){const e=Math.abs(Math.sin(a)),v=Math.max(0,Math.min(1,(e-.7)/.28));fade=1-v*Math.min(1,2*Math.abs(Math.sin(turn)))}else fade=1;if(al*fade<2)continue;
   const o=(oy*w+x)*4,sa=al*fade/255,k=O[o+3]/255*(1-sa),t=sa+k;
   for(let c=0;c<3;c++)O[o+c]=((src[P+c]*pa+src[q+c]*qa)/al*sa+O[o+c]*k)/t;O[o+3]=t*255}}}
function half(img,side,cut){const {width:w,height:h,data}=img,o=new ImageData(new Uint8ClampedArray(data),w,h),D=o.data;for(let y=0;y<h;y++)for(let x=0;x<w>>1;x++){const l=(y*w+x)*4,r=(y*w+w-1-x)*4;for(let c=0;c<4;c++)if(side==='L')D[r+c]=data[l+c];else D[l+c]=data[r+c];if(cut&&y>cut)D[l+3]=D[r+3]=0}return o}
/* Straighten a curved brim or band before it is wrapped; wrap() curves it again on screen. */
function level(img,bend,wide){const {width:w,height:h,data}=img,o=new ImageData(w,h),D=o.data;for(let x=0;x<w;x++){const s=Math.min(1,Math.abs(x+.5-w/2)/wide),d=Math.round(bend*s*s);for(let y=0;y<h;y++){const q=y+d;if(q<0||q>=h)continue;const a=(q*w+x)*4,b=(y*w+x)*4;D[b]=data[a];D[b+1]=data[a+1];D[b+2]=data[a+2];D[b+3]=data[a+3]}}return o}
function build(moss,size){const w=size,h=Math.round(size*H/W),u=w/W,pics=new Map([...moss.querySelectorAll('.moss-in .moss-l img')].map(i=>[i.src.split('/').pop().replace('.webp',''),i])),get=n=>ok(pics.get(n))&&pics.get(n);
 const put=(x,i)=>i&&x.drawImage(i,0,0,w,h),worn=[...pics.keys()].filter(n=>HOW[n]&&get(n)),is=k=>worn.filter(n=>HOW[n].k===k);
 const bare=rows(sheet(w,h,x=>put(x,own.ball))),R=Math.max(...bare.r);
 const ball={solid:true,rows:bare,f:sheet(w,h,x=>{put(x,own.ball);['cheekL','cheekR','eyeL','eyeR','mouth',...is('face')].forEach(n=>put(x,get(n)))}),b:sheet(w,h,x=>put(x,own.ball_back))};
 const rings=[...is('ring'),...is('dome')].map(n=>{const o=HOW[n],raw=sheet(w,h,x=>put(x,get(n))),e=rows(raw),wide=Math.max(...e.r,...e.l.map(v=>-v)),bend=o.bend*u,f=level(raw,bend,wide),solid=o.k==='dome',rw=rows(f);
  if(!solid)for(let y=0;y<h;y++)if(rw.r[y]-rw.l[y]>1){rw.r[y]=wide;rw.l[y]=-wide}
  return {solid,bend,wide,cut:o.cut&&o.cut*u,f,b:half(f,o.half,o.cut&&o.cut*u),rows:rw}});
 const held=is('held').map(n=>{const o=HOW[n],c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');put(x,get(n));const e=rows(x.getImageData(0,0,w,h)),lo=Math.min(...e.l),hi=Math.max(...e.r),rad=R*(o.r||1.02);return {c,mid:(lo+hi)/2,at:Math.asin(Math.max(-1,Math.min(1,(lo+hi)/2/rad))),rad}});
 if(get('hands')&&held.length){const c=document.createElement('canvas');c.width=w;c.height=h;put(c.getContext('2d'),get('hands'));held.push({c,mid:0,at:0,rad:R*.98})}
 return {w,h,ball,rings,held,sprout:get('sprout')}}
function flat(x,img,cx,scale,m){x.save();x.translate(cx,0);x.scale(scale,1);x.drawImage(img,-m.w/2,0,m.w,m.h);x.restore()}
function ears(x,m,turn,near){for(const side of [-1,1]){const a=turn+side*Math.PI/2,s=Math.sin(a),z=Math.cos(a);if((z>.001)!==near)continue;const root=m.w*.262,out=m.w*.21;
  /* Out to the side he shows the whole ear; pointing at you or away it is short. */
  const w=Math.max(.42,Math.abs(s)),dir=s===0?side:Math.sign(s),px=m.w/2+s*root*.98;x.save();x.translate(px,0);x.scale(dir*w,1);
  const sx=side<0?0:W*.72,sw=W*.28;if(side<0){x.scale(-1,1);x.drawImage(own.ears,sx,0,sw,H,-(root/m.w*m.w*1+out)+root,0,sw/W*m.w,m.h)}else x.drawImage(own.ears,sx,0,sw,H,W*.72/W*m.w-m.w/2-root,0,sw/W*m.w,m.h);x.restore()}}
function feet(x,m,turn){for(const d of [-1,1]){const u=m.w/W,home=d*71*u,to=home*Math.cos(turn)+18*u*Math.sin(turn);x.save();x.beginPath();x.rect(m.w/2+to-46*u,0,92*u,m.h);x.clip();x.drawImage(own.feet,to-home,0,m.w,m.h);x.restore()}}
/* A held thing keeps its own shape and travels round with his tummy. */
function carry(x,m,turn,near){for(const t of m.held){const a=turn+t.at,z=Math.cos(a);if((z>-.12)!==near)continue;x.save();x.translate(m.w/2+t.rad*Math.sin(a),0);x.scale(Math.max(.5,Math.abs(z)/Math.cos(t.at)),1);x.drawImage(t.c,-m.w/2-t.mid,0);x.restore()}}
function draw(ctx,m,turn){const layer=draw.c||(draw.c=document.createElement('canvas'));layer.width=m.w;layer.height=m.h;const lx=layer.getContext('2d'),paint=(list,far)=>{if(!list.length)return;const d=new ImageData(m.w,m.h);for(const p of list)wrap(d,p,turn,far);lx.putImageData(d,0,0);ctx.drawImage(layer,0,0)};
 ctx.clearRect(0,0,m.w,m.h);carry(ctx,m,turn,false);paint(m.rings.filter(p=>p.solid),true);ears(ctx,m,turn,false);feet(ctx,m,turn);paint([m.ball],false);
 if(m.sprout){const c=Math.cos(turn);flat(ctx,m.sprout,m.w/2,(c<0?-1:1)*Math.max(.4,Math.abs(c)),m)}
 ears(ctx,m,turn,true);paint(m.rings,false);carry(ctx,m,turn,true)}
/* path: seconds in, angle out. */
function play(moss,ms,path){const inner=moss.querySelector('.moss-in');if(!inner||!ready())return null;let m;
 const css=inner.getBoundingClientRect().width||150,size=Math.max(160,Math.min(330,Math.round(css*Math.min(2.5,window.devicePixelRatio||1))));try{m=build(moss,size)}catch{return null}
 const c=document.createElement('canvas');c.className='moss-turn';c.width=m.w;c.height=m.h;c.setAttribute('aria-hidden','true');const x=c.getContext('2d');draw(x,m,0);inner.appendChild(c);moss.classList.add('is-turning');
 let id=0,done=false;const t0=performance.now(),stop=()=>{if(done)return;done=true;cancelAnimationFrame(id);c.remove();moss.classList.remove('is-turning')},tick=now=>{if(done)return;const t=now-t0;if(t>=ms||!c.isConnected)return stop();draw(x,m,path(t/ms));id=requestAnimationFrame(tick)};id=requestAnimationFrame(tick);return stop}
return {load,ready,build,draw,play,css:'.moss-turn{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.moss.is-turning .moss-in>.moss-l{visibility:hidden}'};
});
