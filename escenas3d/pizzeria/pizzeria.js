// escenas3d/pizzeria/pizzeria.js — pizzería de barrio procedural para Three.js r160 (sin modelos externos).
// Uso: import * as PZ from './pizzeria.js'; PZ.setAniso(renderer.capabilities.getMaxAnisotropy());
// Metros, y=0 = piso. Ver README.md.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PAL={fondo:0x070A1C,violeta:0x5B5BF5,lavanda:0xA99CFF,crema:0xF6F2EA,rojo:0xE5243B,lima:0xC6F432};
let ANI=8;export function setAniso(a){ANI=a}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function ctex(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANI;return {cv,x:cv.getContext('2d'),t}}
export function noise(x,w,h,n,a,col,seed){const r=rng(seed);for(let i=0;i<n;i++){x.fillStyle=col(r());x.globalAlpha=a*r();const s=1+r()*3;x.fillRect(r()*w,r()*h,s,s)}x.globalAlpha=1}
export const std=o=>new THREE.MeshStandardMaterial(o);
export const glow=(c,k=1)=>{const m=new THREE.MeshBasicMaterial({color:c,toneMapped:false});m.color.multiplyScalar(k);return m};
export function sh(m){m.castShadow=m.receiveShadow=true;return m}
const box=(w,h,d,m)=>sh(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m));
const rbox=(w,h,d,r,m)=>sh(new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,r),m));
function txt(x,s,px,py,font,col,al='center'){x.font=font;x.fillStyle=col;x.textAlign=al;x.textBaseline='middle';x.fillText(s,px,py)}
export function softDot(){const T=ctex(128,128),x=T.x;const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return T.t}

// ================= pizza =================
export function cheeseTex(seed=2){const T=ctex(1024,1024),x=T.x;x.fillStyle='#8a4a1e';x.fillRect(0,0,1024,1024);
 const g=x.createRadialGradient(512,512,40,512,512,500);g.addColorStop(0,'#ffe9a6');g.addColorStop(.75,'#f6cf6a');g.addColorStop(.93,'#e0a640');g.addColorStop(1,'#b8762c');x.fillStyle=g;x.beginPath();x.arc(512,512,500,0,7);x.fill();
 const r=rng(seed);for(let i=0;i<140;i++){x.fillStyle=`rgba(${170+r()*40|0},${90+r()*30|0},30,${.25+r()*.4})`;x.beginPath();x.ellipse(80+r()*864,80+r()*864,6+r()*26,4+r()*18,r()*3,0,7);x.fill()}
 for(let i=0;i<90;i++){x.fillStyle=`rgba(255,250,215,${.3+r()*.4})`;x.beginPath();x.ellipse(100+r()*824,100+r()*824,10+r()*30,8+r()*22,r()*3,0,7);x.fill()}
 for(let i=0;i<12;i++){const a=r()*6.28,d=r()*380;const cx=512+Math.cos(a)*d,cy=512+Math.sin(a)*d;x.fillStyle='#1d1a14';x.beginPath();x.arc(cx,cy,22,0,7);x.fill();x.fillStyle='#f6cf6a';x.beginPath();x.arc(cx,cy,8,0,7);x.fill()}
 for(let i=0;i<500;i++){x.fillStyle=r()>.5?'#3d5a1e':'#5e7a2a';x.fillRect(80+r()*864,80+r()*864,2+r()*4,2+r()*4)}
 return T.t}
