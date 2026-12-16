/* Desk lamp that follows the cursor. All artwork is drawn here in code. */
(() => {
const INK='#231ccb', PAPER='#fefefe', RAD=Math.PI/180;
const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

/* ---------- menu furniture ---------- */
const NUM=['i','ii','iii','iv','v'];
const items=[...document.querySelectorAll('#menu li')].map((li,i)=>{
  const t=li.textContent.trim();
  li.innerHTML=`<span class="mark" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" filter="url(#wobble-s)"/></svg><b>${NUM[i]}</b></span><span class="word"><span class="pool" aria-hidden="true"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><path fill="#fefefe" opacity=".3" d="M9 49C8 18 52 4 101 5s94 15 91 46-45 46-94 45S11 80 9 49Z"/><path fill="#fefefe" filter="url(#wobble)" d="M18 50C17 25 57 12 101 13s83 13 81 38-38 38-83 37S20 75 18 50Z"/></svg></span><i>${t}</i></span>`;
  if(li.dataset.page||li.dataset.href){ // the other words stay unlinked
    const a=document.createElement('a');a.href=li.dataset.href||'#'+li.dataset.page;if(li.dataset.href){a.target='_blank';a.rel='noopener'}a.append(...li.childNodes);li.append(a);
    a.addEventListener('focus',()=>{if(ready&&a.matches(':focus-visible'))light(i)});a.addEventListener('blur',()=>light(-1));
  }
  return {li,label:li.querySelector('i'),x:0,y:0};
});

/* ---------- pencil ---------- */
const SS=2.4;
function sheet(w,h,ox,oy,draw){
  const c=document.createElement('canvas');c.width=w*SS;c.height=h*SS;
  const g=c.getContext('2d');g.scale(SS,SS);g.translate(ox,oy);g.lineCap=g.lineJoin='round';draw(g);
  return {c,w,h,ox,oy};
}
// many short strokes inside a clip, denser where `p` is high
function pencil(g,path,[x0,y0,x1,y1],n,p,dir,len,col,alpha=.6){
  g.save();g.clip(path);g.strokeStyle=col;
  for(let i=0;i<n;i++){
    const x=lerp(x0,x1,rnd()),y=lerp(y0,y1,rnd());
    if(rnd()>p(x,y))continue;
    const a=dir(x,y)+(rnd()-.5)*.16,l=len*(.5+rnd()*.8),b=(rnd()-.5)*3;
    g.globalAlpha=alpha*(.45+rnd()*.55);g.lineWidth=.4+rnd()*.7;
    const cx=Math.cos(a)*l/2,cy=Math.sin(a)*l/2;
    g.beginPath();g.moveTo(x-cx,y-cy);g.quadraticCurveTo(x-b,y+b,x+cx,y+cy);g.stroke();
  }
  g.restore();
}
function sketch(g,path,col,w){ // two slightly offset passes read as a drawn line
  g.strokeStyle=col;g.lineWidth=w;g.stroke(path);
  g.save();g.globalAlpha=.45;g.translate(.9,-.7);g.lineWidth=w*.5;g.stroke(path);g.restore();
}

/* Lamp units: base foot at (0,0), y up is negative. */
const COLLAR={x:0,y:-88}, LOWER=240, UPPER=242;
const REST_LOWER=-57*RAD, REST_UPPER=-122.8*RAD;

const base=sheet(260,140,130,118,g=>{
  const col=new Path2D('M-27 -98 L-27 -64 C-20 -55 20 -55 27 -64 L27 -98 Z');
  const body=new Path2D('M-109 -52 C-111 -36 -110 -26 -107 -15 C-84 10 84 10 107 -15 C110 -26 111 -36 109 -52 Z');
  const top=new Path2D();top.ellipse(0,-52,109,24,0,0,7);
  g.fillStyle=PAPER;g.fill(body);
  pencil(g,body,[-112,-60,112,8],5200,(x,y)=>.05+.6*Math.pow(Math.abs(x+18)/125,1.6)+(y>-10?.25:0),()=>1.42,12,INK,.46);
  sketch(g,body,INK,1.5);
  g.fillStyle=PAPER;g.fill(top);
  pencil(g,top,[-112,-78,112,-26],2400,(x,y)=>(x>0?.42*(x/110):.06)+(Math.hypot(x/46,(y+56)/13)<1?.6:0),()=>-.22,13,INK,.4);
  sketch(g,top,INK,1.6);
  g.fillStyle=PAPER;g.fill(col);
  pencil(g,col,[-28,-100,28,-54],420,(x)=>.12+.7*Math.pow(Math.abs(x-(-8))/36,1.5),()=>1.5,14,INK);
  sketch(g,col,INK,1.6);
  const cap=new Path2D();cap.ellipse(0,-98,27,8,0,0,7);g.fillStyle=PAPER;g.fill(cap);sketch(g,cap,INK,1.5);
});

const arm=(len,side)=>sheet(len+60,90,30,45,g=>{ // runs along +x
  const a=new Path2D(`M0 -10 L${len} -9 L${len} 9 L0 10 Z`);
  g.strokeStyle=INK;g.lineWidth=5;g.stroke(a);g.fillStyle=PAPER;g.fill(a);
  pencil(g,a,[0,-10,len,10],2300,(x,y)=>(y*side>2?.5:.04)+(x<22||x>len-26?.22:0),()=>.05,14,INK,.5);
  sketch(g,new Path2D(`M4 ${3*side} L${len-4} ${2.6*side}`),INK,1.7);
  // coil spring
  const from=26,to=len*.66,y=20*side,turns=Math.round((to-from)/10.5);
  const coil=new Path2D();
  for(let i=0;i<=turns*18;i++){
    const t=i/18*Math.PI*2,x=from+(to-from)*i/(turns*18)+Math.cos(t)*7,yy=y+Math.sin(t)*8.5+Math.sin(i*.13)*.7;
    i?coil.lineTo(x,yy):coil.moveTo(x,yy);
  }
  g.strokeStyle=INK;g.lineWidth=7;g.stroke(coil);sketch(g,coil,PAPER,2.5);
  sketch(g,new Path2D(`M${from-12} ${9*side} L${from-5} ${y}`),PAPER,3);
  sketch(g,new Path2D(`M${to+6} ${y} L${to+16} ${9*side}`),PAPER,3);
});
const lowerArm=arm(LOWER,1), upperArm=arm(UPPER,-1);

const bolt=r=>sheet(r*2+14,r*2+14,r+7,r+7,g=>{
  const c=q=>{const p=new Path2D();p.arc(0,0,q,0,7);return p};
  g.fillStyle=INK;g.fill(c(r+2.5));g.fillStyle=PAPER;g.fill(c(r));
  pencil(g,c(r),[-r,-r,r,r],260,(x,y)=>x+y>3?.6:.06,()=>-.8,9,INK);
  sketch(g,c(r*.64),INK,1.8);
  const hex=new Path2D();for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;hex[i?'lineTo':'moveTo'](Math.cos(a)*r*.42,Math.sin(a)*r*.42)}hex.closePath();
  g.fillStyle=INK;g.fill(hex);g.fillStyle=PAPER;g.fill(c(r*.15));
});
const boltElbow=bolt(22), boltHead=bolt(19);

/* Head points along -x. Rim centre sits at (-RIM,0). */
const RIM=158, HW=99, HD=42;
const head=sheet(270,240,232,120,g=>{
  const neck=new Path2D('M-2 -13 L-34 -15 L-34 15 L-2 13 Z');
  g.fillStyle=PAPER;g.fill(neck);sketch(g,neck,INK,2);
  pencil(g,neck,[-36,-16,0,16],160,(x,y)=>y>0?.7:.15,()=>0,12,INK);
  const shell=new Path2D(`M-26 -20 C-40 -62 -98 -97 -${RIM} -${HW} A${HD} ${HW} 0 0 0 -${RIM} ${HW} C-98 98 -40 66 -26 22 C-20 8 -20 -8 -26 -20 Z`);
  g.strokeStyle=INK;g.lineWidth=5;g.stroke(shell);g.fillStyle=PAPER;g.fill(shell);
  const flow=(x,y)=>Math.atan2(y*1.15,-(x+6))*-1+Math.PI; // strokes fan out from the neck
  const tt=x=>clamp((-x-22)/136,0,1);
  pencil(g,shell,[-202,-100,-18,100],15000,(x,y)=>{
    const v=y/lerp(22,HW,1-Math.pow(1-tt(x),2.1));
    return .02+(v>-.05?.5*Math.pow((v+.05)/1.05,1.5):0)+(v<-.8?.16:0)+(x>-40?.22:0);
  },flow,15,INK,.42);
  pencil(g,shell,[-202,10,-30,100],3200,(x,y)=>y>26?.42:.05,(x,y)=>flow(x,y)+1.25,9,INK,.36);
  g.globalAlpha=.9;
  sketch(g,new Path2D('M-112 -70 C-96 -62 -82 -50 -71 -35'),INK,3);
  sketch(g,new Path2D('M-96 -72 C-88 -67 -81 -61 -76 -55'),INK,2);
  g.globalAlpha=1;
  // the open mouth
  const mouth=new Path2D();mouth.ellipse(-RIM,0,HD,HW,0,0,7);
  g.fillStyle=INK;g.fill(mouth);
  pencil(g,mouth,[-RIM-HD,-HW,-RIM+HD,HW],9500,(x,y)=>{
    const u=(x+RIM)/HD,v=y/HW;return .1+.6*Math.pow(clamp((.55*u-.75*v*-1+.95)/1.9,0,1),1.5);
  },(x,y)=>1.45-(x+RIM)/HD*.25,13,PAPER,.42);
  // bulb
  const bulb=new Path2D();bulb.ellipse(-RIM+5,-3,33,36,0,0,7);
  g.strokeStyle=INK;g.lineWidth=4;g.stroke(bulb);g.fillStyle=PAPER;g.fill(bulb);
  pencil(g,bulb,[-RIM-30,-40,-RIM+40,36],520,(x,y)=>Math.hypot(x+RIM+6,y+12)>29?.5:.02,()=>1.1,11,INK,.5);
  sketch(g,mouth,INK,8);sketch(g,mouth,PAPER,4.6);
});

/* ---------- layout ---------- */
const back=$('#back'),lampC=$('#lamp'),bg=back.getContext('2d'),lg=lampC.getContext('2d');
let W,H,D,L,phone;
function layout(){
  const r=$('.scene').getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);
  for(const c of [back,lampC]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
  phone=W<=760||W/H<=1;
  const hill=$('#hill');
  if(phone){
    const s=Math.min(W/375,H/640),x=W-102*s,y=.268*H+36*s;
    L={x,y,s:.43*Math.min(s,(y-14)/262)};
    const lw=W*.8/600,ly=y-70*lw;
    hill.setAttribute('transform',`translate(${W-600*lw} ${ly}) scale(${lw})`);
    hill.innerHTML=ledge;
  }else{
    const k=W*.55/1000,gy=Math.min(H-292*k,H*.765+0);
    const s=Math.min(W/1440,(gy-34)/575);
    L={x:W-444*k,y:gy,s};
    hill.setAttribute('transform',`translate(${W-1000*k} ${gy-124*k}) scale(${k})`);
    hill.innerHTML=moonscape;
  }
  for(const it of items){const b=it.label.getBoundingClientRect();it.x=b.left-r.left+b.width/2;it.y=b.top-r.top+b.height/2;it.x0=b.left-r.left}
  dirty=true;
}
const line=(d,w)=>`<path d="${d}" stroke-width="${w}"/>`;
const shadow=(x,y,rx,ry)=>{seed=99;let s='';for(let i=0;i<1500;i++){const a=rnd()*6.283,q=Math.sqrt(rnd());s+=`M${(x+Math.cos(a)*q*rx).toFixed(1)} ${(y+Math.sin(a)*q*ry).toFixed(1)}h.1`}return `<path d="${s}" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" opacity=".7"/>`};
const moonscape=`<path fill="${PAPER}" filter="url(#wobble)" d="M-30 620 C40 400 140 280 290 188 C372 138 462 115 566 114 C690 113 782 124 880 150 C940 166 985 180 1040 199 L1040 620 Z"/>
<g fill="none" stroke="${INK}" stroke-linecap="round" filter="url(#wobble)">${line('M178 342 C246 280 322 232 408 202',6)}${line('M244 386 C318 324 410 280 508 256',5)}${line('M752 250 C822 244 902 260 976 284',5)}${line('M628 344 C730 328 856 342 992 376',6)}</g>${shadow(556,128,142,15)}`;
const ledge=`<path fill="${PAPER}" filter="url(#wobble)" d="M640 272 L640 66 C560 60 462 62 372 70 C290 78 216 94 172 126 C136 154 152 194 214 218 C308 250 474 262 640 272 Z"/>
<g fill="none" stroke="${INK}" stroke-linecap="round" filter="url(#wobble)">${line('M226 166 C298 154 384 160 456 174',5)}${line('M304 206 C384 200 476 208 566 222',5)}</g>${shadow(396,76,96,10)}`;

/* ---------- grain: blue specks show on white, white specks on blue ---------- */
(()=>{const n=300,c=document.createElement('canvas');c.width=c.height=n*2;const g=c.getContext('2d');g.scale(2,2);
  for(let i=0;i<7600;i++){g.globalAlpha=.1+rnd()*.3;g.fillStyle=INK;g.fillRect(rnd()*n,rnd()*n,.7+rnd()*.7,.7+rnd()*.7)}
  for(let i=0;i<5200;i++){g.globalAlpha=.05+rnd()*.2;g.fillStyle=PAPER;g.fillRect(rnd()*n,rnd()*n,.6+rnd()*.7,.6+rnd()*.7)}
  for(let i=0;i<60;i++){g.globalAlpha=.5;g.fillStyle=PAPER;g.fillRect(rnd()*n,rnd()*n,1.2,1.2)}
  const e=$('#grain');e.style.backgroundImage=`url(${c.toDataURL()})`;e.style.backgroundSize=n+'px '+n+'px'})();
const dust=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=INK;
  for(let i=0;i<46000;i++){g.globalAlpha=.12+rnd()*.5;g.fillRect(rnd()*512,rnd()*512,1+rnd()*1.2,1+rnd()*1.2)}return c})();

