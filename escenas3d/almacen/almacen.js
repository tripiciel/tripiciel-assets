// escenas3d/almacen/almacen.js — piezas procedurales de almacén para Three.js r160 (sin modelos externos).
// Uso: import * as AL from './almacen.js'; AL.setAniso(renderer.capabilities.getMaxAnisotropy());
// Todas las piezas apoyan en y=0 de su grupo (salvo que se indique) y miden en metros.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PAL={fondo:0x070A1C,violeta:0x5B5BF5,lavanda:0xA99CFF,crema:0xF6F2EA,rojo:0xE5243B,lima:0xC6F432};
let ANI=8;export function setAniso(a){ANI=a}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function ctex(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANI;return {cv,x:cv.getContext('2d'),t}}
export function noise(x,w,h,n,a,col,seed){const r=rng(seed);for(let i=0;i<n;i++){x.fillStyle=col(r());x.globalAlpha=a*r();const s=1+r()*3;x.fillRect(r()*w,r()*h,s,s)}x.globalAlpha=1}
const std=(o)=>new THREE.MeshStandardMaterial(o);
function sh(m){m.castShadow=m.receiveShadow=true;return m}
function boxM(w,h,d,mats){return sh(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats))}

// ---------- texturas ----------
export function kraftTex(seed=1){const T=ctex(1024,1024),x=T.x;x.fillStyle='#b98a55';x.fillRect(0,0,1024,1024);
 noise(x,1024,1024,60000,.25,v=>v>.5?'#8a6234':'#d2a874',seed);const r=rng(seed+3);
 for(let i=0;i<160;i++){x.strokeStyle=`rgba(90,60,30,${.04+r()*.08})`;x.lineWidth=1+r()*2;x.beginPath();const y=r()*1024;x.moveTo(0,y);x.lineTo(1024,y+r()*30-15);x.stroke()}
 T.t.wrapS=T.t.wrapT=THREE.RepeatWrapping;return T.t}
function label(w,h,draw){const T=ctex(w,h);draw(T.x,w,h);return T.t}
function txt(x,s,px,py,font,col,al='center'){x.font=font;x.fillStyle=col;x.textAlign=al;x.textBaseline='middle';x.fillText(s,px,py)}
function leaf(x,cx,cy,s,a,col){x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(0,-s);x.quadraticCurveTo(s*.6,0,0,s);x.quadraticCurveTo(-s*.6,0,0,-s);x.fill();
 x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=s*.05;x.beginPath();x.moveTo(0,-s*.9);x.lineTo(0,s*.9);x.stroke();x.restore()}

// ---------- productos ----------
export function yerbaFront(hi=false){const k=hi?2:1;return label(512*k,784*k,(x,w,h)=>{
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f7a3c');g.addColorStop(1,'#184d26');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.fillStyle='#F6F2EA';x.fillRect(0,0,w,h*.16);x.fillStyle='#e9c94a';x.fillRect(0,h*.16,w,h*.025);
 txt(x,'YERBA MATE',w/2,h*.08,`900 ${76*k}px Inter`,'#184d26');
 for(let i=0;i<7;i++)leaf(x,w*(.3+.4*((i*37)%7)/7),h*(.36+.05*i),w*.13,(i-3)*.5,i%2?'#7fc25a':'#a6d86e');
 x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(w/2,h*.78,w*.36,h*.06,0,0,7);x.fill();
 txt(x,'CON PALO',w/2,h*.76,`800 ${54*k}px Inter`,'#F6F2EA');txt(x,'1 kg',w/2,h*.88,`900 ${70*k}px Inter`,'#e9c94a');
 noise(x,w,h,8000*k,.08,v=>v>.5?'#fff':'#000',5)})}
export function makeYerba({hi=false}={}){const g=new THREE.Group();const W=.34,H=.52,D=.15;
 const fr=yerbaFront(hi);const side=std({color:0x1f5a2d,roughness:.7});const top=std({color:0xF6F2EA,roughness:.75});
 const front=std({map:fr,roughness:.55,metalness:0});const back=std({map:fr,roughness:.6});
 const b=boxM(W,H,D,[side,side,top,top,front,back]);b.position.y=H/2;g.add(b);
 const crimp=sh(new THREE.Mesh(new RoundedBoxGeometry(W*.98,.05,.05,2,.012),top));crimp.position.y=H+.02;g.add(crimp);
 g.userData={W,H,D};return g}