// makePizza({r}) → {group, slice, update(lift 0..1, t)}; la porción se levanta y el queso se estira con hilos que gotean.
export function makePizza({r=.19,sliceAng=Math.PI/3,seed=2}={}){const g=new THREE.Group();const ct=cheeseTex(seed);
 const top=std({map:ct,color:0xcfcfcf,roughness:.55,metalness:0});const side=std({color:0xc9883f,roughness:.8});const crustM=std({color:0xc98a45,roughness:.75});const botM=std({color:0xe8b070,roughness:.8,emissive:0x3a2008});
 const a0=Math.PI/2-sliceAng/2;
 const body=new THREE.Group();g.add(body);
 const base=sh(new THREE.Mesh(new THREE.CylinderGeometry(r,r,.014,64,1,false,a0+sliceAng,Math.PI*2-sliceAng),[side,top,side]));base.position.y=.007;body.add(base);
 const cr=sh(new THREE.Mesh(new THREE.TorusGeometry(r,.017,10,64,Math.PI*2-sliceAng),crustM));body.add(cr);
 const slice=new THREE.Group();g.add(slice);
 const sb=sh(new THREE.Mesh(new THREE.CylinderGeometry(r,r,.014,24,1,false,a0,sliceAng),[side,top,botM]));sb.position.y=.007;slice.add(sb);
 const sc=sh(new THREE.Mesh(new THREE.TorusGeometry(r,.017,10,20,sliceAng),crustM));sc.rotation.set(Math.PI/2,0,-a0);sc.position.y=.014;slice.add(sc);
 // arco del toro: param a = theta del cilindro − π/2 (tras rotar −π/2 en x)
 const fixArc=(m,start)=>{m.rotation.set(-Math.PI/2,0,0);m.rotation.z=start-Math.PI/2;};
 fixArc(cr,a0+sliceAng);fixArc(sc,a0);cr.position.y=sc.position.y=.012;
 // hilos de queso: cilindros de 2 tramos con panza
 const cm=std({color:0xf0d48a,roughness:.4});const strings=[];const R=rng(seed+5);
 for(let i=0;i<8;i++){const e=i%2;const rad=r*(.2+.72*R());const ang=e?a0:a0+sliceAng;
  const segs=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,6,1,true),cm);g.add(m);return m});
  const drop=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),cm);g.add(drop);
  strings.push({rad,ang,side:e?1:-1,segs,drop,th:.004+R()*.004,ph:R()})}
 const tip=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),M=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),q=new THREE.Quaternion();
 function seg(m,p,q2,th){const d=new THREE.Vector3().subVectors(q2,p);const L=d.length();m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(Y,d.normalize());m.scale.set(th,Math.max(L,1e-4),th)}
 function update(lift,t=0){const l=Math.max(0,lift);
  // la porción sube y se inclina hacia afuera (la punta queda abajo, como cuando se levanta con la mano)
  const dir=new THREE.Vector3(Math.sin(a0+sliceAng/2),0,Math.cos(a0+sliceAng/2));
  slice.position.set(dir.x*l*.12,l*.17,dir.z*l*.12);slice.rotation.set(0,0,0);
  const ax=new THREE.Vector3(-dir.z,0,dir.x);slice.quaternion.setFromAxisAngle(ax,l*.12);
  slice.updateMatrix();
  strings.forEach((s,k)=>{const vis=l>.02&&l<.995;s.segs.forEach(m=>m.visible=vis);s.drop.visible=vis;if(!vis)return;
   const aA=s.ang-s.side*.06,aB=s.ang+s.side*.08;
   A.set(Math.sin(aA)*s.rad,.014,Math.cos(aA)*s.rad);// borde del corte de la pizza
   B.set(Math.sin(aB)*s.rad,.012,Math.cos(aB)*s.rad).applyMatrix4(slice.matrix);// borde de la porción
   const L=A.distanceTo(B);const sag=.06*l+.012*Math.sin(t*3+s.ph*6);M.lerpVectors(A,B,.5);M.y-=sag;M.x+=Math.sin(s.ph*9)*.01;
   const th=s.th/Math.sqrt(1+L*25);seg(s.segs[0],A,M,th);seg(s.segs[1],M,B,th*.85);
   const dp=((t*.9+s.ph)%1);s.drop.position.set(M.x,M.y-dp*.09,M.z);const ds=th*1.6*(1-dp*.5);s.drop.scale.set(ds,ds*(1.6+dp*2),ds)})}
 update(0);return {group:g,slice,update,r}}

// ================= caja de pizza =================
export function boxTex(){const T=ctex(512,512),x=T.x;x.fillStyle='#d9b98a';x.fillRect(0,0,512,512);noise(x,512,512,9000,.18,v=>v>.5?'#a3804f':'#f0d7ad',3);
 x.strokeStyle='#b22a2a';x.lineWidth=10;x.strokeRect(40,40,432,432);txt(x,'PIZZA',256,230,'900 96px Inter','#b22a2a');txt(x,'CALIENTE',256,320,'800 44px Inter','#b22a2a');return T.t}
// makeCaja() → {group, lid, update(abrir 0..1)}; bisagra atrás (−z), tapa se levanta hacia atrás.
export function makeCaja({s=.42,h=.045}={}){const g=new THREE.Group();const bt=boxTex();const kr=std({color:0xd2b080,roughness:.85});const tm=std({map:bt,roughness:.8});
 const bot=box(s,.004,s,kr);bot.position.y=.002;g.add(bot);
 [[0,h/2,s/2,s,h,.004],[0,h/2,-s/2,s,h,.004],[s/2,h/2,0,.004,h,s],[-s/2,h/2,0,.004,h,s]].forEach(([px,py,pz,w,hh,d])=>{const m=box(w,hh,d,kr);m.position.set(px,py,pz);g.add(m)});
 const lid=new THREE.Group();lid.position.set(0,h,-s/2);g.add(lid);
 const lt=box(s,.004,s,[kr,kr,tm,kr,kr,kr]);lt.position.set(0,0,s/2);lid.add(lt);
 const lf=box(s,.03,.004,kr);lf.position.set(0,-.015,s);lid.add(lf);
 function update(o){lid.rotation.x=-o*1.75}
 return {group:g,lid,update}}
export function makePilaCajas(n=7,seed=4){const g=new THREE.Group();const R=rng(seed);const kr=std({color:0xd2b080,roughness:.85});const tm=std({map:boxTex(),roughness:.8});
 for(let i=0;i<n;i++){const m=box(.42,.05,.42,[kr,kr,tm,kr,kr,kr]);m.position.set((R()-.5)*.02,.025+i*.051,(R()-.5)*.02);m.rotation.y=(R()-.5)*.08;g.add(m)}return g}
export function makePala(){const g=new THREE.Group();const w=std({color:0xb78a55,roughness:.6});
 const p=rbox(.36,.012,.42,.004,w);g.add(p);const hd=sh(new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.9,10),w));hd.rotation.x=Math.PI/2;hd.position.z=.66;g.add(hd);return g}

