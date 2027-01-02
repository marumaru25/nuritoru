// ヌリトル3D：床・カベ・キャラを three.js で描く。ゲームの中身は元のまま（index.html）。
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {makeChar,step,makeTool,prop,team,teamM,olm} from './models.js';

const {PI,sin,cos,tan,max,min}=Math;
const UNIT=76/5.28*1.15; // モデル1 = ゲーム内 14.39（3Dでは少し大きめ）
const cvs=document.getElementById('g3');
let R;
try{R=new T.WebGLRenderer({canvas:cvs,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){console.warn('3D off',e)}

const scene=new T.Scene();
const cam=new T.PerspectiveCamera(40,1,20,6000);cam.up.set(0,0,-1);
let el=PI/2-.01,lastMode='';

if(R){
  R.setPixelRatio(1);R.outputColorSpace=T.SRGBColorSpace;R.setClearColor('#ffd21f');
  const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
  const d1=new T.DirectionalLight('#fff3e2',1.35);d1.position.set(-3,7,6);
  const d2=new T.DirectionalLight('#ffe1ee',1.1);d2.position.set(4,3,-4);
  scene.add(d1,d2,new T.HemisphereLight('#ffffff','#ffcdb8',.42));
}

// ---------- 床（元のシェーダーをそのまま使う） ----------
const FRAG=self.FLOOR_FS||'';
const floorMat=new T.ShaderMaterial({uniforms:{T:{value:null},A:{value:new T.Vector3()},B:{value:new T.Vector3()},F:{value:new T.Vector3()},L:{value:new T.Vector3()},K:{value:0},t:{value:0},V:{value:new T.Vector4()}},
  vertexShader:'varying vec2 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:FRAG,depthWrite:true});
const floor=new T.Mesh(new T.PlaneGeometry(2400,2800).rotateX(-PI/2),floorMat);floor.position.set(300,0,408);floor.renderOrder=-2;scene.add(floor);
let dtex=null,dsrc=null;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

// ---------- まとめ焼き（メッシュを部位ごと・素材ごとに1つにする） ----------
const bake=(root,nodes)=>{root.updateMatrixWorld(true);const set=new Set(nodes),bins=new Map(),kill=[];
  root.traverse(o=>{if(!o.isMesh)return;if(o.userData.keep)return;let a=o.parent;while(a&&!set.has(a))a=a.parent;if(!a)a=root;
    const k=a.uuid+'|'+o.material.uuid;if(!bins.has(k))bins.set(k,{a,m:o.material,g:[]});
    let q=o.geometry.clone();const uv=!!o.material.map;if(!q.index){const n=q.attributes.position.count,ix=new (n>65535?Uint32Array:Uint16Array)(n);for(let i=0;i<n;i++)ix[i]=i;q.setIndex(new T.BufferAttribute(ix,1))}
    for(const n of Object.keys(q.attributes))if(n!=='position'&&n!=='normal'&&!(uv&&n==='uv'))q.deleteAttribute(n);
    if(!q.attributes.normal)q.computeVertexNormals();if(uv&&!q.attributes.uv)return;
    q.applyMatrix4(new T.Matrix4().copy(a.matrixWorld).invert().multiply(o.matrixWorld));bins.get(k).g.push(q);kill.push(o)});
  for(const o of kill)o.parent.remove(o);
  for(const {a,m,g} of bins.values()){const geo=g.length>1?mergeGeometries(g,false):g[0];if(!geo)continue;const me=new T.Mesh(geo,m);if(m===olm)me.renderOrder=1;a.add(me)}
  return root};

const mats={};
const teamMats=c=>mats[c]||(mats[c]=[new T.MeshStandardMaterial({color:c,roughness:.9}),new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(.8),roughness:.9})]);
const recolor=(g,c)=>{const [a,b]=teamMats(c);g.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.team){o.material=o.material===teamM?b:a}})};

const charT={},toolT={},NODES=['legL','legR','body','head','tail','earL','earR'];
const charTpl=(skin,c)=>{const k=skin+c;if(charT[k])return charT[k];const g=makeChar(skin);const u=g.userData;
  u.legs[0].name='legL';u.legs[1].name='legR';u.body.name='body';u.head.name='head';u.tail.name='tail';u.ears[0].name='earL';u.ears[1].name='earR';
  step(g,0);recolor(g,c);bake(g,[u.legs[0],u.legs[1],u.body,u.head,u.tail,u.ears[0],u.ears[1]]);g.userData={};return charT[k]=g};
const toolTpl=(i,c)=>{const k=i+c;if(toolT[k])return toolT[k];const g=makeTool(i);recolor(g,c);bake(g,[]);g.userData={};return toolT[k]=g};
const cloneChar=(skin,c)=>{const g=charTpl(skin,c).clone();const n=s=>g.getObjectByName(s);g.userData={legs:[n('legL'),n('legR')],body:n('body'),head:n('head'),tail:n('tail'),ears:[n('earL'),n('earR')]};return g};

// ---------- カゲとワッカ ----------
const shGeo=new T.CircleGeometry(1,28).rotateX(-PI/2),shMat=new T.MeshBasicMaterial({color:'#24182e',transparent:true,opacity:.28,depthWrite:false});
const ringGeo=new T.RingGeometry(.86,1,40).rotateX(-PI/2),ringMat=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,depthWrite:false}),
  discMat=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.28,depthWrite:false});

