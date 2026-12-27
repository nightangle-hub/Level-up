/* Gives Moss a real body when he turns. His flat layers are wrapped around a round shape, so his face slides away, his furry back comes past and his clothes go round with him.
   Drawn only while a turning trick plays; the rest of the time he is the usual picture. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MossTurn=factory()})(globalThis,function(){
'use strict';
const DIR='assets/companion/layers/',W=560,H=600,CX=280,TAU=Math.PI*2;
/* dome = solid hat. ring = a band with things on it. held = a solid thing in his paws or on top. face = painted on the face.
   half: the clean half copied for the back. bend: how far the ends dip (or rise) compared with the middle, so brims stay level while turning. cut: no tails below this line at the back. plug: the middle ornament is only at the front. settle: how much of the bend is left once he is turned. own: a tidied picture just for turning. */
const HOW={beanie:{k:'dome',half:'L',bend:48},mushroom:{k:'dome',bend:62,own:'mushroom_turn'},sunhat:{k:'dome',half:'R',bend:52},crown:{k:'ring',half:'L',bend:40},moon:{k:'ring',half:'L',bend:75,plug:34},cat_front:{k:'held',r:.01},
 scarf:{k:'ring',half:'L',bend:-62,cut:468,settle:.75},garland:{k:'ring',half:'L',bend:-105,settle:.6},velvetbow:{k:'held',r:.5},
 glasses_round:{k:'face'},glasses_star:{k:'face'},sunglasses:{k:'face'},matcha:{k:'held',thin:.95},lantern:{k:'held',thin:.95},storybook:{k:'held'},kopi:{k:'held',thin:.85},branch:{k:'held'}};
const own={};
function load(){for(const n of ['ball','ball_back','ears','feet','mushroom_turn'])if(!own[n]){own[n]=new Image();own[n].decoding='async';own[n].src=DIR+n+'.webp'}}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
const ready=()=>['ball','ball_back','ears','feet','mushroom_turn'].every(n=>ok(own[n]));
function sheet(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});draw(x);return x.getImageData(0,0,w,h)}
/* Left and right filled edge of every row, so each row turns on its own radius. */
function rows(img){const {width:w,height:h,data}=img,l=new Float32Array(h),r=new Float32Array(h);for(let y=0;y<h;y++){let a=-1,b=-1;for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>120){if(a<0)a=x;b=x}l[y]=a<0?0:a-w/2;r[y]=a<0?0:b+1-w/2}return {l,r}}
const mean=(v,y,n,on)=>{let t=0,c=0;for(let q=Math.max(0,y-n);q<=Math.min(v.length-1,y+n);q++)if(on(q)){t+=v[q];c++}return c?t/c:0};
/* Middle and half width of every row with the furry raggedness smoothed out. The face is placed by this, so it never wobbles. */
function calm(e,n){const on=q=>e.r[q]-e.l[q]>1,h=e.r.length;e.m=new Float32Array(h);e.s=new Float32Array(h);for(let y=0;y<h;y++)if(on(y)){const a=mean(e.l,y,n,on),b=mean(e.r,y,n,on);e.m[y]=(a+b)/2;e.s[y]=(b-a)/2}return e}
const clampAngle=a=>a-TAU*Math.floor((a+Math.PI)/TAU),smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},RAD=Math.PI/180;
/* A picture only shows his sides squashed thin, so each layer becomes one long strip that goes all the way round: front picture, side, back, side. Every part is taken from the middle of a picture, where nothing is squashed. */
const N=640,PAD=.16,TALL=.2;
function strip(f,b,fr,br){const w=f.width,h=f.height,o=new Uint8ClampedArray(N*h*4),views=[[f,0,fr],[b,Math.PI/2,br],[b,-Math.PI/2,br],[b,Math.PI,br]];
 for(let i=0;i<N;i++){const a=(i+.5)/N*TAU-Math.PI,A=Math.abs(a),wf=1-smooth(50*RAD,60*RAD,A),wb=smooth(122*RAD,138*RAD,A),ws=(1-wf)*(1-wb),W4=[wf,a>0?ws:0,a>0?0:ws,wb];
  for(let v=0;v<4;v++){const g=W4[v];if(g<.004)continue;const [img,c,e]=views[v],D=img.data,sn=Math.sin(clampAngle(a-c));
   for(let y=0;y<h;y++){if(e.r[y]-e.l[y]<2)continue;let sx=w/2+Math.max(e.l[y]+2,Math.min(e.r[y]-2,e.m[y]+e.s[y]*sn))-.5,x=Math.floor(sx),t=sx-x;if(x<0){x=0;t=0}if(x>w-2){x=w-2;t=1}const p=(y*w+x)*4,q=p+4,pa=D[p+3]*(1-t),qa=D[q+3]*t,k=(y*N+i)*4;
    /* premultiplied while adding up */
    o[k]+=(D[p]*pa+D[q]*qa)/255*g;o[k+1]+=(D[p+1]*pa+D[q+1]*qa)/255*g;o[k+2]+=(D[p+2]*pa+D[q+2]*qa)/255*g;o[k+3]+=(pa+qa)*g}}}
 return o}