/* ---------- motion ---------- */
// angles are screen degrees: 180 points left, 90 points down
const spring=(v,k,d)=>({v,t:v,s:0,k,d,step(dt){this.s+=((this.t-this.v)*this.k-this.s*this.d)*dt;this.v+=this.s*dt;return Math.abs(this.s)>.004||Math.abs(this.t-this.v)>.004}});
const aim=spring(104,62,10.5), elbow=spring(-30,44,10), lean=spring(-1.5,30,9), glow=spring(0,90,17), reach=spring(700,40,12);
let dirty=true, lit=-1, pointer=null, lastMove=0, ready=false, drift={x:0,y:0}, nextDrift=0;

function pose(){
  const s=L.s,c={x:L.x,y:L.y+COLLAR.y*s};
  const a1=REST_LOWER+lean.v*RAD, e={x:c.x+Math.cos(a1)*LOWER*s,y:c.y+Math.sin(a1)*LOWER*s};
  const a2=REST_UPPER+elbow.v*RAD, h={x:e.x+Math.cos(a2)*UPPER*s,y:e.y+Math.sin(a2)*UPPER*s};
  return {c,e,h,a1,a2,s};
}
function pointAt(x,y){
  const {h}=pose();
  const tx=phone?x:Math.min(x,h.x-170*L.s);
  let a=Math.atan2(y-h.y,tx-h.x)/RAD;if(a<-60)a+=360;
  aim.t=clamp(a,phone?62:112,phone?178:190);
  elbow.t=4-(180-aim.t)*(31/90);lean.t=1-(180-aim.t)*.034;
  reach.t=Math.hypot(tx-h.x,y-h.y);
}
function rest(){const n=$('.name').getBoundingClientRect();return phone?{x:W*.56,y:H*.8}:{x:n.left+n.width*.35,y:n.bottom+H*.04}}
function light(i){if(i===lit)return;lit=i;items.forEach((it,j)=>it.li.classList.toggle('lit',j===i))}