// ================= personas =================
// makePersona({tipo:'pizzero'|'cliente'|'repartidor'}) → {group, pose({...}), handR, handL, walk(ph,amp)}
export function makePersona({tipo='cliente',skin=0xd9a27a,hair=0x2a1a10,seed=1}={}){const g=new THREE.Group();const M=(c,r=.7)=>std({color:c,roughness:r});
 const top=tipo==='pizzero'?0xf2efe8:tipo==='repartidor'?0x2b2f66:0x2f6f8a,pants=tipo==='pizzero'?0x2a2a30:0x2b3550;
 const ms=M(top),mp=M(pants),mk=M(skin),mh=M(hair),mz=M(0x161616);
 const hips=new THREE.Group();hips.position.y=.92;g.add(hips);
 const legs=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.1,0,0);hips.add(p);const l=rbox(.15,.86,.17,.03,mp);l.position.y=-.43;p.add(l);
  const fo=rbox(.16,.07,.28,.025,mz);fo.position.set(0,-.885,.045);p.add(fo);return p});
 const torso=rbox(.46,.62,.25,.05,ms);torso.position.y=.33;hips.add(torso);
 if(tipo==='cliente'){const z=box(.012,.58,.01,M(0xd0d0d0,.3));z.position.set(0,.33,.128);hips.add(z);const col=rbox(.36,.08,.27,.03,ms);col.position.y=.64;hips.add(col)}
 if(tipo==='pizzero'){const at=ctex(256,256);{const x=at.x;x.fillStyle='#fbfaf6';x.fillRect(0,0,256,256);noise(x,256,256,3000,.5,v=>v>.5?'#e8e2d4':'#ffffff',seed+2);const R=rng(seed);for(let i=0;i<18;i++){x.fillStyle=`rgba(225,215,195,${.4+R()*.4})`;x.beginPath();x.ellipse(R()*256,80+R()*176,8+R()*20,6+R()*12,R()*3,0,7);x.fill()}}
  const ap=box(.4,.7,.02,std({map:at.t,roughness:.9}));ap.position.set(0,.06,.135);hips.add(ap)}
 const mkArm=s=>{const sp=new THREE.Group();sp.position.set(s*.3,.58,0);hips.add(sp);const up=rbox(.12,.32,.13,.03,ms);up.position.y=-.15;sp.add(up);
  const el=new THREE.Group();el.position.y=-.3;sp.add(el);const fo=rbox(.11,.28,.12,.03,tipo==='pizzero'?mk:ms);fo.position.y=-.13;el.add(fo);
  const hand=new THREE.Group();hand.position.y=-.3;el.add(hand);const hm=rbox(.09,.11,.09,.03,mk);hand.add(hm);return {sp,el,hand}};
 const aR=mkArm(-1),aL=mkArm(1);// R = derecha del personaje (−x local cuando mira a +z)
 const neck=box(.1,.07,.1,mk);neck.position.y=.68;hips.add(neck);
 const ft=ctex(256,256);{const x=ft.x;x.fillStyle='#'+new THREE.Color(skin).getHexString();x.fillRect(0,0,256,256);x.fillStyle='#1a1a1a';x.beginPath();x.arc(88,118,12,0,7);x.arc(168,118,12,0,7);x.fill();
  x.fillStyle='#3a2416';x.fillRect(66,84,44,9);x.fillRect(146,84,44,9);x.strokeStyle='#6a2e1e';x.lineWidth=8;x.lineCap='round';x.beginPath();x.arc(128,158,34,.35,Math.PI-.35);x.stroke();
  if(tipo==='pizzero'){x.fillStyle='#3a2416';x.beginPath();x.ellipse(128,188,52,14,0,0,Math.PI,true);x.fill()}}
 const head=new THREE.Group();head.position.y=.88;hips.add(head);
 const hb=sh(new THREE.Mesh(new RoundedBoxGeometry(.3,.33,.29,3,.06),[mk,mk,mh,mk,std({map:ft.t,roughness:.7}),mk]));head.add(hb);
 if(tipo==='pizzero'){const hat=sh(new THREE.Mesh(new THREE.CylinderGeometry(.17,.155,.2,20),M(0xffffff,.8)));hat.position.y=.24;head.add(hat);
  const puff=sh(new THREE.Mesh(new THREE.SphereGeometry(.2,20,12,0,Math.PI*2,0,Math.PI/2),M(0xffffff,.8)));puff.position.y=.33;puff.scale.y=.6;head.add(puff)}
 else if(tipo==='repartidor'){const hel=sh(new THREE.Mesh(new THREE.SphereGeometry(.21,24,16),std({color:0xE5243B,roughness:.3,metalness:.2})));hel.position.y=.05;hel.scale.set(1,1,1.05);head.add(hel);
  const vis=new THREE.Mesh(new THREE.SphereGeometry(.212,24,8,-.9,1.8,1.2,.6),std({color:0x111,roughness:.05,metalness:.8}));vis.position.y=.05;vis.rotation.y=0;head.add(vis)}
 else{const hr=rbox(.32,.09,.31,.03,mh);hr.position.y=.18;head.add(hr);const bk=rbox(.32,.2,.06,.03,mh);bk.position.set(0,.08,-.13);head.add(bk)}
 // pose: ángulos en radianes. rx = adelante(+)/atrás, rz = abrir hacia el costado
 function pose({sR=[0,0],sL=[0,0],eR=0,eL=0,head:hd=[0,0],legs:lg=[0,0],knee=0}={}){aR.sp.rotation.set(-sR[0],0,-sR[1]);aL.sp.rotation.set(-sL[0],0,sL[1]);aR.el.rotation.x=-eR;aL.el.rotation.x=-eL;
  head.rotation.set(hd[0],hd[1],0);legs[0].rotation.x=-lg[0];legs[1].rotation.x=-lg[1]}
 function walk(ph,amp=1){const a=Math.sin(ph*Math.PI*2)*.5*amp;legs[0].rotation.x=a;legs[1].rotation.x=-a;aR.sp.rotation.set(-a*.7,0,-.06);aL.sp.rotation.set(a*.7,0,.06);aR.el.rotation.x=-.25;aL.el.rotation.x=-.25;
  hips.position.y=.92+Math.abs(Math.cos(ph*Math.PI*2))*.025*amp-.012*amp}
 pose({sR:[0,.06],sL:[0,.06],eR:.15,eL:.15});
 return {group:g,hips,head,handR:aR.hand,handL:aL.hand,pose,walk}}