function angles(rad,w,h){const g=new Float32Array(w*h);for(let y=0;y<h;y++)if(rad[y]>=1)for(let x=0;x<w;x++)g[y*w+x]=Math.asin(Math.max(-1,Math.min(1,(x+.5-w/2)/rad[y])))/TAU*N;return g}
/* Paint a strip as a round thing at a turn angle. Light stays still while he turns. */
function wrap(out,p,turn,far){const w=out.width,h=out.height,cx=w/2,T=p.strip,O=out.data,spin=(turn/TAU*N)%N,G=p.angles||(p.angles=angles(p.rad,w,h)),TINT=[.17,.21,.28];
 for(let y=0;y<h;y++){const rad=(p.edge||p.rad)[y];if(rad<1)continue;const x0=Math.max(0,Math.floor(cx-rad)),x1=Math.min(w-1,Math.ceil(cx+rad));
  for(let x=x0;x<=x1;x++){const d=x+.5-cx,s=Math.max(-1,Math.min(1,d/p.rad[y])),edge=Math.min(1,rad-Math.abs(d)+.5);if(edge<=0)continue;const g=G[y*w+x];let u=((far?N/2-g:g)-spin+N/2-.5+2*N)%N,i=u|0;const f=u-i,j=i+1===N?0:i+1,P=(y*N+i)*4,Q=(y*N+j)*4,thin=p.cut&&y>p.cut?1-smooth(.86,.99,Math.abs(s)):1,al=(T[P+3]*(1-f)+T[Q+3]*f)*edge*thin/255;if(al<.01)continue;
   const e=p.bend?d/p.wide:0,oy=y+(p.bend?Math.round(p.bend*Math.min(1,e*e)):0);if(oy<0||oy>=h)continue;
   /* Neck things follow his curve in at the bottom. */
   let hug=1;if(p.hug&&!(p.cut&&y>p.cut)){hug=Math.min(1,p.hug[oy]*1.025-Math.abs(d)+.5);if(hug<=0)continue}
   const lit=(far?.72:1)*(1-(p.solid==='ball'?.08*Math.max(0,s):0)),s4=s*s*s*s,o=(oy*w+x)*4,k=1-al*hug;
   for(let c=0;c<3;c++)O[o+c]=(T[P+c]*(1-f)+T[Q+c]*f)*edge*thin*hug*lit*(1-TINT[c]*s4)+O[o+c]*k;O[o+3]=al*hug*255+O[o+3]*k}}}
