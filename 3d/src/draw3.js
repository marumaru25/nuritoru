// ---------- 3D表示（r3d.js）。床・カベ・キャラは3D、ほかの絵はその場所に合わせて重ねる ----------
const EL3=50/180*PI,BODYFORM=['kraken','shark','crab','hball'];let g3on=false,t3=0;
const use3=p=>!p.dead&&!p.sub&&!(p.form&&BODYFORM.includes(p.form));
const bb=(x,y,h,ay,fn)=>{const [X,Y,s]=R3D.project(x,h,y);if(!s)return;const v=s*cos(R3D.el)/cos(.66);g.setTransform(s,0,0,v,X-x*s,Y-ay*v);fn()};
const gd=(x,y,h,fn)=>{const a=R3D.project(x,h,y),b=R3D.project(x+1,h,y),c=R3D.project(x,h,y+1);if(!a[2]||!b[2]||!c[2])return;const A=b[0]-a[0],B=b[1]-a[1],E=c[0]-a[0],F=c[1]-a[1];g.setTransform(A,B,E,F,a[0]-x*A-y*E,a[1]-x*B-y*F);fn()};
const zone2=z=>{@ZONE2@};
const fxOne=f=>{@FX@};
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