function draw(){
  const {c,e,h,a1,a2,s}=pose(),th=aim.v*RAD;
  // sky and beam
  bg.setTransform(D,0,0,D,0,0);bg.clearRect(0,0,W,H);
  if(glow.v>.01){
    const ux=Math.cos(th),uy=Math.sin(th),nx=-uy,ny=ux,far=Math.hypot(W,H)*1.3;
    const rx=h.x+ux*RIM*s,ry=h.y+uy*RIM*s,hw=HW*s*.97;
    const R=clamp(reach.v*1.75,H*.75,far);
    const gr=bg.createRadialGradient(rx,ry,0,rx,ry,R);
    gr.addColorStop(0,'rgba(254,254,254,1)');gr.addColorStop(.45,'rgba(254,254,254,.8)');gr.addColorStop(1,'rgba(254,254,254,0)');
    bg.fillStyle=gr;
    [[15.5,.07],[12.2,.08],[9.2,.1],[6.2,.22]].forEach(([deg,al])=>{
      const t=Math.tan(deg*RAD)*far;bg.globalAlpha=al*clamp(glow.v,0,1.2);
      bg.beginPath();bg.moveTo(rx+nx*hw,ry+ny*hw);bg.lineTo(rx+ux*far+nx*(hw+t),ry+uy*far+ny*(hw+t));
      bg.lineTo(rx+ux*far-nx*(hw+t),ry+uy*far-ny*(hw+t));bg.lineTo(rx-nx*hw,ry-ny*hw);bg.fill();
    });
    bg.globalAlpha=.5;bg.globalCompositeOperation='source-atop';
    bg.setTransform(1,0,0,1,0,0);bg.fillStyle=bg.createPattern(dust,'repeat');bg.fillRect(0,0,back.width,back.height);
    bg.globalCompositeOperation='source-over';bg.globalAlpha=1;
    // words brighten as the light crosses them
    items.forEach((it,i)=>{const dx=it.x-rx,dy=it.y-ry,al=dx*ux+dy*uy,off=Math.abs(dx*nx+dy*ny);
      const edge=hw+Math.tan(8*RAD)*al;it.label.style.setProperty('--g',lit<0&&al>0?(clamp(1-off/edge,0,1)*clamp(glow.v,0,1)*.85).toFixed(2):'0')});
  }
  sky(bg);
  // lamp
  lg.setTransform(D,0,0,D,0,0);lg.clearRect(0,0,W,H);
  const put=(sh,x,y,r)=>{lg.save();lg.translate(x,y);lg.rotate(r);lg.scale(s,s);lg.drawImage(sh.c,-sh.ox,-sh.oy,sh.w,sh.h);lg.restore()};
  put(lowerArm,c.x,c.y,a1);put(base,L.x,L.y,0);put(upperArm,e.x,e.y,a2);put(boltElbow,e.x,e.y,a2);
  put(head,h.x,h.y,th-Math.PI);put(boltHead,h.x,h.y,th-Math.PI);
}
let skyC=null,skyKey='';
function sky(g){
  const key=W+'x'+H+D;
  if(key!==skyKey){skyKey=key;skyC=document.createElement('canvas');skyC.width=back.width;skyC.height=back.height;
    const k=skyC.getContext('2d');k.scale(D,D);k.fillStyle=k.strokeStyle=PAPER;k.lineCap='round';seed=31;
    const blob=(x,y,r)=>{k.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.2832,q=r*(1+Math.sin(a*5+x)*.012+Math.sin(a*9+y)*.014);k.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}k.fill()};
    const plus=(x,y,r)=>{k.lineWidth=r*.26;k.beginPath();k.moveTo(x-r,y+.6);k.lineTo(x+r,y-.4);k.moveTo(x+.4,y-r);k.lineTo(x-.3,y+r);k.stroke()};
    if(phone){blob(W*.14,H*.098,Math.min(W*.049,24));blob(W*.2,H*.024,2);blob(W*.75,H*.072,2.6);blob(W*.47,H*.02,1.6);plus(W*.035,H*.2,5);plus(W*.96,H*.13,5)}
    else{const u=W/1440;blob(W*.858,H*.141,37*u);blob(W*.52,H*.134,3.4*u);blob(W*.93,H*.23,3.6*u);blob(W*.31,H*.07,2.6*u);blob(W*.06,H*.2,2.6*u);plus(W*.72,H*.036,13*u)}
  }
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(skyC,0,0);g.restore();
}