// ---------- キャラ ----------
const actors=new WeakMap(),live=new Set();
const actor=p=>{let a=actors.get(p.o);const key=p.skin+'|'+p.col+'|'+p.wep;if(a&&a.key!==key){scene.remove(a.top,a.sh);live.delete(a);a=null}
  if(!a){const top=new T.Group(),turn=new T.Group(),ch=cloneChar(p.skin,p.col),tool=p.wep>=0?toolTpl(p.wep,p.col).clone():new T.Group();
    turn.add(ch,tool);turn.scale.setScalar(UNIT);top.add(turn);
    const sh=new T.Group(),s=new T.Mesh(shGeo,shMat);s.scale.set(14,1,12);s.position.set(2,.4,3);s.renderOrder=-1;sh.add(s);
    const d=new T.Mesh(shGeo,discMat),r=new T.Mesh(ringGeo,ringMat);d.scale.set(19,1,17);r.scale.set(19,1,17);d.position.y=r.position.y=.5;d.renderOrder=r.renderOrder=-1;sh.add(d,r);
    a={key,top,turn,ch,tool,sh,d,r,miss:0};actors.set(p.o,a);scene.add(top,sh)}
  return a};

// ---------- カベ ----------
let wallG=null,wallKey='';
const walls=(ws,type)=>{const k=type+':'+ws.map(w=>w.join(',')).join(';');if(k===wallKey)return;wallKey=k;
  if(wallG){scene.remove(wallG);wallG.traverse(o=>{if(o.isMesh&&o.material!==olm)o.geometry.dispose()})}
  wallG=new T.Group();ws.forEach((w,i)=>{const [x,y,a,b]=w,g=prop(type,a,b,i);bake(g,[]);g.position.set(x+a/2,0,y+b/2);wallG.add(g)});scene.add(wallG)};

// ---------- カメラ ----------
const V3=new T.Vector3();
const setCam=S=>{if(!R)return;const w=S.w,h=S.h;if(cvs.width!==w||cvs.height!==h)R.setSize(w,h,false);
  const z=S.cam.z,tg=S.mode==='demo'?PI/2-.01:z>1.2?75/180*PI:S.el;
  if(S.mode!==lastMode&&(S.mode==='demo'||lastMode==='demo'))el=tg;lastMode=S.mode;el+=(tg-el)*min(1,S.dt*5);
  cam.aspect=w/h;const f=cam.fov/2/180*PI,d=(S.VW*z/2)/(tan(f)*cam.aspect),lx=S.cam.x+S.VW*z/2,lz=S.cam.y+S.VH*z/2;
  cam.position.set(lx,d*sin(el),lz+d*cos(el));cam.lookAt(lx,0,lz);cam.near=max(5,d*.15);cam.far=d*4+2000;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  P.cw=S.cw;P.ch=S.ch;P.f=(S.ch/2)/tan(f);
  olm.uniforms.w.value=3.2/(S.VW*z);olm.uniforms.a.value=cam.aspect};
const P={cw:1,ch:1,f:1};
// 画面上の位置(px)と、その深さでの 1ゲーム単位 = 何px か
const project=(x,h,y)=>{V3.set(x,h,y).applyMatrix4(cam.matrixWorldInverse);const dz=-V3.z;if(dz<1)return [0,0,0];V3.applyMatrix4(cam.projectionMatrix);return [(V3.x+1)/2*P.cw,(1-V3.y)/2*P.ch,P.f/dz]};

// ---------- 毎フレーム ----------
const frame=S=>{if(!R)return;const st=S.st;
  if(S.tex!==dsrc){dsrc=S.tex;dtex&&dtex.dispose();dtex=new T.DataTexture(S.tex,S.GW,S.GH,T.RGBAFormat,T.UnsignedByteType);dtex.minFilter=dtex.magFilter=T.LinearFilter;dtex.wrapS=dtex.wrapT=T.ClampToEdgeWrapping;floorMat.uniforms.T.value=dtex}
  dtex.needsUpdate=true;const u=floorMat.uniforms;u.A.value.set(...rgb(st.c[0]));u.B.value.set(...rgb(st.c[1]));u.F.value.set(...rgb(st.floor[0]));u.L.value.set(...rgb(st.floor[1]));
  u.K.value=S.mode==='demo'?3:st.type;u.t.value=S.t;u.V.value.set(S.cam.x,S.cam.y,S.cam.z,S.VH);
  walls(S.mode==='demo'?[]:S.walls,st.type);
  const seen=new Set();
  for(const p of S.P){if(!p.show)continue;const a=actor(p);seen.add(a);a.top.visible=a.sh.visible=true;
    a.top.position.set(p.x,p.hz,p.y);a.top.rotation.z=-p.ln;a.turn.rotation.y=Math.atan2(p.ax,p.ay);
    a.turn.scale.set(UNIT*(p.hit?1.12:1),UNIT*(p.hit?.88:1),UNIT*(p.hit?1.12:1));
    step(a.ch,p.run?1+(p.walk/PI*3)%6:0);a.tool.position.z=p.kick?-.11:0;a.tool.position.y=p.run?Math.abs(cos(p.walk))*.09:0;
    a.turn.visible=!p.blink;a.sh.position.set(p.x,0,p.y);const s=1/(1+p.hz/60);a.sh.children[0].scale.set(14*s,1,12*s);a.d.visible=a.r.visible=p.me}
  for(const a of live)if(!seen.has(a)){a.top.visible=a.sh.visible=false;if(++a.miss>600){scene.remove(a.top,a.sh);live.delete(a)}}else a.miss=0;
  for(const a of seen)live.add(a);
  R.render(scene,cam)};

window.R3D={ok:!!R&&!!FRAG,cam:setCam,frame,project,get el(){return el},_t:{charTpl,toolTpl,cloneChar,prop,bake,step}};