// ================= celular vertical (para tener en la mano) =================
export function makeCelularV(tex){const g=new THREE.Group();const W=.075,H=.16,T=.009;
 const body=sh(new THREE.Mesh(new RoundedBoxGeometry(W,H,T,3,.004),new THREE.MeshPhysicalMaterial({color:0x15161b,metalness:.6,roughness:.3,clearcoat:1})));g.add(body);
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(W*.9,H*.92),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));scr.position.z=T/2+.0005;g.add(scr);
 g.userData={W,H,T,scrW:W*.9,scrH:H*.92};return {group:g,screen:scr}}

// ================= moto de delivery =================
export function makeMoto(){const g=new THREE.Group();const red=std({color:0xE5243B,roughness:.35,metalness:.3}),blk=std({color:0x141416,roughness:.6}),chr=std({color:0xd0d4da,metalness:1,roughness:.2});
 const wheel=x=>{const w=new THREE.Group();w.position.set(x,.29,0);const t=sh(new THREE.Mesh(new THREE.TorusGeometry(.24,.06,12,32),blk));w.add(t);const h=sh(new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.05,20),chr));h.rotation.x=Math.PI/2;w.add(h);g.add(w);return w};
 const wf=wheel(.62),wb=wheel(-.6);
 const body=rbox(.9,.3,.34,.08,red);body.position.set(-.15,.6,0);g.add(body);
 const seat=rbox(.6,.1,.3,.04,blk);seat.position.set(-.25,.8,0);g.add(seat);
 const fork=box(.06,.6,.06,chr);fork.position.set(.55,.6,0);fork.rotation.z=-.35;g.add(fork);
 const front=rbox(.22,.42,.36,.06,red);front.position.set(.42,.78,0);front.rotation.z=-.3;g.add(front);
 const bar=sh(new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.66,10),blk));bar.rotation.x=Math.PI/2;bar.position.set(.5,1.08,0);g.add(bar);
 const hl=new THREE.Mesh(new THREE.SphereGeometry(.07,16,10),glow(0xfff1c8,2.2));hl.position.set(.58,.98,0);g.add(hl);
 const tl=new THREE.Mesh(new THREE.BoxGeometry(.04,.05,.14),glow(0xff2020,1.6));tl.position.set(-.62,.72,0);g.add(tl);
 const crate=rbox(.46,.42,.46,.03,std({color:0x5B5BF5,roughness:.5}));crate.position.set(-.5,1.05,0);g.add(crate);
 const lab=ctex(256,256);txt(lab.x,'',0,0,'10px Inter','#000');lab.x.fillStyle='#F6F2EA';lab.x.fillRect(0,0,256,256);txt(lab.x,'DELIVERY',128,128,'900 44px Inter','#070A1C');
 const lp=new THREE.Mesh(new THREE.PlaneGeometry(.36,.36),std({map:lab.t,roughness:.6}));lp.position.set(-.5,1.05,.232);g.add(lp);
 const ex=sh(new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.5,12),chr));ex.rotation.z=Math.PI/2;ex.position.set(-.45,.36,-.17);g.add(ex);
 function update(spin){wf.rotation.z=-spin;wb.rotation.z=-spin}
 return {group:g,update,headlight:hl}}