let last=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.034,(now-last)/1000||.016);last=now;
  if(ready){
    if(lit>=0)pointAt(items[lit].x,items[lit].y);
    else if(pointer&&now-lastMove<3500)pointAt(pointer.x,pointer.y);
    else{ if(now>nextDrift){nextDrift=now+1700+rnd()*1900;drift={x:(rnd()-.5)*W*.1,y:(rnd()-.5)*H*(phone?.1:.26)}}
      const r=rest();pointAt(r.x+(still?0:drift.x),r.y+(still?0:drift.y)) }
  }
  let moving=dirty;
  if(still){for(const q of [aim,elbow,lean,glow,reach]){if(q.v!==q.t){q.v=q.t;moving=true}}}
  else for(const q of [aim,elbow,lean,glow,reach])for(let i=0;i<2;i++)moving=q.step(dt/2)||moving;
  if(moving){dirty=false;draw()}
}

/* ---------- input ---------- */
const scene=$('.scene');
function track(ev){
  const r=scene.getBoundingClientRect();pointer={x:ev.clientX-r.left,y:ev.clientY-r.top};lastMove=performance.now();
  const li=ev.target.closest&&ev.target.closest('#menu li');light(ready&&li?items.findIndex(i=>i.li===li):-1);
}
scene.addEventListener('pointermove',track);scene.addEventListener('pointerdown',track);
document.documentElement.addEventListener('pointerleave',()=>{pointer=null;light(-1)});
addEventListener('resize',layout);

