// ---------- 3D表示（r3d.js）。床・カベ・キャラは3D、ほかの絵はその場所に合わせて重ねる ----------
const EL3=55/180*PI,BODYFORM=['kraken','shark','crab','hball'];let g3on=false,t3=0;
const use3=p=>!p.dead&&!p.sub&&!(p.form&&BODYFORM.includes(p.form));
const bb=(x,y,h,ay,fn)=>{const [X,Y,s]=R3D.project(x,h,y);if(!s)return;const v=s*cos(R3D.el)/cos(.66);g.setTransform(s,0,0,v,X-x*s,Y-ay*v);fn()};
const gd=(x,y,h,fn)=>{const a=R3D.project(x,h,y),b=R3D.project(x+1,h,y),c=R3D.project(x,h,y+1);if(!a[2]||!b[2]||!c[2])return;const A=b[0]-a[0],B=b[1]-a[1],E=c[0]-a[0],F=c[1]-a[1];g.setTransform(A,B,E,F,a[0]-x*A-y*E,a[1]-x*B-y*F);fn()};
const zone2=z=>{const c=G.st.c[z.by.t-1];if(z.k==='wheel')for(const [X,Y] of wheelAt(z)){g.lineWidth=2.5;g.strokeStyle='#fff';g.beginPath();g.moveTo(z.x,z.y);g.lineTo(X,Y);g.stroke();spinYo(X,Y,42,z.t*20,c)}if(z.k==='paw')drawPaw(z,c);if(z.k==='ball'){el(g,z.x+4,z.y+16,24,10,'rgb(36 26 46/.25)',0);{const gr=g.createRadialGradient(z.x-9,z.y-17,2,z.x,z.y-6,27);gr.addColorStop(0,lite(c,.75));gr.addColorStop(.45,c);gr.addColorStop(1,dark(c,.6));el(g,z.x,z.y-6,25,25,gr,2.6)}const a=z.t*7;for(let i=0;i<3;i++)el(g,z.x+cos(a+i*2.1)*13,z.y-6+sin(a+i*2.1)*13,4.5,4.5,lite(c,.6),0);el(g,z.x-9,z.y-17,6,3.4,'#fff',0,-.6)}
    if(z.k==='rain'){const y=z.y-78;for(const [a,b,r] of [[-26,2,17],[0,-6,22],[26,2,17]])el(g,z.x+a,y+b,r,r*.8,'#fff',3);for(const [a,b,r] of [[-26,2,16],[0,-6,21],[26,2,16],[0,6,18]])el(g,z.x+a,y+b,r,r*.72,'#fff',0);el(g,z.x,y+9,34,6,lite(c,.65),0);g.strokeStyle=c;g.lineWidth=3.4;for(let i=0;i<9;i++){const x=z.x-52+i*13,o=(z.t*260+i*37)%90;g.beginPath();g.moveTo(x,y+20+o);g.lineTo(x,y+31+o);g.stroke()}}};
const fxOne=f=>{if(f.ring){const q=1-f.l/.3;g.globalAlpha=1-q;if(q<.3)el(g,f.x,f.y,f.r*(.5+q),f.r*(.5+q),'rgb(255 255 255/.4)',0);g.lineWidth=12*(1-q)+1;g.strokeStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.r*(.7+q*.8),0,7);g.stroke();g.lineWidth=6*(1-q)+1;g.strokeStyle='#fff';g.beginPath();g.arc(f.x,f.y,f.r*(.6+q*.6),0,7);g.stroke();g.globalAlpha=1}
    else if(f.soul){const y=f.y-(1.2-f.l)*34;g.globalAlpha=min(1,f.l*2);g.beginPath();g.moveTo(f.x-9,y+9);g.quadraticCurveTo(f.x-11,y-11,f.x,y-11);g.quadraticCurveTo(f.x+11,y-11,f.x+9,y+9);g.lineTo(f.x+4,y+5);g.lineTo(f.x,y+9);g.lineTo(f.x-4,y+5);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=2.2;g.strokeStyle=INK;g.stroke();for(const s of [-4,4])el(g,f.x+s,y-2,1.6,2.2,INK,0);g.lineWidth=2.6;g.strokeStyle=f.c;g.beginPath();g.ellipse(f.x,y-16,7,2.6,0,0,7);g.stroke();g.globalAlpha=1}
    else{const v=hypot(f.vx,f.vy);el(g,f.x,f.y,f.r*(1+v*.004),f.r,f.c,0,atan2(f.vy,f.vx));if(f.r>3)el(g,f.x-f.r*.3,f.y-f.r*.3,f.r*.28,f.r*.28,'#fff',0)}};