export function makeFideos(){const g=new THREE.Group();const W=.2,H=.42,D=.08;
 const fr=label(320,672,(x,w,h)=>{x.fillStyle='#1f3f9a';x.fillRect(0,0,w,h);x.fillStyle='#f5c518';x.fillRect(0,h*.62,w,h*.38);
  x.fillStyle='#f3e3a0';x.beginPath();x.roundRect(w*.15,h*.18,w*.7,h*.36,20);x.fill();x.strokeStyle='#d8b04a';x.lineWidth=5;
  for(let i=0;i<9;i++){x.beginPath();x.moveTo(w*.2+i*w*.065,h*.2);x.lineTo(w*.22+i*w*.065,h*.52);x.stroke()}
  x.save();x.translate(w/2,h*.81);txt(x,'FIDEOS',0,0,'900 64px Inter','#1f3f9a');x.restore();txt(x,'500 g',w/2,h*.93,'800 34px Inter','#1f3f9a')});
 const side=std({color:0x1f3f9a,roughness:.6});const b=boxM(W,H,D,[side,side,side,side,std({map:fr,roughness:.5}),side]);b.position.y=H/2;g.add(b);g.userData={W,H,D};return g}
export function makeGaseosa(){const g=new THREE.Group();const p=[];
 const prof=[[0,0],[.06,0],[.075,.02],[.078,.06],[.07,.09],[.078,.12],[.078,.38],[.06,.47],[.03,.53],[.022,.56],[.022,.6]];prof.forEach(([r,y])=>p.push(new THREE.Vector2(r,y)));
 const body=sh(new THREE.Mesh(new THREE.LatheGeometry(p,48),new THREE.MeshPhysicalMaterial({color:0x3a1208,roughness:.08,metalness:0,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.4})));g.add(body);
 const lt=label(1024,256,(x,w,h)=>{x.fillStyle='#d62828';x.fillRect(0,0,w,h);x.fillStyle='#F6F2EA';x.fillRect(0,h*.78,w,h*.06);for(const ox of[0,w/2])txt(x,'GASEOSA',ox+w/4,h*.45,'900 96px Inter','#F6F2EA')});
 const band=sh(new THREE.Mesh(new THREE.CylinderGeometry(.0795,.0795,.13,48,1,true),std({map:lt,roughness:.4})));band.position.y=.24;g.add(band);
 const cap=sh(new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.035,24),std({color:0xd62828,roughness:.5})));cap.position.y=.615;g.add(cap);
 g.userData={W:.16,H:.63,D:.16};return g}
export function makeGalletitas(){const g=new THREE.Group();
 const lt=label(1024,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#e88a1a');gr.addColorStop(1,'#b85d0c');x.fillStyle=gr;x.fillRect(0,0,w,h);
  for(let i=0;i<5;i++){x.fillStyle='#d9a35b';x.beginPath();x.arc(80+i*210,h*.5,62,0,7);x.fill();x.fillStyle='#7a3e12';for(let k=0;k<5;k++){x.beginPath();x.arc(60+i*210+k*9,h*.42+(k%2)*24,6,0,7);x.fill()}}
  x.fillStyle='rgba(60,20,0,.55)';x.fillRect(0,h*.05,w,h*.2);txt(x,'GALLETITAS',w/4,h*.15,'900 40px Inter','#F6F2EA');txt(x,'GALLETITAS',w*.75,h*.15,'900 40px Inter','#F6F2EA')});
 const m=std({map:lt,roughness:.35,metalness:.15});const c=sh(new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.34,40),[m,std({color:0xc87416,roughness:.4}),std({color:0xc87416,roughness:.4})]));
 c.rotation.z=Math.PI/2;c.position.y=.07;g.add(c);for(const s of[-1,1]){const e=sh(new THREE.Mesh(new THREE.ConeGeometry(.07,.05,24),std({color:0xc87416,roughness:.45})));e.rotation.z=s*Math.PI/2*-1;e.position.set(s*.19,.07,0);g.add(e)}
 g.userData={W:.44,H:.14,D:.14};return g}