/* ---------- pages ---------- */
let shown=null,depth=0; // depth: pages opened by clicking, so the X can go back one
function route(){
  const p=location.hash&&document.getElementById('page-'+location.hash.slice(1)),was=shown;
  if(p===was||(!p&&!was))return;
  if(was){was.classList.remove('open');was.inert=true}
  if(p&&p.classList.contains('peek')){p.style.transition='none';p.classList.remove('peek');setTimeout(()=>{p.style.transition=''},60)}
  shown=p;scene.inert=!!p;
  if(p){p.inert=false;p.classList.add('open');const s=p.querySelector('.scroll');if(!was||was.dataset.parent!==p.id.slice(5))s.scrollTop=0;s.focus({preventScroll:true});pointer=null;light(-1)}
  else{const a=document.querySelector(`#menu a[href="#${was.id.slice(5)}"]`);if(a)a.focus({preventScroll:true})}
}
const shut=()=>{if(depth){depth--;history.back()}else{const up=shown.dataset.parent;history.replaceState(null,'',up?'#'+up:location.pathname+location.search);route()}};
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{depth++}));
document.querySelectorAll('.page .close').forEach(b=>b.addEventListener('click',shut));
addEventListener('keydown',ev=>{if(ev.key==='Escape'&&shown)shut()});
addEventListener('hashchange',route);route();

