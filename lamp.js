/* Desk lamp that follows the cursor. All artwork is drawn here in code. */
(() => {
const INK='#231ccb', PAPER='#fefefe', RED='#f5473a', DARK='#7d0f14', RAD=Math.PI/180;
const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

/* ---------- menu furniture ---------- */
const NUM=[1,2,3,4,5];
const items=[...document.querySelectorAll('#menu li')].map((li,i)=>{
  const t=li.textContent.trim();
  li.innerHTML=`<span class="mark" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" filter="url(#wobble-s)"/></svg><b>${NUM[i]}</b></span><span class="word"><span class="pool" aria-hidden="true"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><path fill="#fefefe" opacity=".3" d="M9 49C8 18 52 4 101 5s94 15 91 46-45 46-94 45S11 80 9 49Z"/><path fill="#fefefe" filter="url(#wobble)" d="M18 50C17 25 57 12 101 13s83 13 81 38-38 38-83 37S20 75 18 50Z"/></svg></span><i>${t}</i></span>`;
  if(li.dataset.page||li.dataset.href){ // the other words stay unlinked
    const a=document.createElement('a');a.href=li.dataset.href||'#'+li.dataset.page;if(li.dataset.href){a.target='_blank';a.rel='noopener'}a.append(...li.childNodes);li.append(a);
    a.addEventListener('focus',()=>{if(ready&&a.matches(':focus-visible'))light(i)});a.addEventListener('blur',()=>light(-1));
  }
  return {li,label:li.querySelector('i'),x:0,y:0};
});

// the same 5 links, as books under the lamp (hidden from screen readers and the tab key, since the menu has them)
const books=items.map(({li},i)=>{
  const a=li.querySelector('a').cloneNode(false);a.className='book';a.tabIndex=-1;a.setAttribute('aria-hidden','true');
  const c=document.createElement('canvas');a.append(c);$('#lamp').before(a);
  return {a,c,title:li.querySelector('i').textContent};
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
  g.fillStyle=RED;g.fill(body);
  pencil(g,body,[-112,-60,112,8],5200,(x,y)=>.05+.6*Math.pow(Math.abs(x+18)/125,1.6)+(y>-10?.25:0),()=>1.42,12,DARK,.46);
  sketch(g,body,DARK,1.5);
  g.fillStyle=RED;g.fill(top);
  pencil(g,top,[-112,-78,112,-26],2400,(x,y)=>(x>0?.42*(x/110):.06)+(Math.hypot(x/46,(y+56)/13)<1?.6:0),()=>-.22,13,DARK,.4);
  sketch(g,top,DARK,1.6);
  g.fillStyle=RED;g.fill(col);
  pencil(g,col,[-28,-100,28,-54],420,(x)=>.12+.7*Math.pow(Math.abs(x-(-8))/36,1.5),()=>1.5,14,DARK);
  sketch(g,col,DARK,1.6);
  const cap=new Path2D();cap.ellipse(0,-98,27,8,0,0,7);g.fillStyle=RED;g.fill(cap);sketch(g,cap,DARK,1.5);
});

const arm=(len,side)=>sheet(len+60,90,30,45,g=>{ // runs along +x
  const a=new Path2D(`M0 -10 L${len} -9 L${len} 9 L0 10 Z`);
  g.strokeStyle=DARK;g.lineWidth=5;g.stroke(a);g.fillStyle=RED;g.fill(a);
  pencil(g,a,[0,-10,len,10],2300,(x,y)=>(y*side>2?.5:.04)+(x<22||x>len-26?.22:0),()=>.05,14,DARK,.5);
  sketch(g,new Path2D(`M4 ${3*side} L${len-4} ${2.6*side}`),DARK,1.7);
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
  g.fillStyle=RED;g.fill(neck);sketch(g,neck,DARK,2);
  pencil(g,neck,[-36,-16,0,16],160,(x,y)=>y>0?.7:.15,()=>0,12,DARK);
  const shell=new Path2D(`M-26 -26 C-28 -82 -84 -${HW} -${RIM} -${HW} A${HD} ${HW} 0 0 0 -${RIM} ${HW} C-84 ${HW} -28 82 -26 26 C-18 9 -18 -9 -26 -26 Z`);
  g.strokeStyle=DARK;g.lineWidth=5;g.stroke(shell);g.fillStyle=RED;g.fill(shell);
  const flow=(x,y)=>Math.atan2(y*1.15,-(x+6))*-1+Math.PI; // strokes fan out from the neck
  const tt=x=>clamp((-x-22)/136,0,1);
  pencil(g,shell,[-202,-100,-18,100],15000,(x,y)=>{
    const v=y/lerp(22,HW,1-Math.pow(1-tt(x),2.1));
    return .02+(v>-.05?.5*Math.pow((v+.05)/1.05,1.5):0)+(v<-.8?.16:0)+(x>-40?.22:0);
  },flow,15,DARK,.42);
  pencil(g,shell,[-202,10,-30,100],3200,(x,y)=>y>26?.42:.05,(x,y)=>flow(x,y)+1.25,9,DARK,.36);
  g.globalAlpha=.9;
  sketch(g,new Path2D('M-128 -80 C-104 -78 -82 -70 -66 -55'),PAPER,4);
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
    if(phone){
    const s=Math.min(W/375,H/640),x=W-102*s,y=.268*H+20*s;
    L={x,y,s:.43*Math.min(s,(y-14)/262)};
    }else{
    const k=W*.55/1000,gy=Math.min(H-292*k,H*.765+0);
    const s=Math.min(W/1440,(gy-34)/575);
    L={x:W-444*k,y:gy,s};
    }
  for(const it of items){const b=it.label.getBoundingClientRect();it.x=b.left-r.left+b.width/2;it.y=b.top-r.top+b.height/2;it.x0=b.left-r.left}
  room();dirty=true;
}
// books from the top down: width, nudge, cover, pen
const PILE=[[470,-8,'#fefefe',INK],[560,12,'#ffc93c','#5a3000'],[520,-14,INK,'#fefefe'],[590,10,'#fefefe',INK],[555,-4,'#58b368','#0c3a1c']];
function room(){
  const g=$('#room').getContext('2d'),w=$('#pile').getContext('2d');seed=23;
  for(const c of [g,w]){c.canvas.width=Math.round(W*D);c.canvas.height=Math.round(H*D);c.scale(D,D);c.lineCap=c.lineJoin='round'}
  view(g);
  const s=L.s,first=12,foot=phone?$('.hi').getBoundingClientRect().top-$('.scene').getBoundingClientRect().top-10:H-3,bh=(foot-L.y-first*s)/s/5;
  // top cover, seen at an angle
  w.save();w.translate(L.x,L.y);w.scale(s,s);
  const [bw,dx]=PILE[0],l=dx-bw/2,rr=l+bw,top=new Path2D(`M${l+6} ${first+1} L${l+36} ${first-38} L${rr-36} ${first-38} L${rr-6} ${first+1} Z`);
  w.fillStyle=PAPER;w.fill(top);pencil(w,top,[l,first-40,rr,first],2400,(x,y)=>Math.hypot((x-12)/135,(y-first+12)/16)<1?.75:.07,()=>.04,13,INK,.45);sketch(w,top,INK,1.8);
  w.restore();
  books.forEach(({a,c,title},i)=>{
    const [bw,dx,cover,pen]=PILE[i],pad=6,cw=(bw+pad*2)*s,ch=(bh+4)*s;
    a.style.cssText=`left:${L.x+(dx-bw/2-pad)*s}px;top:${L.y+(first+i*bh-2)*s}px;width:${cw}px;height:${ch}px`;
    c.width=Math.round(cw*D);c.height=Math.round(ch*D);
    const b=c.getContext('2d');b.scale(D*s,D*s);b.translate(pad,2);b.lineCap=b.lineJoin='round';
    const p=new Path2D(`M4 1 Q-4 ${bh/2} 4 ${bh-1} L${bw-4} ${bh-1} Q${bw+4} ${bh/2} ${bw-4} 1 Z`);
    b.fillStyle=cover;b.fill(p);
    pencil(b,p,[-4,0,bw+4,bh],3200,(x,y)=>.03+.5*Math.pow(clamp(y/bh,0,1),3)+(x>bw-30||x<14?.2:0),()=>.02,15,pen,.36);
    sketch(b,p,cover===INK?PAPER:pen,2);
    for(const t of [30,40])for(const x of [t,bw-t])sketch(b,new Path2D(`M${x} 3 Q${x-3} ${bh/2} ${x} ${bh-3}`),pen,2);
    b.fillStyle=pen;b.font=`${bh*(phone?.66:.6)}px "Young Serif",Georgia,serif`;b.textAlign='center';b.textBaseline='middle';b.fillText(title,bw/2,bh*.48);
  });
}
// the window: a sunny day with a mountain, the sea and grass
function view(g){
  const x0=W*(phone?.07:.555),x1=W*(phone?.93:.972),y0=H*(phone?.03:.05),y1=phone?L.y+26*L.s:H*.83,w=x1-x0,h=y1-y0;
  g.save();g.translate(x0,y0);const u=w/600,v=h/620,X=n=>n*u,Y=n=>n*v;
  const P=(...q)=>{const p=new Path2D();p.addPath(new Path2D(q.map(t=>typeof t==='string'?t:`${X(t[0])} ${Y(t[1])}`).join(' ')));return p};
  const box=[0,0,w,h],n=phone?.35:1,whole=new Path2D();whole.rect(0,0,w,h);
  g.save();g.clip(whole);
  const sky=g.createLinearGradient(0,0,0,h*.7);sky.addColorStop(0,'#7cc8f5');sky.addColorStop(1,'#d8f1fb');g.fillStyle=sky;g.fill(whole);
  pencil(g,whole,box,2600*n,(x,y)=>.55-y/h*.6,()=>-.1,26,'#fefefe',.4);
  // sun
  const sx=X(505),sy=Y(105),sr=Math.min(X(48),Y(60));const sun=new Path2D();sun.arc(sx,sy,sr,0,7);
  g.fillStyle='#ffd02e';g.fill(sun);pencil(g,sun,[sx-sr,sy-sr,sx+sr,sy+sr],700*n,(x,y)=>x+y>sx+sy?.55:.08,()=>-.8,11,'#f08a12',.55);
  g.strokeStyle='#ffd02e';g.lineWidth=phone?2:4;
  for(let i=0;i<12;i++){const a=i*Math.PI/6+.1,q=sr*1.25,t=sr*(i%2?1.5:1.65);g.beginPath();g.moveTo(sx+Math.cos(a)*q,sy+Math.sin(a)*q);g.lineTo(sx+Math.cos(a)*t,sy+Math.sin(a)*t);g.stroke()}
  // clouds
  g.fillStyle=PAPER;for(const [a,b,q] of [[70,200,1],[395,245,.8]]){g.beginPath();for(const [m,o,z] of [[0,0,26],[30,-14,34],[66,-6,28],[92,4,20]]){const k=q*Math.min(u,v);g.moveTo(X(a)+(m+z)*k,Y(b)+o*k);g.arc(X(a)+m*k,Y(b)+o*k,z*k,0,7)}g.fill()}
  const land=(p,col,pen,count,dir,al=.45,top=0)=>{g.fillStyle=col;g.fill(p);pencil(g,p,[0,top,w,h],count*n,()=>.6,dir,14,pen,al)};
  // sea, mountain, grass
  land(P('M',[0,400],'L',[600,400],'L',[600,520],'L',[0,520],'Z'),'#2ea7c9','#d8f1fb',900,()=>0,.5,Y(395));
  const mt=P('M',[60,420],'C',[150,400],[185,350],[215,290],'L',[236,232],'L',[275,216],'L',[345,222],'L',[378,244],'L',[398,310],'C',[430,370],[480,400],[570,420],'Z');
  land(mt,'#7a6bb5','#463a86',2600,(x)=>x<X(300)?2.1:1.1,.5,Y(215));
  land(P('M',[60,420],'C',[170,375],[260,385],[330,372],'C',[430,372],[500,405],[570,420],'Z'),'#4f9d5d','#1f5f35',900,()=>1.3,.5,Y(370));
  land(P('M',[-5,455],'C',[120,425],[250,440],[370,455],'C',[460,465],[540,445],[605,432],'L',[605,625],'L',[-5,625],'Z'),'#7ccb4f','#2f8a2c',5200,()=>-1.45,.6,Y(430));
  for(let i=0;i<(phone?14:34);i++){const a=rnd()*w,b=Y(475+rnd()*120);g.fillStyle=i%3?PAPER:'#ffd02e';g.beginPath();g.arc(a,b,phone?1.1:2.6,0,7);g.fill()}
  g.restore();
  // frame
  const t=phone?6:13,bars=new Path2D();bars.rect(-t/2,-t/2,w+t,h+t);bars.moveTo(w/2,0);bars.lineTo(w/2,h);bars.moveTo(0,h*.5);bars.lineTo(w,h*.5);
  g.lineJoin='miter';g.strokeStyle=INK;g.lineWidth=t+3;g.stroke(bars);g.strokeStyle=PAPER;g.lineWidth=t;g.stroke(bars);
  g.fillStyle=PAPER;g.fillRect(-t*2.2,h+t*.2,w+t*4.4,t*1.5);
  g.restore();
}

/* ---------- texture in the beam ---------- */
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
  // beam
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
  // lamp
  lg.setTransform(D,0,0,D,0,0);lg.clearRect(0,0,W,H);
  const put=(sh,x,y,r)=>{lg.save();lg.translate(x,y);lg.rotate(r);lg.scale(s,s);lg.drawImage(sh.c,-sh.ox,-sh.oy,sh.w,sh.h);lg.restore()};
  put(lowerArm,c.x,c.y,a1);put(base,L.x,L.y,0);put(upperArm,e.x,e.y,a2);put(boltElbow,e.x,e.y,a2);
  put(head,h.x,h.y,th-Math.PI);put(boltHead,h.x,h.y,th-Math.PI);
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
  const el=ev.target.closest&&ev.target.closest('#menu li,.book');light(ready&&el?Math.max(items.findIndex(i=>i.li===el),books.findIndex(b=>b.a===el)):-1);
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