export const PRODUCTOS={yerba:makeYerba,fideos:makeFideos,gaseosa:makeGaseosa,galletitas:makeGalletitas};

// ---------- góndola larga llena (productos instanciados) ----------
export function makeGondola({len=30,shelves=[.18,.6,1.02,1.44,1.86],depth=.5,seed=11,gap=null}={}){
 const g=new THREE.Group();const metal=std({color:0xd9dde3,roughness:.35,metalness:.6});const dark=std({color:0x2a2d35,roughness:.6,metalness:.4});
 const back=sh(new THREE.Mesh(new THREE.BoxGeometry(len,2.15,.06),dark));back.position.set(0,1.075,-depth/2);g.add(back);
 for(let x=-len/2;x<=len/2+.01;x+=1.25){const u=sh(new THREE.Mesh(new THREE.BoxGeometry(.05,2.2,.05),metal));u.position.set(x,1.1,-depth/2+.05);g.add(u)}
 const strips=[];shelves.forEach(y=>{const s=sh(new THREE.Mesh(new THREE.BoxGeometry(len,.03,depth),metal));s.position.set(0,y,0);g.add(s);
  const st=new THREE.Mesh(new THREE.BoxGeometry(len,.045,.01),std({color:0xf2efe6,roughness:.6}));st.position.set(0,y-.005,depth/2+.005);g.add(st);strips.push(st)});
 const r=rng(seed);const cols=[0x8e2b2b,0x2b4f8e,0xd9b13b,0x2f7a3c,0xe0e0d8,0x6b3d8e,0xc2571a,0x1f6a6a,0x9a9a9a,0xb83a5a];
 const items=[];shelves.slice(0,-1).forEach((y,si)=>{const top=shelves[si+1]-y-.06;let x=-len/2+.08;
  while(x<len/2-.1){const w=.08+r()*.16,h=Math.min(top,.16+r()*(top-.14)),d=.12+r()*.22;
   if(!(gap&&si===gap.shelf&&Math.abs(x+w/2-gap.x)<gap.w/2+.05))items.push({x:x+w/2,y:y+.015+h/2,z:depth/2-d/2-.03-r()*.05,w,h,d,c:cols[(r()*cols.length)|0]});x+=w+.01+r()*.02}});
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),std({color:0xffffff,roughness:.55}),items.length);im.castShadow=im.receiveShadow=true;
 const o=new THREE.Object3D(),c=new THREE.Color();items.forEach((it,i)=>{o.position.set(it.x,it.y,it.z);o.scale.set(it.w,it.h,it.d);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHex(it.c).offsetHSL(0,(r()-.5)*.1,(r()-.5)*.12))});
 g.add(im);g.userData={len,shelves,depth};return g}

// ---------- bolsa de papel que se rasga ----------
// update(p): p=0 bolsa cerrada (abierta arriba); p=1 paredes rasgadas y abiertas hacia afuera.
export function makeBolsa({w=1.0,d=.62,h=1.35}={}){const g=new THREE.Group();const kt=kraftTex(4);kt.repeat.set(1.2,1.2);
 const mat=new THREE.MeshStandardMaterial({map:kt,roughness:.85,side:THREE.DoubleSide});
 const bottom=sh(new THREE.Mesh(new THREE.BoxGeometry(w,.02,d),mat));bottom.position.y=.01;g.add(bottom);
 const r=rng(8);const walls=[];
 const defs=[{len:w,pos:[0,0,d/2],ry:0},{len:w,pos:[0,0,-d/2],ry:Math.PI},{len:d,pos:[w/2,0,0],ry:Math.PI/2},{len:d,pos:[-w/2,0,0],ry:-Math.PI/2}];
 defs.forEach((df,k)=>{const piv=new THREE.Group();piv.position.set(...df.pos);piv.rotation.y=df.ry;g.add(piv);
  const jag=[];const n=9;for(let i=0;i<=n;i++)jag.push([(r()-.5)*df.len*.12,h*i/n]);
  const halves=[-1,1].map(s=>{const sp=new THREE.Shape();const x0=s*df.len/2;sp.moveTo(x0,0);sp.lineTo(jag[0][0],0);for(const [jx,jy] of jag)sp.lineTo(jx,jy);sp.lineTo(x0,h);
   // borde superior dentado (papel plegado)
   sp.lineTo(x0,0);const geo=new THREE.ShapeGeometry(sp);const m=sh(new THREE.Mesh(geo,mat));const hg=new THREE.Group();hg.add(m);piv.add(hg);
   return {hg,s,spin:(r()-.5)*1.2}});walls.push({piv,halves,k})});
 // borde plegado arriba (doblez)
 g.userData={w,d,h};
 function update(p){walls.forEach(wl=>{const a=p*1.9;wl.piv.children.forEach(()=>{});wl.halves.forEach(hv=>{hv.hg.rotation.set(a*(.9+.1*hv.s),hv.s*p*.7+hv.spin*p,hv.s*p*.35);
   hv.hg.position.set(hv.s*p*.35,-p*.05,p*.25)})})}
 update(0);return {group:g,update}}