const draw3=()=>{if(!g3on){g3on=true;glc.style.visibility='hidden'}const now=performance.now(),dt=min(.1,(now-(t3||now))/1000);t3=now;
  const S={w:glc.width,h:glc.height,cw:cv.width,ch:cv.height,cam,VW,VH,mode:G.mode,el:EL3,dt,st:G.st,tex,GW,GH,t:calm?0:G.clock%1000,walls:G.walls,P:[]};
  R3D.cam(S);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  if(G.mode==='demo'){R3D.frame(S);g.setTransform(1,0,0,1,0,0);if(!$('home').hidden&&IM.h)drawHero();return}
  const cx=cam.x,cy=cam.y,cz=cam.z;cam.x=cam.y=-5e3;cam.z=40;
  try{
    for(const m of G.gim){if(m.k==='d')gd(m.x,m.y,0,()=>drawGim(m));else if(m.k!=='b')bb(m.x,m.y,0,m.y,()=>drawGim(m))}
    for(const z of G.zones)if(z.k==='rain')gd(z.x,z.y,0,()=>el(g,z.x,z.y,66,66,'rgb(255 255 255/.18)',0));
    for(const s of [...G.gim.filter(m=>m.k==='b').map(m=>[m.y,()=>bb(m.x,m.y,0,m.y,()=>drawBall(m))]),...G.subs.map(s=>[s.k==='mist'?s.y-60:s.y,()=>bb(s.x,s.y,0,s.y,()=>drawSub(s))]),...G.P.map(p=>[p.y+(p.me?.1:0)+(p.hz>.5?200:0),()=>{NOB=use3(p);bb(p.x,p.y,0,p.y+12,()=>drawP(p));NOB=false}])].sort((a,b)=>a[0]-b[0]))s[1]();
    for(const s of G.shots)gd(s.x,s.y,9,()=>{if(s.yo||s.bub)drawOne(s);else if(s.w.wave)drawWave(s);else drop(s.x,s.y,s.fat?9.5:min(6.5,s.w.end*.4),atan2(s.vy,s.vx),G.st.c[s.t-1])});
    for(const b of G.bombs){const B=BT[b.k],c=G.st.c[b.by.t-1],q=min(1,b.t/b.T),x=b.x0+(b.X-b.x0)*q,y=b.y0+(b.Y-b.y0)*q,Z=B.z||34,R1=B.r,on=q===1&&floor((b.t-b.T)*(4+10*(b.t-b.T)/max(.2,B.f)))%2;
      if(b.k!==6||b.by.t===1)gd(b.X,b.Y,0,()=>{el(g,b.X,b.Y,R1,R1,'rgb(255 255 255/.14)',0);g.setLineDash([7,6]);g.lineWidth=2.5;g.strokeStyle='#fff';g.beginPath();g.arc(b.X,b.Y,R1,0,7);g.stroke();g.setLineDash([])});
      if(b.k===5){const h=(1-q)*260;gd(b.X,b.Y,0,()=>el(g,b.X,b.Y+3,10*q,5*q,'rgb(36 26 46/.35)',0));if(q>.25)bb(b.X,b.Y,0,b.Y,()=>spr(13,c,b.X,b.Y-h,38,2.55));continue}
      const h=sin(q*PI)*(B.h||42);gd(x,y,0,()=>el(g,x,y+3,Z*.26,Z*.13,'rgb(36 26 46/.3)',0));
      if(b.k===6&&q===1){bb(x,y,0,y+12,()=>{g.translate(0,-Z*.1);if(on)g.globalAlpha=.75;const e=b.by,o={...e,x,y,ax:cos(b.X),ay:abs(sin(b.X))};body(o,c,calm?0:1+floor(G.clock*8)%6);g.globalAlpha=1});continue}
      bb(x,y,0,y,()=>spr(B.i,c,x,y-h-Z*.12,Z*(on?1.15:1),calm||q===1?0:q*(b.k===4?0:5)))}
    for(const z of G.zones)if(SPK[z.k].i>6)gd(z.x,z.y,0,()=>drawZone(z));
    for(const z of G.zones)bb(z.x,z.y,0,z.y,()=>zone2(z));
    for(const f of G.fx){if(f.ring)gd(f.x,f.y,0,()=>fxOne(f));else bb(f.x,f.y,0,f.y,()=>fxOne(f))}
    for(const t of G.txt)bb(t.x,t.y,0,t.y,()=>label(t.s,t.x,t.y,20*min(1.25,.7+(.95-t.l)*6),t.c));
  }finally{cam.x=cx;cam.y=cy;cam.z=cz;NOB=false;g.globalAlpha=1}
  S.P=G.P.map(p=>({o:p,show:use3(p),x:p.x,y:p.y,hz:p.hz>.5?p.hz:0,ax:p.ax,ay:p.ay,skin:p.skin,col:G.st.c[p.t-1],wep:WEAPONS.indexOf(p.w),me:!!p.me,run:!calm&&G.clock-(p.mt??-9)<.09,walk:p.walk||0,ln:p.ln||0,hit:p.hurt<.09,blink:p.inv>0&&floor(G.clock*10)%2===1,kick:p.fire>0&&!p.w.mop}));
  R3D.frame(S);
  g.setTransform(1,0,0,1,0,0);drawBlind();
  if(G.mode==='game'){mini();heads();backIn();if(G.cut)cutin();if(!G.on&&G.cd>1.45)versus()}};