/* The painter above works premultiplied; canvas pictures do not. */
function plain(img){const D=img.data;for(let i=0;i<D.length;i+=4){const a=D[i+3];if(a&&a<255){const k=255/a;D[i]*=k;D[i+1]*=k;D[i+2]*=k}}return img}
function half(img,side,cut,plug){const {width:w,height:h,data}=img,o=new ImageData(new Uint8ClampedArray(data),w,h),D=o.data;for(let y=0;y<h;y++)for(let x=0;x<w>>1;x++){const l=(y*w+x)*4,r=(y*w+w-1-x)*4;for(let c=0;c<4;c++)if(side==='L')D[r+c]=data[l+c];else D[l+c]=data[r+c];if(cut&&y>cut)D[l+3]=D[r+3]=0}if(plug)for(let y=0;y<h;y++)for(let q=0;q<plug;q++)for(const d of [-1,1]){const t=(y*w+Math.round(w/2+d*q))*4,z=(y*w+Math.round(w/2+d*(2*plug-q)))*4;for(let c=0;c<4;c++)D[t+c]=D[z+c]}return o}
/* Straighten a curved brim or band before it is wrapped; wrap() curves it again on screen. */
function level(img,bend,wide){const {width:w,height:h,data}=img,o=new ImageData(w,h),D=o.data;for(let x=0;x<w;x++){const s=Math.min(1,Math.abs(x+.5-w/2)/wide),d=Math.round(bend*s*s);for(let y=0;y<h;y++){const q=y+d;if(q<0||q>=h)continue;const a=(q*w+x)*4,b=(y*w+x)*4;D[b]=data[a];D[b+1]=data[a+1];D[b+2]=data[a+2];D[b+3]=data[a+3]}}return o}
function build(moss,size){const w=size,h=Math.round(size*H/W),u=w/W,pics=new Map([...moss.querySelectorAll('.moss-in .moss-l img')].map(i=>[i.src.split('/').pop().replace('.webp',''),i])),get=n=>ok(pics.get(n))&&pics.get(n);
 const put=(x,i)=>i&&x.drawImage(i,0,0,w,h),worn=[...pics.keys()].filter(n=>HOW[n]&&get(n)),is=k=>worn.filter(n=>HOW[n].k===k);
 const ballF=sheet(w,h,x=>{put(x,own.ball);['cheekL','cheekR','eyeL','eyeR','mouth',...is('face')].forEach(n=>put(x,get(n)))}),ballB=sheet(w,h,x=>put(x,own.ball_back)),fr=rows(sheet(w,h,x=>put(x,own.ball))),br=rows(ballB);
 /* One round outline from every side, with the leafy edge kept. */
 calm(fr,9);calm(br,9);const top=fr.s.findIndex(v=>v>1),bottom=h-1-[...fr.s].reverse().findIndex(v=>v>1),R=Math.max(...fr.s),my=(top+bottom)/2,ry=(bottom-top)/2+1;
 const round=fr.s.map((v,y)=>v<1||y>bottom-5*u?0:Math.max(v,R*Math.pow(Math.max(0,1-Math.pow(Math.abs((y-my)/ry),2.25)),1/2.25)));
 fr.m.fill(0);br.m.fill(0);fr.s=round.slice();br.s=round.slice();
 const ball={solid:'ball',rad:round,edge:round.map((v,y)=>v<1?0:v+((fr.r[y]-fr.l[y])/2-mean(fr.r.map((q,i)=>(q-fr.l[i])/2),y,7,q=>fr.r[q]-fr.l[q]>1))*1.05),strip:strip(ballF,ballB,fr,br)};
 const rings=[...is('ring'),...is('dome')].map(n=>{const o=HOW[n],raw=sheet(w,h,x=>put(x,o.own?own[o.own]:get(n))),e=rows(raw),wide0=Math.max(...e.r,...e.l.map(v=>-v)),bend=o.bend*u,f=level(raw,bend,wide0),b=o.half?half(f,o.half,o.cut&&o.cut*u,o.plug&&Math.round(o.plug*u)):f,solid=o.k==='dome',rf=calm(rows(f),6),rb=calm(rows(b),6);let rad,edge,wide=wide0;
  if(solid){rad=rf.s;edge=rf.r.map((v,y)=>(v-rf.l[y])/2)}
  else{const ys=[];for(let y=0;y<h;y++)if(rb.r[y]-rb.l[y]>1)ys.push(y);const at=Math.round((ys[0]+ys[ys.length-1])/2+bend*.6);wide=Math.max(wide0*.9,(round[Math.max(0,Math.min(h-1,at))]||wide0)*(bend<0?1.02:.96));rad=rf.r.map((v,y)=>v-rf.l[y]>1?wide:0);for(const q of [rf,rb])for(let y=0;y<h;y++)if(q.r[y]-q.l[y]>1){q.r[y]=wide0;q.l[y]=-wide0;q.m[y]=0;q.s[y]=wide0*.985}}
  return {solid,bend,settle:o.settle||1,cut:o.cut&&o.cut*u,hug:bend<0&&!solid?round:null,wide,wide0,rad,edge,strip:Object.assign(strip(f,b,rf,rb),{plainTop:!!o.own})}});
 const held=is('held').map(n=>{const o=HOW[n],c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');put(x,get(n));const e=rows(x.getImageData(0,0,w,h)),lo=Math.min(...e.l),hi=Math.max(...e.r),rad=R*(o.r||1.02);return {thin:o.thin||.5,c,mid:(lo+hi)/2,at:Math.asin(Math.max(-1,Math.min(1,(lo+hi)/2/rad))),rad}});
 if(get('hands')&&held.length){const c=document.createElement('canvas');c.width=w;c.height=h;put(c.getContext('2d'),get('hands'));held.push({paws:true,thin:.7,c,mid:0,at:0,rad:R*.98})}
 const still=document.createElement('canvas');still.width=w;still.height=h;{const x=still.getContext('2d');put(x,get('cat_back'));for(const i of moss.querySelectorAll('.moss-in .moss-l:not(.moss-back) img'))if(ok(i))put(x,i)}
 return {w,h,ball,rings,held,still,round,my,R,top,bottom,sprout:get('sprout')}}
const fresh=(host,name,w,h)=>{const c=host[name]||(host[name]=document.createElement('canvas'));if(c.width!==w||c.height!==h){c.width=w;c.height=h}else{const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h)}return c};
function flat(x,img,cx,scale,m){x.save();x.translate(cx,0);x.scale(scale,1);x.drawImage(img,-m.w/2,0,m.w,m.h);x.restore()}
function ears(x,m,turn,near){for(const side of [-1,1]){const a=turn+side*Math.PI/2,s=Math.sin(a),z=Math.cos(a);if((z>.001)!==near)continue;const root=m.w*.262,out=m.w*.21;
  /* Out to the side he shows the whole ear; pointing at you or away it is short. */
  const w=Math.max(.42,Math.abs(s)),dir=s===0?side:Math.sign(s),px=m.w/2+s*root*.98;x.save();x.translate(px,0);x.scale(dir*w,1);
  const sx=side<0?0:W*.72,sw=W*.28;if(side<0){x.scale(-1,1);x.drawImage(own.ears,sx,0,sw,H,-(root/m.w*m.w*1+out)+root,0,sw/W*m.w,m.h)}else x.drawImage(own.ears,sx,0,sw,H,W*.72/W*m.w-m.w/2-root,0,sw/W*m.w,m.h);x.restore()}}
function feet(x,m,turn){for(const d of [-1,1]){const u=m.w/W,home=d*71*u,to=home*Math.cos(turn)+18*u*Math.sin(turn);x.save();x.beginPath();x.rect(m.w/2+to-46*u,0,92*u,m.h);x.clip();x.drawImage(own.feet,to-home,0,m.w,m.h);x.restore()}}
/* A held thing keeps its own shape and travels round with his tummy. */
function carry(x,m,turn,near){for(const t of m.held){const a=turn+t.at,z=Math.cos(a);if((z>-.12)!==near)continue;const show=t.paws?smooth(.55,.85,z):1;if(show<=0)continue;x.save();x.globalAlpha*=show;x.translate(m.w/2+t.rad*Math.sin(a),0);x.scale(Math.min(1.05,Math.max(t.thin,Math.abs(z)/Math.cos(t.at))),1);x.drawImage(t.c,-m.w/2-t.mid,0);x.restore()}}
/* k: 0 is exactly his usual picture, 1 is the round body. */
function draw(ctx,m,turn,k=1){const M=Math.round(m.w*PAD);ctx.clearRect(0,0,m.w+2*M,m.h);ctx.save();ctx.translate(M,0);
 if(k<=0)ctx.drawImage(m.still,0,0);else if(k>=1)body(ctx,m,turn);else{const t=fresh(draw,'t',m.w+2*M,m.h);const x=t.getContext('2d');x.translate(M,0);body(x,m,turn);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.drawImage(m.still,0,0);ctx.globalAlpha=k;ctx.drawImage(t,-M,0)}ctx.restore()}
/* A scarf or crown hugs his front, then opens out to go all the way round him. */
function loosen(p,turn){if(p.solid)return p;const g=smooth(0,40*RAD,Math.abs(clampAngle(turn))),v=p.wide0+(p.wide-p.wide0)*g;return {...p,angles:null,edge:null,bend:p.bend*(1-(1-p.settle)*g),wide:v,rad:p.rad.map(q=>q?v:0)}}
function body(ctx,m,turn){const rings=m.rings.map(p=>loosen(p,turn));const layer=fresh(body,'c',m.w,m.h);const lx=layer.getContext('2d'),paint=(list,far)=>{if(!list.length)return;const d=new ImageData(m.w,m.h);for(const p of list)wrap(d,p,turn,far);lx.putImageData(plain(d),0,0);ctx.drawImage(layer,0,0)};
 carry(ctx,m,turn,false);paint(rings.filter(p=>p.solid),true);ears(ctx,m,turn,false);feet(ctx,m,turn);paint([m.ball],false);
 if(m.sprout){const c=Math.cos(turn);flat(ctx,m.sprout,m.w/2,(c<0?-1:1)*Math.max(.4,Math.abs(c)),m)}
 ears(ctx,m,turn,true);paint(rings,false);carry(ctx,m,turn,true)}
/* ---- Head over heels. Every layer becomes a cloud of coloured points on a round shape, which is tipped forward and painted nearest first. ---- */
function cloud(m){const X=[],Y=[],Z=[],C=[],w=m.w,u=w/W,h=m.h,ballAt=y=>m.round[Math.max(0,Math.min(h-1,Math.round(y)))]||0,first=m.round.findIndex(v=>v>0),last=h-1-[...m.round].reverse().findIndex(v=>v>0);
 const ring=(T,row,y,r,bend,grow,wide)=>{const n=Math.max(8,Math.ceil(TAU*r/.8)),under=T===m.ball.strip&&row>505*u,low=under?1010*u-row:T.plainTop&&r<44*u?(62+r/u*.3)*u:row,bare=T.plainTop&&r>=44*u&&row<112*u,k=Math.max(0,Math.min(h-1,Math.round(low)))*N;for(let i=0;i<n;i++){const a=i/n*TAU-Math.PI,q=(k+(bare?Math.round(N*.625)+Math.abs(i%56-28)-14:T.plainTop&&r<44*u?(N>>1)+Math.abs(i%40-20)-10:(Math.min(N-1,Math.floor((a+Math.PI)/TAU*N))+(under&&Math.abs(a)<1.1?N>>1:0))%N))*4,al=T[q+3];if(al<140)continue;const sn=Math.sin(a),yy=y+(wide?bend*Math.pow(sn*r/wide,2):0),rr=grow?grow(yy,r,row):r,g=255/al;
  X.push(rr*sn);Y.push(yy-m.my);Z.push(rr*Math.cos(a));C.push(Math.min(255,T[q]*g)|Math.min(255,T[q+1]*g)<<8|Math.min(255,T[q+2]*g)<<16)}};
 /* rows close enough together that no gaps show, and a cap of fur over the flat ends */
 const solid=(T,rad,a,b,bend,grow,capTop,capEnd,wide)=>{for(let y=a;y<b;y++){const r0=rad[y],r1=rad[y+1]||r0,steps=Math.max(1,Math.ceil(Math.hypot(1,r1-r0)/.8));for(let i=0;i<steps;i++){const t=i/steps;ring(T,y+t,y+t,r0+(r1-r0)*t,bend,grow,wide)}}
  if(capTop)for(let r=rad[a];r>0;r-=.8)ring(T,a+3+Math.min(26,(rad[a]-r)*.5),a-(1-r/rad[a])*3,r,0);if(capEnd)for(let r=rad[b];r>0;r-=.8)ring(T,b-8-Math.min(30,(rad[b]-r)*.5),b+(1-r/rad[b])*3,r,0)};
 solid(m.ball.strip,m.ball.rad,first,last,0,null,true,true);const split=X.length;
 for(const p of m.rings){const f=p.rad.findIndex(v=>v>1);let l=p.rad.length-1;while(l>f&&!(p.rad[l]>1))l--;solid(p.strip,p.rad,f,l,p.bend*p.settle,p.solid?(y,r)=>Math.max(r,ballAt(y)+2):(y,r,row)=>p.cut&&row>p.cut?p.wide*.3+ballAt(Math.min(y,last-24))*.7+4:ballAt(y)+3,!!p.solid,false,p.wide)}
 return {split,X:Float32Array.from(X),Y:Float32Array.from(Y),Z:Float32Array.from(Z),C:Uint32Array.from(C)}}
function tumble(ctx,m,turn){const P=m.cloud||(m.cloud=cloud(m)),w=m.w,U=Math.round(m.h*TALL),h=m.h+2*U,M=Math.round(w*PAD),W2=w+2*M,cs=Math.cos(turn),sn=Math.sin(turn),out=new ImageData(W2,h),px=new Uint32Array(out.data.buffer),zb=new Float32Array(W2*h).fill(-1e9),cx=M+w/2,cy=U+m.my,R=m.R,{X,Y,Z,C,split}=P;
 for(let i=0;i<X.length;i++){const z=Z[i]*cs-Y[i]*sn;if(i<split&&z<-2)continue;const sx=(cx+X[i])|0,sy=(cy+Y[i]*cs+Z[i]*sn)|0;if(sx<0||sy<0||sx>=W2-1||sy>=h-1)continue;const e=1-Math.max(0,Math.min(1,z/R)),lit=1-(i<split?.24:.1)*e*e*e,c=C[i],v=0xff000000|((c>>16&255)*lit)<<16|((c>>8&255)*lit)<<8|(c&255)*lit;
  for(let k=0;k<4;k++){const o=(sy+(k>>1))*W2+sx+(k&1),zz=z-(k?.6:0);if(zz>zb[o]){zb[o]=zz;px[o]=v}}}
 /* Flat little bits (ears, sprout, feet, cup) ride along on the body: on top when they are on your side, behind when they are not. */
 const bit=(img,yAt,zAt,thin,near,deep)=>{const y=yAt*cs+zAt*sn,z=zAt*cs-yAt*sn;if((z>-.02*R)!==near)return;const s=(cs<0?-1:1)*Math.max(thin,Math.abs(cs)+(deep||0)*Math.abs(sn));ctx.save();ctx.translate(M,U+m.my+y);ctx.scale(1,s);ctx.drawImage(img,0,-m.my-yAt,w,m.h);ctx.restore()},u=w/W;
 const bits=near=>{bit(own.ears,-105*u,0,.35,near);bit(own.feet,m.bottom-m.my-8*u,20*u,.5,near,1.75);if(m.sprout&&!m.rings.some(p=>p.solid))bit(m.sprout,m.top-m.my,0,.45,near);for(const t of m.held)if(t.at===0||!t.paws){const top=t.rad<R*.6;bit(t.c,top?m.top-m.my+12*u:95*u,top?t.rad:R*1.02,t.paws?.6:t.thin,near)}};
 ctx.clearRect(0,0,W2,h);bits(false);const layer=fresh(tumble,'c',W2,h);layer.getContext('2d').putImageData(out,0,0);ctx.drawImage(layer,0,0);bits(true)}
function drawRoll(ctx,m,turn,k){const U=Math.round(m.h*TALL),M=Math.round(m.w*PAD);if(k>=1)return tumble(ctx,m,turn);const t=fresh(drawRoll,'t',m.w+2*M,m.h+2*U);ctx.clearRect(0,0,t.width,t.height);if(k<=0){ctx.drawImage(m.still,M,U);return}tumble(t.getContext('2d'),m,turn);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.drawImage(m.still,M,U);ctx.globalAlpha=k;ctx.drawImage(t,0,0);ctx.restore()}
/* ---- Flip book: every picture of a trick is drawn ahead of time, a little at a time while nothing else is going on. A tap then only plays pictures, which is easy for a phone. ---- */
const mixAt=q=>Math.min(smooth(0,.07,q),smooth(0,.1,1-q)),FRAMES=81,COLS=9,books=new Map();let models={key:'',m:null},queue=[],working=false;
const sizeOf=inner=>{const css=inner.offsetWidth||70;return Math.max(150,Math.min(230,Math.round(css*1.2*Math.min(3,window.devicePixelRatio||1))))};
const look=inner=>[...inner.querySelectorAll('.moss-l img')].map(i=>i.src.split('/').pop()).join();
const model=(moss,size,key)=>{if(models.key!==key)models={key,m:build(moss,size)};return models.m};
const measure=(m,roll)=>[m.w+2*Math.round(m.w*PAD),m.h+(roll?2*Math.round(m.h*TALL):0)];
function prepare(moss,id,path){const inner=moss&&moss.querySelector('.moss-in');if(!inner||!ready())return;const size=sizeOf(inner),base=size+look(inner),key=id+base;if(books.has(key)||queue.some(j=>j.key===key))return;
 {const wear=look(inner);queue=queue.filter(j=>j.base.endsWith(wear))}queue.push({key,base,size,moss,path,i:0});if(!working){working=true;later(work)}}
const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:400}):setTimeout(f,40);
function work(){const j=queue[0];if(!j){working=false;return}if(document.hidden||playing){setTimeout(()=>later(work),500);return}
 try{if(!j.c){if(!j.moss.isConnected||sizeOf(j.moss.querySelector('.moss-in'))+look(j.moss.querySelector('.moss-in'))!==j.base){queue.shift();return later(work)}const m=model(j.moss,j.size,j.base);[j.w,j.h]=measure(m,j.path.roll);j.m=m;j.c=document.createElement('canvas');j.c.width=j.w*COLS;j.c.height=j.h*Math.ceil(FRAMES/COLS);j.x=j.c.getContext('2d');j.one=document.createElement('canvas');j.one.width=j.w;j.one.height=j.h;return later(work)}
  const t0=performance.now();do{const q=j.i/(FRAMES-1);(j.path.roll?drawRoll:draw)(j.one.getContext('2d'),j.m,j.path.at(q),mixAt(q));j.x.drawImage(j.one,j.i%COLS*j.w,Math.floor(j.i/COLS)*j.h);j.i++}while(j.i<FRAMES&&performance.now()-t0<6);
  if(j.i>=FRAMES){const wear=j.base.replace(/^\d+/,'');for(const k of [...books.keys()])if(!k.endsWith(wear)||books.size>3)books.delete(k);books.set(j.key,{c:j.c,w:j.w,h:j.h});queue.shift()}}catch{queue.shift()}
 later(work)}