// ---------- mate con vapor ----------
export function makeMate(){const g=new THREE.Group();const p=[];
 [[0,0],[.045,0],[.07,.02],[.085,.06],[.083,.11],[.07,.15],[.06,.17],[.062,.19]].forEach(([r,y])=>p.push(new THREE.Vector2(r,y)));
 const gourd=sh(new THREE.Mesh(new THREE.LatheGeometry(p,48),new THREE.MeshPhysicalMaterial({color:0x4a2a17,roughness:.45,clearcoat:.6,clearcoatRoughness:.3})));g.add(gourd);
 const rim=sh(new THREE.Mesh(new THREE.TorusGeometry(.062,.008,10,48),std({color:0xd8dbe0,metalness:1,roughness:.25})));rim.rotation.x=Math.PI/2;rim.position.y=.19;g.add(rim);
 const yb=new THREE.Mesh(new THREE.CircleGeometry(.058,32),std({color:0x5f8a2e,roughness:.95}));yb.rotation.x=-Math.PI/2;yb.position.y=.185;g.add(yb);
 const bomb=sh(new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.24,10),std({color:0xd8dbe0,metalness:1,roughness:.2})));bomb.position.set(.02,.26,0);bomb.rotation.z=-.22;g.add(bomb);
 const tip=sh(new THREE.Mesh(new THREE.SphereGeometry(.008,10,8),bomb.material));tip.position.set(.047,.375,0);g.add(tip);
 const st=ctex(128,128);{const gr=st.x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');st.x.fillStyle=gr;st.x.fillRect(0,0,128,128)}
 const puffs=[];const r=rng(21);for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.12,.12),new THREE.MeshBasicMaterial({map:st.t,transparent:true,depthWrite:false,opacity:0,color:0xfff3e6}));
  g.add(m);puffs.push({m,ph:r(),sp:.5+r()*.3,sw:r()*6})}
 function update(t,camera){puffs.forEach(o=>{const u=(t*o.sp*.45+o.ph)%1;o.m.position.set(Math.sin(t*1.3+o.sw)*.03*u+.0,.2+u*.42,Math.cos(t*1.1+o.sw)*.02*u);
  o.m.scale.setScalar(.6+u*2.2);o.m.material.opacity=Math.sin(Math.PI*u)*.32;if(camera)o.m.quaternion.copy(camera.quaternion)})}
 return {group:g,update}}