/* swipe right to go back: a finger on phones, 2 fingers on a trackpad */
let drag=null;
function pull(x){
  if(!drag){const under=document.getElementById('page-'+shown.dataset.parent);drag={p:shown,under};if(under)under.classList.add('peek')}
  drag.x=Math.max(0,x);drag.p.style.transition='none';drag.p.style.transform=`translateX(${drag.x}px)`;
}
function drop(back){
  if(!drag)return;
  const {p,under}=drag;drag=null;void p.offsetWidth;p.style.transition='';
  if(back){
    p.classList.add('slid');p.style.transform='';shut();
    setTimeout(()=>{p.style.transition='none';p.classList.remove('slid');void p.offsetWidth;p.style.transition=''},700);
  }else{p.style.transform='';if(under)setTimeout(()=>{if(!drag)under.classList.remove('peek')},600)}
}
let t0=null;
addEventListener('touchstart',e=>{const t=e.touches[0];t0=shown&&e.touches.length===1&&t.clientX>24?{x:t.clientX,y:t.clientY,at:e.timeStamp,on:null}:null;if(!t0)drop(false)},{passive:true});
addEventListener('touchmove',e=>{
  if(!t0||!shown)return;
  const dx=e.touches[0].clientX-t0.x,dy=e.touches[0].clientY-t0.y;
  if(t0.on===null&&Math.hypot(dx,dy)>10)t0.on=dx>Math.abs(dy)*1.3;
  if(t0.on){e.preventDefault();pull(dx)}
},{passive:false});
addEventListener('touchend',e=>{if(drag&&t0)drop(drag.x>innerWidth*.3||(drag.x>45&&drag.x/(e.timeStamp-t0.at)>.45));t0=null});
addEventListener('touchcancel',()=>{drop(false);t0=null});
let slide=0,spent=false,quiet;
addEventListener('wheel',e=>{
  clearTimeout(quiet);quiet=setTimeout(()=>{slide=0;spent=false;drop(false)},160);
  if(!shown||spent||e.ctrlKey||Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.3)return;
  e.preventDefault();slide=Math.max(0,slide-e.deltaX);
  if(slide>150){pull(slide);spent=true;slide=0;drop(true)}else if(slide>8)pull(slide);
},{passive:false});

/* ---------- opening: everything is lit and in place on the first frame ---------- */
function settle(){layout();for(let k=0;k<4;k++){const r=rest();pointAt(r.x,r.y);for(const q of [aim,elbow,lean,reach]){q.v=q.t;q.s=0}}glow.v=glow.t=1;glow.s=0;draw()}
settle();ready=true;nextDrift=performance.now()+2500;requestAnimationFrame(frame);
if(document.fonts)document.fonts.ready.then(()=>{layout();dirty=true});
})();