let playing=false;
/* Plays the flip book. If it is not ready yet he is drawn live, a bit smaller. */
function play(moss,id,path){const inner=moss.querySelector('.moss-in');if(!inner||!ready())return null;const size=sizeOf(inner),base=size+look(inner),book=books.get(id+base),roll=path.roll;let m,w,h;
 if(book)({w,h}=book);else{const small=Math.min(size,200);try{m=size===small?model(moss,small,base):build(moss,small)}catch{return null}[w,h]=measure(m,roll)}
 const c=document.createElement('canvas');c.className='moss-turn'+(roll?' is-roll':'');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');const x=c.getContext('2d'),paint=roll?drawRoll:draw;let shown=-1;
 const at=q=>{if(book){const i=Math.round(q*(FRAMES-1));if(i===shown)return;shown=i;x.clearRect(0,0,w,h);x.drawImage(book.c,i%COLS*w,Math.floor(i/COLS)*h,w,h,0,0,w,h)}else paint(x,m,path.at(q),mixAt(q))};
 at(0);inner.appendChild(c);moss.classList.add('is-turning');const host=moss.parentElement;host?.classList.add('moss-busy');playing=true;
 let frame=0,done=false,t0=0;const stop=()=>{if(done)return;done=true;playing=false;cancelAnimationFrame(frame);c.remove();moss.classList.remove('is-turning');host?.classList.remove('moss-busy');if(!book)prepare(moss,id,path)},tick=now=>{if(done)return;t0=t0||now;const t=now-t0;if(t>=path.ms||!c.isConnected)return stop();at(t/path.ms);frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return stop}
return {load,ready,build,draw,drawRoll,play,prepare,books,css:'.moss-turn{position:absolute;top:0;left:-16%;width:132%;height:100%;max-width:none}.moss-turn.is-roll{top:-20%;height:140%}.moss.is-turning .moss-in>.moss-l,.moss.is-turning .moss-in>.moss-fx{visibility:hidden}.moss-busy{filter:none!important;animation-play-state:paused!important}'};
});