// ---------- vidriera + puerta del almacén ----------
// Frente sobre z=0 del grupo, mira a +z (calle). update(open 0..1, ring t desde el toque).
export function makeVidriera({w=10,h=2.8,doorX=-1.6,doorW=1.0,doorH=2.25,letrero='ALMACÉN'}={}){const g=new THREE.Group();
 const frame=std({color:0x1b1e27,roughness:.45,metalness:.6});
 const glass=new THREE.MeshPhysicalMaterial({color:0xdde8f0,roughness:.03,transparent:true,opacity:.09,depthWrite:false,clearcoat:1,side:THREE.DoubleSide,envMapIntensity:1});
 const post=(x,hh=h)=>{const m=sh(new THREE.Mesh(new THREE.BoxGeometry(.08,hh,.1),frame));m.position.set(x,hh/2,0);g.add(m)};
 for(const x of[-w/2,doorX-doorW/2-.04,doorX+doorW/2+.04,1.4,w/2])post(x);
 const beam=sh(new THREE.Mesh(new THREE.BoxGeometry(w,.12,.12),frame));beam.position.y=h;g.add(beam);
 const sill=sh(new THREE.Mesh(new THREE.BoxGeometry(w,.35,.14),frame));sill.position.y=.175;g.add(sill);
 const panes=[[-w/2,doorX-doorW/2-.04],[doorX+doorW/2+.04,1.4],[1.4,w/2]];
 panes.forEach(([a,b])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(b-a-.08,h-.47),glass);m.position.set((a+b)/2,.35+(h-.47)/2,0);m.renderOrder=3;g.add(m)});
 // letrero vinilo en el vidrio
 const lt=ctex(1024,256);txt(lt.x,letrero,512,128,'900 150px Inter','#A99CFF');
 const lg=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.56),new THREE.MeshBasicMaterial({map:lt.t,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));lg.material.color.setScalar(.85);
 lg.position.set((doorX+doorW/2+1.4)/2+.9,1.75,.01);g.add(lg);
 // toldo a rayas
 const at=ctex(512,64);for(let i=0;i<16;i++){at.x.fillStyle=i%2?'#F6F2EA':'#5B5BF5';at.x.fillRect(i*32,0,32,64)}at.t.wrapS=THREE.RepeatWrapping;at.t.repeat.set(4,1);
 const awn=sh(new THREE.Mesh(new THREE.PlaneGeometry(w,1.0),std({map:at.t,roughness:.8,side:THREE.DoubleSide})));awn.position.set(0,h+.3,.45);awn.rotation.x=-1.0;g.add(awn);
 // puerta (bisagra a la izquierda)
 const door=new THREE.Group();door.position.set(doorX-doorW/2,0,0);g.add(door);
 const df=[[doorW/2,.04,doorW,.08],[doorW/2,doorH-.04,doorW,.08],[.04,doorH/2,.08,doorH],[doorW-.04,doorH/2,.08,doorH]];
 df.forEach(([x,y,ww,hh])=>{const m=sh(new THREE.Mesh(new THREE.BoxGeometry(ww,hh,.06),frame));m.position.set(x,y,0);door.add(m)});
 const dg=new THREE.Mesh(new THREE.PlaneGeometry(doorW-.16,doorH-.16),glass);dg.position.set(doorW/2,doorH/2,0);dg.renderOrder=3;door.add(dg);
 const hdl=sh(new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.4,12),std({color:0xd8dbe0,metalness:1,roughness:.2})));hdl.position.set(doorW-.14,1.05,.06);door.add(hdl);
 const dbeam=sh(new THREE.Mesh(new THREE.BoxGeometry(doorW+.16,.1,.12),frame));dbeam.position.set(doorX,doorH+.05,0);g.add(dbeam);
 // campanita (adentro, sobre la puerta)
 const bell=new THREE.Group();bell.position.set(doorX+.25,doorH-.02,-.12);g.add(bell);
 const bp=[];[[0,-.0],[.045,-.0],[.04,.02],[.025,.06],[.012,.075],[0,.078]].forEach(([r,y])=>bp.push(new THREE.Vector2(r,y-.08)));
 const bm=sh(new THREE.Mesh(new THREE.LatheGeometry(bp,32),std({color:0xd6b14a,metalness:1,roughness:.25,side:THREE.DoubleSide})));bell.add(bm);
 const arm=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.08,6),frame);arm.position.y=.0;bell.add(arm);
 function update(open,ringT=-1){door.rotation.y=-open*1.25;bell.rotation.z=ringT>=0?Math.sin(ringT*38)*.45*Math.exp(-ringT*5):0}
 return {group:g,door,bell,update}}