// ================= local completo =================
// makeLocal() → {group, refs, update(t)}. Planta: x −5..5, z −5 (pared del horno) .. 4.5 (vidriera), techo 3.2.
export function makeLocal({seed=7}={}){const g=new THREE.Group();const R=rng(seed);const refs={};
 // piso de baldosas
 {const T=ctex(1024,1024),x=T.x;for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#d8d2c4':'#2b2826';x.fillRect(i*128,j*128,128,128)}noise(x,1024,1024,40000,.2,v=>v>.5?'#000':'#fff',2);
  T.t.wrapS=T.t.wrapT=THREE.RepeatWrapping;T.t.repeat.set(5,5);const m=new THREE.Mesh(new THREE.PlaneGeometry(10,9.5),std({map:T.t,roughness:.35,metalness:.05}));m.rotation.x=-Math.PI/2;m.position.set(0,0,-.25);m.receiveShadow=true;g.add(m)}
 // azulejos blancos
 const tile=ctex(512,512);{const x=tile.x;x.fillStyle='#9c9a94';x.fillRect(0,0,512,512);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=232+((i*7+j*3)%5)*4;x.fillStyle=`rgb(${v},${v-2},${v-6})`;x.fillRect(i*64+2,j*64+2,60,60)}tile.t.wrapS=tile.t.wrapT=THREE.RepeatWrapping}
 const wallT=(w,h)=>{const t=tile.t.clone();t.needsUpdate=true;t.repeat.set(w/1.0,h/1.0);return std({map:t,roughness:.25,metalness:0})};
 const paint=std({color:0x3a2a3a,roughness:.85});
 const back=new THREE.Mesh(new THREE.PlaneGeometry(10,1.9),wallT(10,1.9));back.position.set(0,.95,-5);back.receiveShadow=true;g.add(back);
 const backU=new THREE.Mesh(new THREE.PlaneGeometry(10,1.3),paint);backU.position.set(0,2.55,-5);g.add(backU);
 [[-5,1],[5,-1]].forEach(([x,s])=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(9.5,1.9),wallT(9.5,1.9));w.rotation.y=s*Math.PI/2;w.position.set(x,.95,-.25);w.receiveShadow=true;g.add(w);
  const u=new THREE.Mesh(new THREE.PlaneGeometry(9.5,1.3),paint);u.rotation.y=s*Math.PI/2;u.position.set(x,2.55,-.25);g.add(u)});
 const ceil=new THREE.Mesh(new THREE.PlaneGeometry(10,9.5),std({color:0x24202a,roughness:.9}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,3.2,-.25);g.add(ceil);
 // tubos de luz
 for(const [x,z] of [[-2.5,-2.5],[1.5,-2.5],[-2.5,1.5],[1.5,1.5]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.4,10),glow(0xfff4e0,1.6));t.rotation.z=Math.PI/2;t.position.set(x,3.08,z);g.add(t);
  const hous=box(1.5,.04,.12,std({color:0xdddddd,roughness:.5}));hous.position.set(x,3.15,z);g.add(hous)}
 // ventilador de techo
 {const f=new THREE.Group();f.position.set(-.5,2.85,-.3);g.add(f);const rod=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.35,8),std({color:0x333}));rod.position.y=.17;f.add(rod);
  const hub=sh(new THREE.Mesh(new THREE.CylinderGeometry(.1,.08,.12,16),std({color:0x8a7a68,metalness:.6,roughness:.4})));f.add(hub);
  const bl=new THREE.Group();f.add(bl);for(let i=0;i<4;i++){const b=box(.62,.012,.13,std({color:0x6b4a2e,roughness:.6}));b.position.x=.38;const p=new THREE.Group();p.rotation.y=i*Math.PI/2;p.add(b);b.rotation.x=.12;bl.add(p)}refs.fan=bl}
 // horno de barro
 {const h=new THREE.Group();h.position.set(-2.6,0,-4.05);g.add(h);refs.horno=h;
  const brT=ctex(512,512);{const x=brT.x;x.fillStyle='#4a2a1c';x.fillRect(0,0,512,512);for(let j=0;j<16;j++)for(let i=0;i<9;i++){x.fillStyle=`rgb(${120+R()*50|0},${55+R()*25|0},${35+R()*15|0})`;x.fillRect(i*60+(j%2)*30-30,j*32+2,56,28)}}
  const base=box(2.0,.95,1.6,std({map:brT.t,roughness:.9}));base.position.y=.475;h.add(base);
  const clay=ctex(512,512);{const x=clay.x;x.fillStyle='#a86a42';x.fillRect(0,0,512,512);noise(x,512,512,30000,.3,v=>v>.5?'#6e3f25':'#c98a5c',8)}
  const dome=sh(new THREE.Mesh(new THREE.SphereGeometry(.95,40,20,0,Math.PI*2,0,Math.PI/2),std({map:clay.t,roughness:.95})));dome.position.y=.95;dome.scale.set(1,.85,.9);h.add(dome);
  const mouthG=new THREE.Shape();mouthG.moveTo(-.38,0);mouthG.lineTo(-.38,.25);mouthG.absarc(0,.25,.38,Math.PI,0,true);mouthG.lineTo(.38,0);mouthG.lineTo(-.38,0);
  const mouth=new THREE.Mesh(new THREE.ShapeGeometry(mouthG),new THREE.MeshBasicMaterial({color:0x120604}));mouth.position.set(0,.96,.8);h.add(mouth);
  const fireT=ctex(256,256);{const x=fireT.x;const gg=x.createRadialGradient(128,200,10,128,170,140);gg.addColorStop(0,'rgba(255,240,180,1)');gg.addColorStop(.3,'rgba(255,160,40,1)');gg.addColorStop(.7,'rgba(200,50,10,.8)');gg.addColorStop(1,'rgba(60,10,0,0)');x.fillStyle=gg;x.fillRect(0,0,256,256)}
  const fires=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.32,.42),new THREE.MeshBasicMaterial({map:fireT.t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.material.color.setScalar(1.6);m.position.set(-.22+i*.11,1.12,.72-i%2*.04);h.add(m);fires.push(m)}
  const fl=new THREE.PointLight(0xff8a2a,10,7,1.5);fl.position.set(0,1.25,1.25);h.add(fl);refs.fireLight=fl;refs.fires=fires;
  const arch=sh(new THREE.Mesh(new THREE.TorusGeometry(.42,.06,8,24,Math.PI),std({map:brT.t,roughness:.9})));arch.position.set(0,1.21,.8);h.add(arch);
  const ch=box(.22,1.3,.22,std({map:brT.t,roughness:.9}));ch.position.set(.3,2.4,-.2);h.add(ch);
  const logs=std({color:0x5a3a22,roughness:.9});for(let i=0;i<6;i++){const l=sh(new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,8),logs));l.rotation.z=Math.PI/2;l.position.set(1.25,.08+Math.floor(i/3)*.12,.3+(i%3)*.13);h.add(l)}}
 // mostrador de acero
 {const m=new THREE.Group();m.position.set(.4,0,-1.8);g.add(m);refs.mostrador=m;const st=std({color:0xc9ced6,metalness:.9,roughness:.32});
  const brT=ctex(512,256);{const x=brT.x;x.fillStyle='#b9bec6';x.fillRect(0,0,512,256);for(let i=0;i<400;i++){{const v=R()>.5?255:90;x.strokeStyle=`rgba(${v},${v},${v},.12)`};x.beginPath();const y=R()*256;x.moveTo(0,y);x.lineTo(512,y);x.stroke()}}
  const top=box(3.6,.05,.85,std({map:brT.t,metalness:.85,roughness:.38}));top.position.y=.975;m.add(top);
  const fr=box(3.5,.95,.75,std({color:0x9aa0a8,metalness:.85,roughness:.38}));fr.position.y=.475;m.add(fr);
  const pila=makePilaCajas(7);pila.position.set(1.45,1.0,-.05);m.add(pila);const p2=makePilaCajas(4,9);p2.position.set(1.0,1.0,.05);p2.rotation.y=.3;m.add(p2);
  // frascos de orégano y aceite
  const jar=std({color:0x5e7a2a,roughness:.5});[[-1.5,.2],[-1.35,.25]].forEach(([x,z],i)=>{const j=sh(new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.14,14),i?std({color:0xd8b040,roughness:.2,metalness:.1,transparent:true,opacity:.85}):jar));j.position.set(x,1.07,z);m.add(j)})}
 // pizarrón con precios (cambiable)
 {const T=ctex(1024,600);refs.pizarronTex=T;const b=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.29),std({map:T.t,roughness:.9}));b.position.set(1.7,2.15,-4.97);g.add(b);
  const fr=new THREE.Mesh(new THREE.BoxGeometry(2.32,1.41,.04),std({color:0x6b4a2e,roughness:.7}));fr.position.set(1.7,2.15,-4.995);g.add(fr);refs.pizarron=b;drawPizarron('tapado')}
 function drawPizarron(mode){const {x,t}=refs.pizarronTex;x.fillStyle='#1f2a24';x.fillRect(0,0,1024,600);noise(x,1024,600,20000,.15,v=>v>.5?'#fff':'#000',4);
  txt(x,'PIZZAS',512,80,'900 84px Inter','#F6F2EA');x.strokeStyle='rgba(246,242,234,.6)';x.lineWidth=4;x.beginPath();x.moveTo(330,130);x.lineTo(694,130);x.stroke();
  txt(x,'MUZZA GRANDE',70,230,'800 64px Inter','#F6F2EA','left');
  if(mode==='tapado'){x.fillStyle='rgba(229,36,59,.18)';x.fillRect(600,180,380,100);txt(x,'$??.???',790,232,'900 76px Inter','#E5243B')}
  else{x.fillStyle='#070A1C';x.fillRect(610,180,370,100);txt(x,'$9.500',795,232,'900 76px Inter','#C6F432')}
  txt(x,'+ FAINÁ',70,350,'700 52px Inter','rgba(246,242,234,.85)','left');txt(x,'+ GASEOSA',70,440,'700 52px Inter','rgba(246,242,234,.85)','left');
  if(mode!=='tapado')txt(x,'(ejemplo)',795,310,'700 40px Inter','#C6F432');
  x.strokeStyle='rgba(169,156,255,.7)';x.lineWidth=5;x.beginPath();x.arc(860,470,60,0,Math.PI*1.6);x.stroke();t.needsUpdate=true}
 refs.drawPizarron=drawPizarron;
 // heladera de gaseosas
 {const h=new THREE.Group();h.position.set(4.45,0,-3.0);h.rotation.y=-Math.PI/2;g.add(h);
  const cab=box(1.0,2.05,.8,std({color:0xE5243B,roughness:.4,metalness:.2}));cab.position.y=1.025;h.add(cab);
  const it=ctex(512,1024);{const x=it.x;const gg=x.createLinearGradient(0,0,0,1024);gg.addColorStop(0,'#eaf6ff');gg.addColorStop(1,'#bfe0ff');x.fillStyle=gg;x.fillRect(0,0,512,1024);
   const cols=['#E5243B','#2a8f3a','#f29a1f','#3a5bd9','#C6F432'];for(let s=0;s<5;s++){x.fillStyle='#8aa0b8';x.fillRect(0,190+s*190,512,10);for(let i=0;i<7;i++){x.fillStyle=cols[(i+s)%5];x.beginPath();x.roundRect(20+i*70,60+s*190,46,130,[18,18,6,6]);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(28+i*70,80+s*190,8,90)}}}
  const door=new THREE.Mesh(new THREE.PlaneGeometry(.84,1.7),new THREE.MeshBasicMaterial({map:it.t,toneMapped:false}));door.material.color.setScalar(1.05);door.position.set(0,1.1,.405);h.add(door);
  const tl=ctex(512,128);tl.x.fillStyle='#E5243B';tl.x.fillRect(0,0,512,128);txt(tl.x,'BEBIDAS FRÍAS',256,64,'900 60px Inter','#F6F2EA');
  const top=new THREE.Mesh(new THREE.PlaneGeometry(.9,.2),new THREE.MeshBasicMaterial({map:tl.t,toneMapped:false}));top.position.set(0,1.93,.405);h.add(top);
  const cl=new THREE.PointLight(0xcfe6ff,4,4,1.6);cl.position.set(0,1.2,1.0);h.add(cl)}
 // mesas
 const wood=std({color:0x7a5230,roughness:.6}),mt=std({color:0x2a2a2e,metalness:.7,roughness:.4});
 for(const [x,z] of [[-3.3,.6],[3.2,1.6],[-3.4,2.9]]){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);const tp=sh(new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.04,28),wood));tp.position.y=.76;t.add(tp);
  const leg=sh(new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.74,10),mt));leg.position.y=.37;t.add(leg);const ft=sh(new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.02,20),mt));ft.position.y=.01;t.add(ft);
  for(const a of [0,Math.PI]){const c=new THREE.Group();c.position.set(Math.sin(a)*.7,0,Math.cos(a)*.7);c.rotation.y=a;t.add(c);const s=box(.4,.04,.4,wood);s.position.y=.46;c.add(s);const b=box(.4,.45,.04,wood);b.position.set(0,.7,.2);c.add(b);
   for(const [lx,lz] of [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]]){const l=box(.03,.45,.03,mt);l.position.set(lx,.225,lz);c.add(l)}}}
 // vidriera con puerta (x=−3.2) y letrero
 {const v=new THREE.Group();v.position.z=4.5;g.add(v);const frame=std({color:0x1b1e27,roughness:.45,metalness:.6});
  const glass=new THREE.MeshPhysicalMaterial({color:0xdde8f0,roughness:.04,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide});
  for(const x of [-5,-3.75,-2.65,0,2.5,5]){const p=box(.08,3.2,.1,frame);p.position.set(x,1.6,0);v.add(p)}
  const sill=box(10,.4,.14,frame);sill.position.y=.2;v.add(sill);const beam=box(10,.12,.14,frame);beam.position.y=2.6;v.add(beam);
  const over=box(10,.6,.14,std({color:0x2a2440,roughness:.8}));over.position.y=2.9;v.add(over);
  [[-5,-3.75],[-2.65,0],[0,2.5],[2.5,5]].forEach(([a,b])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(b-a-.08,2.2),glass);m.position.set((a+b)/2,1.5,0);m.renderOrder=3;v.add(m)});
  const lt=ctex(1024,256);txt(lt.x,'PIZZERÍA',512,128,'900 150px Inter','#A99CFF');
  const lg=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:lt.t,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));lg.material.color.setScalar(.9);lg.position.set(1.25,2.2,.02);v.add(lg);
  const door=new THREE.Group();door.position.set(-3.75+.04,0,0);v.add(door);refs.door=door;
  const dg=new THREE.Mesh(new THREE.PlaneGeometry(.95,2.35),glass);dg.position.set(.52,1.25,0);door.add(dg);
  for(const [x,y,w,h] of [[.52,.04,1.04,.08],[.52,2.46,1.04,.08],[.04,1.25,.08,2.5],[1.0,1.25,.08,2.5]]){const m=box(w,h,.06,frame);m.position.set(x,y,0);door.add(m)}
  refs.vidriera=v}
 // calle de noche
 {const s=new THREE.Group();g.add(s);refs.calle=s;
  const sw=new THREE.Mesh(new THREE.PlaneGeometry(40,3),std({color:0x55555c,roughness:.8}));sw.rotation.x=-Math.PI/2;sw.position.set(0,.01,6.0);sw.receiveShadow=true;s.add(sw);
  const as=new THREE.Mesh(new THREE.PlaneGeometry(40,9),std({color:0x16171d,roughness:.45,metalness:.2}));as.rotation.x=-Math.PI/2;as.position.set(0,0,12);as.receiveShadow=true;s.add(as);
  const cb=box(40,.14,.2,std({color:0x8a8a90,roughness:.8}));cb.position.set(0,.07,7.5);s.add(cb);
  for(let i=0;i<12;i++){const l=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.12),std({color:0xd8d0a0,roughness:.6}));l.rotation.x=-Math.PI/2;l.position.set(-18+i*3.2,.005,12);s.add(l)}
  const fa=ctex(1024,512);{const x=fa.x;x.fillStyle='#14121c';x.fillRect(0,0,1024,512);for(let i=0;i<12;i++)for(let j=0;j<4;j++){const on=R()>.45;x.fillStyle=on?`rgba(255,${190+R()*40|0},${110+R()*60|0},${.6+R()*.4})`:'#22202c';x.fillRect(20+i*84,40+j*118,56,72)}}
  const fac=new THREE.Mesh(new THREE.PlaneGeometry(40,12),new THREE.MeshBasicMaterial({map:fa.t,toneMapped:false}));fac.material.color.setScalar(.8);fac.position.set(0,6,16.5);fac.rotation.y=Math.PI;s.add(fac);fa.t.wrapS=THREE.RepeatWrapping;fa.t.repeat.set(3,1);
  for(const x of [-6,3.6]){const p=sh(new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,4.2,12),std({color:0x222,metalness:.6,roughness:.4})));p.position.set(x,2.1,7.2);s.add(p);
   const l=new THREE.Mesh(new THREE.SphereGeometry(.16,16,12),glow(0xffe0b0,1.4));l.position.set(x,4.25,7.2);s.add(l);const pl=new THREE.PointLight(0xffd9a8,12,10,1.6);pl.position.set(x,4.0,7.2);s.add(pl)}
  // autos que pasan (solo luces + carrocería oscura)
  const cars=[];for(let i=0;i<4;i++){const c=new THREE.Group();const dir=i%2?1:-1;const bd=rbox(3.6,.9,1.7,.2,std({color:[0x30343c,0x5a1a1a,0x1a2f4a,0x444][i],roughness:.35,metalness:.6}));bd.position.y=.7;c.add(bd);
   const cab=rbox(1.9,.6,1.55,.18,std({color:0x111318,roughness:.1,metalness:.5}));cab.position.set(-.2,1.38,0);c.add(cab);
   for(const z of [-.6,.6]){const h=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),glow(0xfff3d6,2.5));h.position.set(1.82,.75,z);c.add(h);const t=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),glow(0xff2a2a,2));t.position.set(-1.82,.8,z);c.add(t)}
   c.rotation.y=dir>0?0:Math.PI;c.position.z=dir>0?10.6:13.4;s.add(c);cars.push({c,dir,off:i*4.3,v:7+i})}refs.cars=cars;
  // bokeh lejano
  const dt=softDot();const cols=[0xffc489,0xA99CFF,0x5B5BF5,0xF6F2EA,0xffb070];for(let i=0;i<50;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dt,color:cols[i%5],transparent:true,opacity:.25+R()*.4,depthWrite:false,toneMapped:false}));const sc=.3+R()*.7;m.scale.set(sc,sc,1);m.position.set((R()*2-1)*18,.6+R()*5,15+R()*1.2);s.add(m)}}
 const moto=makeMoto();moto.group.position.set(-.6,0,6.1);g.add(moto.group);refs.moto=moto;
 // harina flotando (puntos)
 {const n=420;const pos=new Float32Array(n*3);const ph=[];for(let i=0;i<n;i++){pos[i*3]=(R()*2-1)*4.5;pos[i*3+1]=.3+R()*2.7;pos[i*3+2]=-4.5+R()*8.5;ph.push(R()*7)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pm=new THREE.PointsMaterial({map:softDot(),size:.025,transparent:true,opacity:.55,depthWrite:false,color:0xfff3e0});const pts=new THREE.Points(geo,pm);g.add(pts);refs.harina={pts,base:pos.slice(),ph}}
 function update(t){refs.fan.rotation.y=-t*5.2;
  const fk=.75+.18*Math.sin(t*13.1)+.1*Math.sin(t*29.7+1)+.07*Math.sin(t*51.3);refs.fireLight.intensity=10*fk;
  refs.fires.forEach((f,i)=>{f.scale.set(1+.15*Math.sin(t*9+i),1+.25*Math.sin(t*11.3+i*2),1);f.material.opacity=.75+.25*Math.sin(t*17+i)});
  refs.cars.forEach(o=>{const L=40;const u=((t*o.v+o.off*o.v)%L)-L/2;o.c.position.x=u*o.dir});
  const {pts,base,ph}=refs.harina;const a=pts.geometry.attributes.position.array;for(let i=0;i<ph.length;i++){a[i*3]=base[i*3]+Math.sin(t*.4+ph[i])*.15;a[i*3+1]=base[i*3+1]+Math.sin(t*.3+ph[i]*2)*.12;a[i*3+2]=base[i*3+2]+Math.cos(t*.35+ph[i])*.12}pts.geometry.attributes.position.needsUpdate=true}
 update(0);return {group:g,refs,update}}

// vapor: sprites que suben desde un punto. makeVapor({n}) → {group, update(t, intensidad 0..1)}
export function makeVapor({n=26,seed=3,w=.3,rise=.9,size=.25}={}){const g=new THREE.Group();const R=rng(seed);const dt=softDot();const ps=[];
 for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dt,color:0xf4efe8,transparent:true,opacity:0,depthWrite:false}));g.add(s);ps.push({s,x:(R()-.5)*w,z:(R()-.5)*w,ph:R(),sp:.6+R()*.6,sz:.6+R()*.8})}
 function update(t,k=1){ps.forEach(p=>{const u=(t*p.sp*.5+p.ph)%1;p.s.position.set(p.x+Math.sin(t*1.3+p.ph*9)*.05*u,u*rise,p.z);const sc=size*p.sz*(.5+u*1.6);p.s.scale.set(sc,sc,1);p.s.material.opacity=k*.22*Math.sin(Math.PI*u)})}
 return {group:g,update}}