// ---------- cliente de bloques ----------
export function makeCliente({shirt=0xe07a2e,pants=0x2b3550,skin=0xd9a27a,hair=0x2a1a10}={}){const g=new THREE.Group();
 const M=c=>std({color:c,roughness:.7});const ms=M(shirt),mp=M(pants),mk=M(skin),mh=M(hair),mz=M(0x1a1a1a);
 const hips=new THREE.Group();hips.position.y=.9;g.add(hips);
 const legs=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.1,0,0);hips.add(p);const l=sh(new THREE.Mesh(new RoundedBoxGeometry(.15,.84,.17,2,.03),mp));l.position.y=-.42;p.add(l);
  const sh2=sh(new THREE.Mesh(new RoundedBoxGeometry(.17,.08,.28,2,.03),mz));sh2.position.set(0,-.86,.04);p.add(sh2);return p});
 const torso=sh(new THREE.Mesh(new RoundedBoxGeometry(.44,.6,.24,3,.05),ms));torso.position.y=.32;hips.add(torso);
 const arms=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.29,.56,0);hips.add(p);const a=sh(new THREE.Mesh(new RoundedBoxGeometry(.12,.52,.13,2,.03),ms));a.position.y=-.24;p.add(a);
  const hnd=sh(new THREE.Mesh(new RoundedBoxGeometry(.1,.1,.1,2,.03),mk));hnd.position.y=-.55;p.add(hnd);return p});
 const neck=sh(new THREE.Mesh(new THREE.BoxGeometry(.1,.06,.1),mk));neck.position.y=.65;hips.add(neck);
 const ft=ctex(256,256);{const x=ft.x;x.fillStyle='#'+new THREE.Color(skin).getHexString();x.fillRect(0,0,256,256);x.fillStyle='#1a1a1a';x.beginPath();x.arc(88,112,13,0,7);x.arc(168,112,13,0,7);x.fill();
  x.strokeStyle='#5a2a1a';x.lineWidth=9;x.lineCap='round';x.beginPath();x.arc(128,150,40,.3,Math.PI-.3);x.stroke()}
 const hm=[mk,mk,mh,mk,std({map:ft.t,roughness:.7}),mk];const head=sh(new THREE.Mesh(new THREE.BoxGeometry(.3,.32,.28),hm));head.position.y=.85;hips.add(head);
 const hr=sh(new THREE.Mesh(new RoundedBoxGeometry(.32,.08,.3,2,.03),mh));hr.position.y=1.02;hips.add(hr);
 // walk(ph): ph en ciclos; amp 0..1
 function walk(ph,amp=1){const a=Math.sin(ph*Math.PI*2)*.5*amp;legs[0].rotation.x=a;legs[1].rotation.x=-a;arms[0].rotation.x=-a*.8;arms[1].rotation.x=a*.8;
  hips.position.y=.9+Math.abs(Math.cos(ph*Math.PI*2))*.025*amp-.012*amp;torso.rotation.y=a*.08}
 walk(0,0);return {group:g,walk}}

// ---------- celular (pantalla = textura que se pasa) y mostrador ----------
export function makeCelular(screenTex){const g=new THREE.Group();const W=.36,H=.76,T=.03;
 const body=sh(new THREE.Mesh(new RoundedBoxGeometry(W,T,H,4,.012),new THREE.MeshPhysicalMaterial({color:0x15161b,metalness:.6,roughness:.3,clearcoat:1})));body.position.y=T/2;g.add(body);
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(W*.92,W*.92*19.5/9),new THREE.MeshBasicMaterial({map:screenTex,toneMapped:false}));scr.rotation.x=-Math.PI/2;scr.position.y=T+.001;g.add(scr);
 g.userData={W,H,T,scrW:W*.92,scrH:W*.92*19.5/9};return {group:g,screen:scr}}
export function makeMostrador({w=2.6,h=1.0,d=.85}={}){const g=new THREE.Group();
 const wt=ctex(1024,512);{const x=wt.x;x.fillStyle='#6b4226';x.fillRect(0,0,1024,512);const r=rng(31);for(let i=0;i<220;i++){x.strokeStyle=`rgba(${40+r()*40|0},${20+r()*20|0},10,${.15+r()*.25})`;x.lineWidth=1+r()*3;x.beginPath();const y=r()*512;x.moveTo(0,y);x.bezierCurveTo(300,y+r()*20-10,700,y+r()*20-10,1024,y+r()*16-8);x.stroke()}}
 const top=sh(new THREE.Mesh(new THREE.BoxGeometry(w,.06,d),std({map:wt.t,roughness:.45})));top.position.y=h-.03;g.add(top);
 const base=sh(new THREE.Mesh(new THREE.BoxGeometry(w-.1,h-.06,d-.1),std({color:0x2a1c14,roughness:.7})));base.position.y=(h-.06)/2;g.add(base);
 g.userData={w,h,d};return g}
