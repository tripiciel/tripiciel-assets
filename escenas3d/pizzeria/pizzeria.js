// escenas3d/pizzeria/pizzeria.js — pizzería de barrio para Three.js r160. Procedural; con loadAssets() usa además
// texturas PBR, HDRI, personas rigueadas y sprites de humo CC0 de escenas3d/assets (ver README.md y CREDITOS.md).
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
export function makeCaja({s=.42,h=.045}={}){const g=new THREE.Group();const kr=A.carton?cartonLiso():std({color:0xd2b080,roughness:.85});const tm=A.carton?cartonImpreso():std({map:boxTex(),roughness:.8});
 const bot=box(s,.004,s,kr);bot.position.y=.002;g.add(bot);
 [[0,h/2,s/2,s,h,.004],[0,h/2,-s/2,s,h,.004],[s/2,h/2,0,.004,h,s],[-s/2,h/2,0,.004,h,s]].forEach(([px,py,pz,w,hh,d])=>{const m=box(w,hh,d,kr);m.position.set(px,py,pz);g.add(m)});
 const lid=new THREE.Group();lid.position.set(0,h,-s/2);g.add(lid);
 const lt=box(s,.004,s,[kr,kr,tm,kr,kr,kr]);lt.position.set(0,0,s/2);lid.add(lt);
 const lf=box(s,.03,.004,kr);lf.position.set(0,-.015,s);lid.add(lf);
 function update(o){lid.rotation.x=-o*1.75}
 return {group:g,lid,update}}
export function makePilaCajas(n=7,seed=4){const g=new THREE.Group();const R=rng(seed);const kr=A.carton?cartonLiso():std({color:0xd2b080,roughness:.85});const tm=A.carton?cartonImpreso():std({map:boxTex(),roughness:.8});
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
 const V2=!!A.tiles;const wallT=(w,h)=>{if(V2)return tilesSucios([w/1.2,h/1.2]);const t=tile.t.clone();t.needsUpdate=true;t.repeat.set(w/1.0,h/1.0);return std({map:t,roughness:.25,metalness:0})};
 const paint=V2?std({map:overTex(A.tiles.c.image,x=>{x.fillStyle='rgba(122,74,60,.93)';x.fillRect(0,0,1024,1024);noise(x,1024,1024,40000,.25,v=>v>.5?'#5a3028':'#a8705a',12)},[3,1]),roughness:.9}):std({color:0x3a2a3a,roughness:.85});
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
  const brick=V2?pbrMat(A.ladrillo,[2,1],{roughness:1}):std({map:brT.t,roughness:.9});const base=box(2.0,.95,1.6,brick);base.position.y=.475;h.add(base);
  const clay=ctex(512,512);{const x=clay.x;x.fillStyle='#a86a42';x.fillRect(0,0,512,512);noise(x,512,512,30000,.3,v=>v>.5?'#6e3f25':'#c98a5c',8)}
  const dome=sh(new THREE.Mesh(new THREE.SphereGeometry(.95,40,20,0,Math.PI*2,0,Math.PI/2),std({map:clay.t,roughness:.95})));dome.position.y=.95;dome.scale.set(1,.85,.9);h.add(dome);
  const mouthG=new THREE.Shape();mouthG.moveTo(-.38,0);mouthG.lineTo(-.38,.25);mouthG.absarc(0,.25,.38,Math.PI,0,true);mouthG.lineTo(.38,0);mouthG.lineTo(-.38,0);
  const mouth=new THREE.Mesh(new THREE.ShapeGeometry(mouthG),new THREE.MeshBasicMaterial({color:0x120604}));mouth.position.set(0,.96,.8);h.add(mouth);
  const fireT=ctex(256,256);{const x=fireT.x;const gg=x.createRadialGradient(128,200,10,128,170,140);gg.addColorStop(0,'rgba(255,240,180,1)');gg.addColorStop(.3,'rgba(255,160,40,1)');gg.addColorStop(.7,'rgba(200,50,10,.8)');gg.addColorStop(1,'rgba(60,10,0,0)');x.fillStyle=gg;x.fillRect(0,0,256,256)}
  const fires=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.32,.42),new THREE.MeshBasicMaterial({map:fireT.t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.material.color.setScalar(1.6);m.position.set(-.22+i*.11,1.12,.72-i%2*.04);h.add(m);fires.push(m)}
  const fl=new THREE.PointLight(0xff8a2a,10,7,1.5);fl.position.set(0,1.25,1.25);h.add(fl);refs.fireLight=fl;refs.fires=fires;
  const arch=sh(new THREE.Mesh(new THREE.TorusGeometry(.42,.06,8,24,Math.PI),brick));arch.position.set(0,1.21,.8);h.add(arch);
  const ch=box(.22,1.3,.22,brick);ch.position.set(.3,2.4,-.2);h.add(ch);
  const logs=std({color:0x5a3a22,roughness:.9});for(let i=0;i<6;i++){const l=sh(new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,8),logs));l.rotation.z=Math.PI/2;l.position.set(1.25,.08+Math.floor(i/3)*.12,.3+(i%3)*.13);h.add(l)}}
 // mostrador de acero
 {const m=new THREE.Group();m.position.set(.4,0,-1.8);g.add(m);refs.mostrador=m;const st=std({color:0xc9ced6,metalness:.9,roughness:.32});
  const brT=ctex(512,256);{const x=brT.x;x.fillStyle='#b9bec6';x.fillRect(0,0,512,256);for(let i=0;i<400;i++){{const v=R()>.5?255:90;x.strokeStyle=`rgba(${v},${v},${v},.12)`};x.beginPath();const y=R()*256;x.moveTo(0,y);x.lineTo(512,y);x.stroke()}}
  const top=box(3.6,.05,.85,V2?pbrMat(A.metal,[3,.7],{color:0xd6dae0,metalness:.9,roughness:.55}):std({map:brT.t,metalness:.85,roughness:.38}));top.position.y=.975;m.add(top);
  const fr=box(3.5,.95,.75,V2?pbrMat(A.metal,[3,.8],{color:0xa8aeb6,metalness:.9,roughness:.6}):std({color:0x9aa0a8,metalness:.85,roughness:.38}));fr.position.y=.475;m.add(fr);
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
  const sw=new THREE.Mesh(new THREE.PlaneGeometry(40,3),V2?pbrMat(A.asfalto,[16,1.2],{color:0x7a7a80,roughness:.35,metalness:.1}):std({color:0x55555c,roughness:.8}));sw.rotation.x=-Math.PI/2;sw.position.set(0,.01,6.0);sw.receiveShadow=true;s.add(sw);
  const as=new THREE.Mesh(new THREE.PlaneGeometry(40,9),V2?pbrMat(A.asfalto,[14,3],{color:0x3a3c44,roughness:.12,metalness:.25,normalScale:new THREE.Vector2(.6,.6)}):std({color:0x16171d,roughness:.45,metalness:.2}));as.rotation.x=-Math.PI/2;as.position.set(0,0,12);as.receiveShadow=true;s.add(as);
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
 const moto=V2?makeMotoV2():makeMoto();moto.group.position.set(-.6,0,V2?8.35:6.1);g.add(moto.group);refs.moto=moto;
 if(V2)addPropsV2(g,refs);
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

// =====================================================================================================
// v2 (simulacro 02): assets CC0 (escenas3d/assets), pizza con cuerpo, queso verlet, humo con sprites,
// personas rigueadas, celular con bisel, tarjetas y carteles 3D con sombra. Todo lo de arriba sigue igual.
// Uso: await PZ.loadAssets(renderer) ANTES de makeLocal() para que el local use las texturas PBR y el HDRI.
// =====================================================================================================
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
export const ASSET=new URL('../assets/',import.meta.url).href;
export const A={};
const texL=new THREE.TextureLoader();
function ltex(p,srgb){return new Promise((res,rej)=>texL.load(ASSET+p,t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;res(t)},undefined,rej))}
const limg=p=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=ASSET+p});
export async function loadAssets(renderer){
 const pbr=async id=>{const [c,n,r]=await Promise.all([ltex(`ambientcg-${id}/${id}_1K-JPG_Color.jpg`,1),ltex(`ambientcg-${id}/${id}_1K-JPG_NormalGL.jpg`),ltex(`ambientcg-${id}/${id}_1K-JPG_Roughness.jpg`)]);return {c,n,r}};
 const [tiles,metal,carton,ladrillo,asfalto]=await Promise.all(['Tiles107','Metal011','Cardboard002','Bricks105','Asphalt031'].map(pbr));Object.assign(A,{tiles,metal,carton,ladrillo,asfalto});
 const hdr=await new RGBELoader().loadAsync(ASSET+'polyhaven-warm_restaurant_night/warm_restaurant_night_1k.hdr');hdr.mapping=THREE.EquirectangularReflectionMapping;
 const pm=new THREE.PMREMGenerator(renderer);A.env=pm.fromEquirectangular(hdr).texture;hdr.dispose();pm.dispose();
 A.puffs=await Promise.all([...Array(16)].map((_,i)=>ltex(`kenney-smoke-particles/whitePuff${String(i).padStart(2,'0')}.png`,1)));
 const gl=new GLTFLoader();const K='kenney-animated-characters-protagonists/';
 A.charGLTF=await gl.loadAsync(ASSET+K+'Models/GLB%20format/character-medium.glb');A.anims={};
 for(const n of ['idle','walk','punch','crouch']){const g=await gl.loadAsync(ASSET+K+`Animations/GLB%20format/${n}.glb`);A.anims[n]=g.animations.find(a=>!a.name.startsWith('0.'))||g.animations[0]}
 A.skinBase=await limg(K+'Skins/skater-masculine.png');return A}
function pbrMat(set,rep,o={}){const cl=t=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(rep[0],rep[1]);return c};return std({map:cl(set.c),normalMap:cl(set.n),roughnessMap:cl(set.r),...o})}
export {pbrMat};
// textura de color a partir de una imagen PBR + algo pintado encima (juntas sucias, impresión de la caja)
function overTex(img,draw,rep=[1,1]){const T=ctex(1024,1024);T.x.drawImage(img,0,0,1024,1024);draw(T.x);T.t.wrapS=T.t.wrapT=THREE.RepeatWrapping;T.t.repeat.set(rep[0],rep[1]);return T.t}
export function tilesSucios(rep){return std({map:overTex(A.tiles.c.image,x=>{const R=rng(31);x.strokeStyle='rgba(92,78,58,.55)';x.lineWidth=5;
  for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,1024);x.stroke();x.beginPath();x.moveTo(0,i*128);x.lineTo(1024,i*128);x.stroke()}
  for(let i=0;i<60;i++){const g=x.createRadialGradient(0,0,0,0,0,40+R()*90);g.addColorStop(0,`rgba(120,100,70,${.05+R()*.08})`);g.addColorStop(1,'rgba(120,100,70,0)');x.save();x.translate(R()*1024,R()*1024);x.fillStyle=g;x.fillRect(-130,-130,260,260);x.restore()}},rep),
  normalMap:(()=>{const t=A.tiles.n.clone();t.needsUpdate=true;t.repeat.set(rep[0],rep[1]);return t})(),roughnessMap:(()=>{const t=A.tiles.r.clone();t.needsUpdate=true;t.repeat.set(rep[0],rep[1]);return t})(),roughness:.9})}
export function cartonImpreso(){return std({map:overTex(A.carton.c.image,x=>{x.strokeStyle='#a82424';x.lineWidth=16;x.strokeRect(90,90,844,844);
  txt(x,'PIZZA',512,470,'900 190px Inter','#a82424');txt(x,'CALIENTE',512,640,'800 88px Inter','#a82424');x.globalAlpha=.25;x.fillStyle='#5a3a18';for(let i=0;i<5;i++){x.beginPath();x.ellipse(200+i*150,850-i*40,60,22,.3,0,7);x.fill()}x.globalAlpha=1}),
  normalMap:A.carton.n,roughness:.92})}
export function cartonLiso(){return std({map:A.carton.c,normalMap:A.carton.n,roughness:.92})}

// ---------- pizza con cuerpo ----------
function cheeseTex2(seed,rr){const T=ctex(1024,1024),x=T.x;const R=rng(seed);
 x.fillStyle='#b8321c';x.fillRect(0,0,1024,1024);// salsa en el borde (visible entre queso y cornisa)
 const g=x.createRadialGradient(512,512,30,512,512,512*.86);g.addColorStop(0,'#fde7a2');g.addColorStop(.7,'#f7d273');g.addColorStop(.96,'#eab454');g.addColorStop(1,'rgba(214,120,60,.9)');
 x.fillStyle=g;x.beginPath();for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,rad=512*(.83+.035*Math.sin(a*7+R()*2)+.02*R());i?x.lineTo(512+Math.cos(a)*rad,512+Math.sin(a)*rad):x.moveTo(512+Math.cos(a)*rad,512+Math.sin(a)*rad)}x.fill();
 for(let i=0;i<70;i++){const a=R()*6.28,d=R()*380;x.fillStyle=`rgba(${190+R()*40|0},${110+R()*40|0},${30+R()*20|0},${.35+R()*.4})`;x.beginPath();x.ellipse(512+Math.cos(a)*d,512+Math.sin(a)*d,8+R()*30,6+R()*20,R()*3,0,7);x.fill()}// manchas doradas
 for(let i=0;i<40;i++){const a=R()*6.28,d=R()*380;x.fillStyle=`rgba(150,70,20,${.25+R()*.3})`;x.beginPath();x.ellipse(512+Math.cos(a)*d,512+Math.sin(a)*d,3+R()*9,3+R()*7,R()*3,0,7);x.fill()}
 for(let i=0;i<120;i++){const a=R()*6.28,d=R()*400;x.fillStyle=`rgba(255,252,225,${.3+R()*.4})`;x.beginPath();x.ellipse(512+Math.cos(a)*d,512+Math.sin(a)*d,6+R()*20,5+R()*14,R()*3,0,7);x.fill()}// brillo
 for(let i=0;i<900;i++){const a=R()*6.28,d=R()*420;x.fillStyle=R()>.5?'#3d5a1e':'#5e7a2a';x.fillRect(512+Math.cos(a)*d,512+Math.sin(a)*d,2+R()*5,2+R()*4)}// orégano
 T.t.repeat.set(1/(2*rr),1/(2*rr));T.t.offset.set(.5,.5);return T.t}
function layerTex(){const T=ctex(64,256),x=T.x;// canto: masa abajo, salsa, queso arriba
 const L=[[0,.55,'#e7bf86'],[.55,.7,'#b0301b'],[.7,1,'#f5d579']];L.forEach(([a,b,c])=>{x.fillStyle=c;x.fillRect(0,256*(1-b),64,256*(b-a))});noise(x,64,256,900,.5,v=>v>.5?'#c99a5c':'#fff3d0',5);return T}
function doughTex(){const T=ctex(256,256),x=T.x;x.fillStyle='#d9a467';x.fillRect(0,0,256,256);noise(x,256,256,6000,.6,v=>v>.6?'#8a5426':v>.3?'#f0c98e':'#b97a3c',9);return T.t}
// makePizzaV2({r}) → {group, slice, body, update(t), setLift(fn(t)→0..1, t0)}; masa 1,2 cm + borde inflado de ~3 cm con burbujas quemadas.
export function makePizzaV2({r=.19,sliceAng=Math.PI/3,seed=2,strands=8}={}){const g=new THREE.Group();const D=.012,BV=.002;
 const topM=new THREE.MeshPhysicalMaterial({map:cheeseTex2(seed,r),roughness:.32,clearcoat:.5,clearcoatRoughness:.35,sheen:.4,sheenColor:new THREE.Color(0xfff2c0)});
 const lt=layerTex();lt.t.repeat.set(1,1/(D+2*BV));lt.t.offset.set(0,-(1-D-BV)/(D+2*BV));lt.t.wrapS=lt.t.wrapT=THREE.RepeatWrapping;const sideM=std({map:lt.t,roughness:.7});
 const botM=std({map:doughTex(),roughness:.9});
 const mid=-Math.PI/2;// la porción apunta a +z (hacia la cámara de frente)
 const aS0=mid-sliceAng/2,aS1=mid+sliceAng/2;
 function piece(a0,a1){const p=new THREE.Group();const s=new THREE.Shape();s.moveTo(0,0);s.absarc(0,0,r,a0,a1,false);s.lineTo(0,0);
  const geo=new THREE.ExtrudeGeometry(s,{depth:D,bevelEnabled:true,bevelThickness:BV,bevelSize:.0015,bevelSegments:2,curveSegments:Math.max(8,Math.round((a1-a0)*24))});geo.rotateX(-Math.PI/2);
  const m=sh(new THREE.Mesh(geo,[topM,sideM]));m.position.y=BV;p.add(m);
  const bg=new THREE.ShapeGeometry(s,24);bg.rotateX(Math.PI/2);const b=new THREE.Mesh(bg,botM);b.position.y=-.0005;p.add(b);// base de masa
  // cornisa inflada: toro desplazado con color tostado por vértice
  const arc=a1-a0;const tg=new THREE.TorusGeometry(r-.004,.0155,12,Math.max(12,Math.round(arc*40)),arc);tg.rotateZ(a0);tg.rotateX(-Math.PI/2);
  const P=tg.attributes.position,N=tg.attributes.normal,col=[];const Rr=rng(seed+Math.round(a0*100));const c=new THREE.Color();
  for(let i=0;i<P.count;i++){const vx=P.getX(i),vy=P.getY(i),vz=P.getZ(i);const ang=Math.atan2(-vz,vx);const bump=1+.18*Math.sin(ang*23+seed)+.12*Math.sin(ang*41+1.3)+.06*Math.sin(ang*97);
   const cx=Math.cos(ang)*(r-.004),cz=-Math.sin(ang)*(r-.004);const dx=vx-cx,dz=vz-cz;P.setXYZ(i,cx+dx*(1+.1*(bump-1)),vy*1.15*bump,cz+dz*(1+.1*(bump-1)));
   const up=N.getY(i);const burn=Math.max(0,Math.sin(ang*31+seed*3)*Math.sin(ang*13))*.6;c.setRGB(.86-.35*Math.max(0,up)-.25*burn,.6-.3*Math.max(0,up)-.22*burn,.32-.18*Math.max(0,up)-.12*burn);col.push(c.r,c.g,c.b)}
  tg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));tg.computeVertexNormals();
  const cr=sh(new THREE.Mesh(tg,std({vertexColors:true,roughness:.78})));cr.position.y=D*.75;p.add(cr);
  // burbujas quemadas sobre la cornisa
  const nb=Math.round(arc*9);const bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),std({color:0x5a2c10,roughness:.7}),nb);const mm=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
  for(let i=0;i<nb;i++){const a=a0+(i+.5+Rr()*.6-.3)/nb*arc;const rr2=r-.004+(Rr()-.5)*.01;const s2=.004+Rr()*.004;sc.set(s2,s2*.7,s2);mm.compose(new THREE.Vector3(Math.cos(a)*rr2,D*.75+.016+Rr()*.003,-Math.sin(a)*rr2),q,sc);bub.setMatrixAt(i,mm)}bub.castShadow=true;p.add(bub);
  // aceitunas
  const no=Math.round(arc*2.2);const ol=new THREE.InstancedMesh(new THREE.TorusGeometry(.009,.0045,8,16),std({color:0x16120e,roughness:.25,metalness:.1}),Math.max(1,no));
  for(let i=0;i<Math.max(1,no);i++){const a=a0+(Rr()*.8+.1)*arc;const rr2=r*(.25+Rr()*.5);mm.compose(new THREE.Vector3(Math.cos(a)*rr2,D+BV+.002,-Math.sin(a)*rr2),q.setFromEuler(new THREE.Euler(Math.PI/2,0,0)),sc.set(1,1,.7));ol.setMatrixAt(i,mm)}ol.castShadow=true;p.add(ol);
  return p}
 const body=piece(aS1,aS0+Math.PI*2);g.add(body);const slice=piece(aS0,aS1);g.add(slice);
 // ---- hilos de queso: cadena verlet de 20 puntos, malla tubular que se afina, se corta y gotea ----
 const NP=20,SIDES=7;const R=rng(seed+11);const chM=new THREE.MeshPhysicalMaterial({color:0xf6d98c,roughness:.22,clearcoat:.8,clearcoatRoughness:.2,transparent:true,opacity:.93,sheen:.5,sheenColor:new THREE.Color(0xfff6d0)});
 const S=[];for(let i=0;i<strands;i++){const side=i%2?1:-1;const fr=.18+.7*((i*0.6180339)%1);const geo=new THREE.BufferGeometry();const pos=new Float32Array(NP*SIDES*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const idx=[];for(let k=0;k<NP-1;k++)for(let s=0;s<SIDES;s++){const a=k*SIDES+s,b=k*SIDES+(s+1)%SIDES,c2=(k+1)*SIDES+s,d=(k+1)*SIDES+(s+1)%SIDES;idx.push(a,c2,b,b,c2,d)}geo.setIndex(idx);
  const m=new THREE.Mesh(geo,chM);m.castShadow=true;m.frustumCulled=false;g.add(m);const drop=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),chM);drop.castShadow=true;g.add(drop);
  S.push({side,fr,m,geo,drop,th:.0036+R()*.0024,brk:.07+R()*.09,ph:R()})}
 let liftFn=()=>0,t0=0;const V=THREE.Vector3;
 function sliceDir(){return new V(Math.cos(mid),0,-Math.sin(mid))}
 function poseSlice(l){const d=sliceDir();slice.position.set(d.x*l*.13,l*.15,d.z*l*.13);slice.quaternion.setFromAxisAngle(new V(-d.z,0,d.x),-l*.1);slice.updateMatrix()}
 function anchors(s){const a=s.side>0?aS1:aS0;const off=s.side*.012;const rr2=r*s.fr;const A0=new V(Math.cos(a+off/ (rr2+.01))*rr2,D+BV,-Math.sin(a+off/(rr2+.01))*rr2);
  const B0=new V(Math.cos(a-off/(rr2+.01))*rr2,D+BV,-Math.sin(a-off/(rr2+.01))*rr2).applyMatrix4(slice.matrix);return [A0,B0]}
 const tmpP=[];function sim(t){const dt=1/240;const st=Math.max(0,Math.ceil((t-t0)/dt));
  S.forEach(s=>{s.p=[];s.o=[];s.rest=0;s.broken=-1;s.dropP=null;s.dropV=null});poseSlice(liftFn(t0));
  S.forEach(s=>{const [a,b]=anchors(s);for(let k=0;k<NP;k++){const p=a.clone().lerp(b,k/(NP-1));s.p.push(p);s.o.push(p.clone())}s.rest=a.distanceTo(b)/(NP-1)+1e-4});
  for(let n=1;n<=st;n++){const tt=Math.min(t,t0+n*dt);poseSlice(liftFn(tt));
   S.forEach(s=>{const [a,b]=anchors(s);const P=s.p,O=s.o;
    for(let k=0;k<NP;k++){const p=P[k];const v=p.clone().sub(O[k]).multiplyScalar(.985);O[k].copy(p);p.add(v);p.y-=9.8*dt*dt*.35}// gravedad (queso viscoso: aceleración reducida)
    if(s.broken<0){P[0].copy(a);P[NP-1].copy(b)}else{P[0].copy(a);P[NP-1].copy(b)}
    let tot=0;for(let k=0;k<NP-1;k++)tot+=P[k].distanceTo(P[k+1]);
    if(s.broken>=0)s.rest*=.985;else if(s.rest<tot/(NP-1))s.rest+=.35*(tot/(NP-1)-s.rest);// fluencia plástica; cortado, cada mitad se retrae hacia su borde (no queda tirado sobre el plato)
    if(s.broken<0&&s.rest*(NP-1)>s.brk){s.broken=NP>>1;s.dropP=P[s.broken].clone();s.dropV=new V(0,-.05,0)}
    for(let it=0;it<3;it++)for(let k=0;k<NP-1;k++){if(k===s.broken||k===s.broken-1&&false)continue;const p=P[k],q=P[k+1];const d=q.clone().sub(p);const L=d.length()||1e-6;const diff=(L-s.rest)/L*.5;
     if(k>0)p.addScaledVector(d,diff);if(k+1<NP-1)q.addScaledVector(d,-diff)}
    for(let k=1;k<NP-1;k++)if(P[k].y<.001){P[k].y=.001}// no atraviesa la pizza
    if(s.dropP){s.dropV.y-=9.8*dt;s.dropP.addScaledVector(s.dropV,dt)}})}}
 const ring=[];for(let s=0;s<SIDES;s++)ring.push([Math.cos(s/SIDES*Math.PI*2),Math.sin(s/SIDES*Math.PI*2)]);
 function mesh(){S.forEach(s=>{const P=s.p;const len=s.rest*(NP-1);const vis=len>.004;s.m.visible=vis;s.drop.visible=false;if(!vis)return;
  const th0=Math.max(.0007,s.th*Math.sqrt(.02/Math.max(.02,len)));const pos=s.geo.attributes.position.array;const t1=new V(),n1=new V(),b1=new V();
  for(let k=0;k<NP;k++){const a=P[Math.max(0,k-1)],b=P[Math.min(NP-1,k+1)];t1.subVectors(b,a).normalize();n1.set(0,1,0);if(Math.abs(t1.y)>.9)n1.set(1,0,0);b1.crossVectors(t1,n1).normalize();n1.crossVectors(b1,t1).normalize();
   const u=k/(NP-1);let rad=th0*(1.6-1.2*Math.sin(Math.PI*u));// más grueso en los extremos, fino al medio
   if(s.broken>=0){const dk=Math.abs(k-s.broken+.5);rad*=Math.min(1,dk/3);if(k===s.broken||k===s.broken-1)rad=th0*.15}
   for(let j=0;j<SIDES;j++){const [c,sn]=ring[j];const o=(k*SIDES+j)*3;pos[o]=P[k].x+(n1.x*c+b1.x*sn)*rad;pos[o+1]=P[k].y+(n1.y*c+b1.y*sn)*rad;pos[o+2]=P[k].z+(n1.z*c+b1.z*sn)*rad}}
  s.geo.attributes.position.needsUpdate=true;s.geo.computeVertexNormals();
  if(s.dropP&&s.dropP.y>-.01){s.drop.visible=true;s.drop.position.copy(s.dropP);const ds=th0*1.8;s.drop.scale.set(ds,ds*1.5,ds)}})}
 function update(t){poseSlice(liftFn(t));if(liftFn(t)<=.001){S.forEach(s=>{s.m.visible=s.drop.visible=false});return}sim(t);poseSlice(liftFn(t));mesh()}
 function setLift(fn,start){liftFn=fn;t0=start}
 S.forEach(s=>{s.m.visible=s.drop.visible=false});
 return {group:g,body,slice,update,setLift,r}}

// ---------- humo / vapor con sprites CC0 (Kenney Smoke Particles) ----------
// makeHumo({n, life, rate, vel, spread, size, grow, color, opacity}) → {group, update(t, origin?, k)} determinista por tiempo.
export function makeHumo({n=40,life=1.6,start=0,rate=20,vel=[0,.5,0],spread=.05,size=.12,grow=3,color=0xf4efe8,opacity=.35,seed=5,drag=1.2,lift=0}={}){const g=new THREE.Group();const R=rng(seed);const ps=[];
 for(let i=0;i<n;i++){const m=new THREE.SpriteMaterial({map:A.puffs[i%16],color,transparent:true,opacity:0,depthWrite:false});const s=new THREE.Sprite(m);g.add(s);
  ps.push({s,m,j:[(R()-.5),(R()-.5),(R()-.5)],w:(R()-.5)*2,r0:R()*6.3,sz:.7+R()*.6,ph:R()})}
 function update(t,k=1,origin=null,vs=null){ps.forEach((p,i)=>{// partícula i nace en start + i/rate + ciclo
   const per=n/rate;let age=((t-start-i/rate)%per+per)%per;if(t-start-i/rate<0){p.s.visible=false;return}
   if(age>life){p.s.visible=false;return}p.s.visible=true;const u=age/life;const e=(1-Math.exp(-drag*age))/drag;
   const v=vs||vel;p.s.position.set((origin?origin.x:0)+v[0]*e+p.j[0]*spread*(1+age*3),(origin?origin.y:0)+v[1]*e+p.j[1]*spread+lift*age*age,(origin?origin.z:0)+v[2]*e+p.j[2]*spread*(1+age*3));
   const sc=size*p.sz*(1+grow*u);p.s.scale.set(sc,sc,1);p.m.rotation=p.r0+p.w*age;p.m.opacity=k*opacity*Math.min(1,u*6)*(1-u)*(1-u)})}
 return {group:g,update}}

// ---------- personas rigueadas (Kenney Animated Characters, CC0) con ropa pintada ----------
function paintSkin(tipo){const T=ctex(1024,1024),x=T.x;x.drawImage(A.skinBase,0,0);const R=rng(tipo.length*7);
 const skinC='#f19a72';
 if(tipo==='pizzero'){x.fillStyle='#f3f1ec';x.fillRect(0,490,611,534);// chaqueta blanca
  x.fillStyle='#fbfaf7';x.fillRect(170,560,300,464);// delantal
  for(let i=0;i<260;i++){x.fillStyle=`rgba(236,228,212,${.4+R()*.5})`;x.beginPath();x.ellipse(170+R()*300,600+R()*420,4+R()*16,3+R()*10,R()*3,0,7);x.fill()}// harina
  x.strokeStyle='rgba(150,150,150,.5)';x.lineWidth=4;for(const y of [600,700,800]){x.beginPath();x.moveTo(180,y);x.quadraticCurveTo(320,y+20,460,y);x.stroke()}// pliegues
  x.fillStyle='#2b2b30';x.fillRect(611,764,413,260);for(let i=0;i<14;i++)for(let j=0;j<4;j++)if((i+j)%2){x.fillStyle='#e6e6e6';x.fillRect(611+i*30,764+j*65,15,32)}// pantalón a cuadros
  x.fillStyle='#1b1b1e';x.fillRect(639,134,185,390);// zapatos negros
 }else if(tipo==='cliente'||tipo==='peaton'){const jc=tipo==='cliente'?'#3d4b32':'#5a2f3a';x.fillStyle=jc;x.fillRect(0,490,611,534);// campera
  x.strokeStyle='#c9c9c9';x.lineWidth=6;x.beginPath();x.moveTo(321,500);x.lineTo(321,1024);x.stroke();// cierre
  x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=5;for(const y of [640,760,880,980]){x.beginPath();x.moveTo(30,y);x.quadraticCurveTo(150,y+18,280,y);x.stroke();x.beginPath();x.moveTo(360,y);x.quadraticCurveTo(470,y+18,590,y);x.stroke()}// pliegues
  x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,490,611,30);
  x.fillStyle='#e9e9ea';x.fillRect(639,134,185,390);x.fillStyle='#2d2f36';x.fillRect(690,200,80,40);// zapatillas blancas
  x.fillStyle='#24486d';x.fillRect(611,764,413,260);noise(x,1024,1024,0,0,()=>'',1);for(let i=0;i<3000;i++){x.fillStyle=R()>.5?'rgba(255,255,255,.08)':'rgba(0,0,0,.1)';x.fillRect(611+R()*413,764+R()*260,2,2)}// jean
  x.strokeStyle='rgba(200,170,90,.7)';x.lineWidth=3;x.beginPath();x.moveTo(700,764);x.lineTo(700,1024);x.moveTo(900,764);x.lineTo(900,1024);x.stroke()
 }else{x.fillStyle='#1f2336';x.fillRect(0,490,611,534);x.fillStyle='#E5243B';x.fillRect(0,640,611,26);x.fillStyle='#2b2b30';x.fillRect(611,764,413,260);x.fillStyle='#111';x.fillRect(639,134,185,390)}
 x.fillStyle=skinC;x.fillRect(824,134,200,390);x.fillRect(639,524,385,240);// manos y piel sin protecciones
 T.t.flipY=false;return T.t}
export function makeHumano({tipo='cliente',alto=1.74}={}){const root=SkeletonUtils.clone(A.charGLTF.scene);const map=paintSkin(tipo);const mat=std({map,roughness:.8});
 root.traverse(o=>{if(o.isMesh){o.material=mat;o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
 const bones={};root.traverse(o=>{if(o.isBone)bones[o.name]=o});const g=new THREE.Group();g.add(root);
 root.updateMatrixWorld(true);const hy=bones.Head.getWorldPosition(new THREE.Vector3()).y,fy=Math.min(bones.LeftToes.getWorldPosition(new THREE.Vector3()).y,bones.LeftFoot.getWorldPosition(new THREE.Vector3()).y);const k=alto*.86/(hy-fy+1e-6);root.scale.multiplyScalar(k);root.updateMatrixWorld(true);root.position.y=-Math.min(bones.LeftToes.getWorldPosition(new THREE.Vector3()).y,bones.LeftFoot.getWorldPosition(new THREE.Vector3()).y-.06)+.0;
 const mixer=new THREE.AnimationMixer(root);const acts={};for(const n in A.anims){const a=mixer.clipAction(A.anims[n]);a.play();a.setEffectiveWeight(0);acts[n]=a}
 const rest={};for(const n in bones)rest[n]=bones[n].quaternion.clone();
 // accesorios
 const head=bones.Head;const hs=1/(root.scale.x);const acc=(m,p)=>{m.position.set(p[0]*hs,p[1]*hs,p[2]*hs);m.scale.multiplyScalar(hs);head.add(m);return m};
 if(tipo==='pizzero'){const w=std({color:0xffffff,roughness:.85});const hat=new THREE.Group();const c=sh(new THREE.Mesh(new THREE.CylinderGeometry(.115,.11,.13,24,1,true),w));hat.add(c);
  const pf=sh(new THREE.Mesh(new THREE.SphereGeometry(.14,24,12),w));pf.position.y=.1;pf.scale.set(1,.55,1);hat.add(pf);acc(hat,[0,.3,-.01])}
 if(tipo==='repartidor'){const hel=sh(new THREE.Mesh(new THREE.SphereGeometry(.19,28,18),new THREE.MeshPhysicalMaterial({color:0xE5243B,roughness:.25,clearcoat:1})));hel.scale.set(1,1,1.1);acc(hel,[0,.17,0]);
  const vis=new THREE.Mesh(new THREE.SphereGeometry(.195,24,10,-1,2,1.2,.7),new THREE.MeshPhysicalMaterial({color:0x111111,roughness:.05,metalness:.6}));acc(vis,[0,.17,0]);vis.rotation.y=0}
 let base='idle',bt=0;
 function play(name,time,w2=null){for(const n in acts)acts[n].setEffectiveWeight(0);acts[name].setEffectiveWeight(1);acts[name].time=time%A.anims[name].duration;if(w2){acts[w2[0]].setEffectiveWeight(w2[2]);acts[w2[0]].time=w2[1]%A.anims[w2[0]].duration;acts[name].setEffectiveWeight(1-w2[2])}mixer.update(0);root.updateMatrixWorld(true)}
 // apuntar un hueso para que su hijo quede en dirección d (mundo); IK de 2 huesos para el brazo
 const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),va=new V3(),vb=new V3();
 function aim(bone,child,dirW,blend=1){bone.updateMatrixWorld(true);const bp=bone.getWorldPosition(new V3()),cp=child.getWorldPosition(new V3());const cur=cp.sub(bp).normalize();
  const dq=new THREE.Quaternion().setFromUnitVectors(cur,dirW.clone().normalize());if(blend<1)dq.slerp(new THREE.Quaternion(),1-blend);
  const wq=bone.getWorldQuaternion(new THREE.Quaternion());const nw=dq.multiply(wq);const pq=bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert();bone.quaternion.copy(pq.multiply(nw));bone.updateMatrixWorld(true)}
 function reach(side,target,pole=new V3(0,-1,0),blend=1){const S=side==='R'?'Right':'Left';const up=bones[S+'Arm'],fo=bones[S+'ForeArm'],ha=bones[S+'Hand'];root.updateMatrixWorld(true);
  const s=up.getWorldPosition(new V3()),e=fo.getWorldPosition(new V3()),h=ha.getWorldPosition(new V3());const l1=s.distanceTo(e),l2=e.distanceTo(h);
  const d=target.clone().sub(s);let L=Math.min(d.length(),(l1+l2)*.999);d.normalize();const a=Math.acos(Math.min(1,Math.max(-1,(l1*l1+L*L-l2*l2)/(2*l1*L))));
  const pn=pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();const elbow=s.clone().add(d.clone().multiplyScalar(Math.cos(a)*l1)).add(pn.multiplyScalar(Math.sin(a)*l1));
  aim(up,fo,elbow.clone().sub(s),blend);aim(fo,ha,target.clone().sub(fo.getWorldPosition(new V3())),blend)}
 function fingers(side,curl){const S=side==='R'?'Right':'Left';for(const f of ['Index1','Index2','Index3','Thumb1','Thumb2']){const b=bones[S+'Hand'+f];if(!b)continue;b.quaternion.copy(rest[S+'Hand'+f]);
  const ax=f.startsWith('Thumb')?new V3(0,0,side==='R'?-1:1):new V3(1,0,0);b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(ax,curl*(f.startsWith('Thumb')?.6:1.1)))}root.updateMatrixWorld(true)}
 function hand(side){return bones[(side==='R'?'Right':'Left')+'Hand'].getWorldPosition(new V3())}
 function headPos(){return bones.Head.getWorldPosition(new V3())}
 return {group:g,root,bones,play,reach,aim,fingers,hand,headPos,mixer}}
const V3=THREE.Vector3;

// ---------- celular con bisel, cámaras y vidrio que refleja ----------
export function makeCelularV2(tex,{W=.074,H=.158,T=.0085}={}){const g=new THREE.Group();
 const frame=sh(new THREE.Mesh(new RoundedBoxGeometry(W,H,T,4,.009),new THREE.MeshPhysicalMaterial({color:0x2b2d33,metalness:.85,roughness:.28,clearcoat:.6})));g.add(frame);
 const bez=new THREE.Mesh(new RoundedBoxGeometry(W-.002,H-.002,.0008,3,.008),std({color:0x050506,roughness:.2}));bez.position.z=T/2;g.add(bez);
 const sW=W-.007,sH=H-.008;const scr=new THREE.Mesh(new THREE.PlaneGeometry(sW,sH),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));scr.position.z=T/2+.0006;g.add(scr);
 const isl=new THREE.Mesh(new RoundedBoxGeometry(.018,.005,.0004,2,.0024),new THREE.MeshBasicMaterial({color:0x000000}));isl.position.set(0,sH/2-.006,T/2+.0009);g.add(isl);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(W-.003,H-.003),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.04,metalness:0,transparent:true,opacity:.035,envMapIntensity:1.5,depthWrite:false}));gl.position.z=T/2+.0012;g.add(gl);
 const bump=sh(new THREE.Mesh(new RoundedBoxGeometry(.032,.032,.002,3,.007),new THREE.MeshPhysicalMaterial({color:0x34363c,metalness:.7,roughness:.3})));bump.position.set(-W/2+.022,H/2-.022,-T/2-.001);g.add(bump);
 for(const [x,y] of [[-.007,.007],[-.007,-.007],[.008,0]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.0052,.0055,.003,24),new THREE.MeshPhysicalMaterial({color:0x0a0a12,metalness:.3,roughness:.05,clearcoat:1}));l.rotation.x=Math.PI/2;l.position.set(-W/2+.022+x,H/2-.022+y,-T/2-.0025);g.add(l)}
 g.userData={W,H,T,sW,sH};return {group:g,screen:scr}}

// ---------- tarjetas y carteles 3D (bloque con espesor, cara impresa que recibe la luz, sombra) ----------
export function makeSombraSuave(w=1,h=1,a=.55){const T=ctex(128,128);const x=T.x;const gg=x.createRadialGradient(64,64,4,64,64,64);gg.addColorStop(0,`rgba(0,0,0,${a})`);gg.addColorStop(.55,`rgba(0,0,0,${a*.6})`);gg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gg;x.fillRect(0,0,128,128);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:T.t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=2;return m}
function cardFace(w,h,kind,label){const T=ctex(1024,Math.round(1024*h/w)),x=T.x,H=T.cv.height;const bg=kind==='bad'?'#E5243B':kind==='good'?'#C6F432':'#A99CFF';const fg=kind==='bad'?'#F6F2EA':'#070A1C';
 x.fillStyle=bg;x.fillRect(0,0,1024,H);const ic=kind==='bad'?'✗':kind==='good'?'✓':'';let fs=Math.min(H*.5,150);x.font=`900 ${fs}px Inter`;const tw=x.measureText((ic?ic+'  ':'')+label).width;if(tw>940){fs*=940/tw}
 txt(x,(ic?ic+'  ':'')+label,512,H/2+fs*.04,`900 ${fs}px Inter`,fg);return T.t}
// makeTarjeta3D({w,h,bad,good}) → {group, card, flip(0..1)}: frente roja ✗ y dorso lima ✓ (si hay good).
export function makeTarjeta3D({w=.5,h=.13,d=.012,bad=null,good=null,neutral=null}={}){const g=new THREE.Group();const card=new THREE.Group();g.add(card);
 const edge=std({color:0xe9e4da,roughness:.6});const body=rbox(w,h,d,Math.min(.02,h*.2),edge);card.add(body);
 const mk=(t)=>{const m=std({map:t,roughness:.45,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.22});return new THREE.Mesh(new RoundedBoxGeometry(w-.006,h-.006,.001,2,Math.min(.018,h*.18)),m)};
 const fT=neutral?cardFace(w,h,'neutral',neutral):cardFace(w,h,bad?'bad':'good',bad||good);const f=mk(fT);f.position.z=d/2+.0005;f.castShadow=true;card.add(f);
 if(good&&bad){const b=mk(cardFace(w,h,'good',good));b.position.z=-d/2-.0005;b.rotation.y=Math.PI;card.add(b)}
 function flip(u){card.rotation.y=Math.PI*u}
 return {group:g,card,flip}}

// ---------- moto de delivery v2 (procedural con detalle: no hay una moto glTF CC0 en Poly Haven, Kenney ni Quaternius sin cuenta) ----------
export function makeMotoV2(){const g=new THREE.Group();const body=new THREE.Group();g.add(body);
 const red=new THREE.MeshPhysicalMaterial({color:0xc81e2e,roughness:.3,metalness:.2,clearcoat:1,clearcoatRoughness:.15}),blk=std({color:0x121214,roughness:.55}),rub=std({color:0x0c0c0d,roughness:.9}),chr=std({color:0xd8dce2,metalness:1,roughness:.18}),gry=std({color:0x3a3c42,metalness:.5,roughness:.45});
 const wheel=x=>{const w=new THREE.Group();w.position.set(x,.27,0);const t=sh(new THREE.Mesh(new THREE.TorusGeometry(.21,.065,14,40),rub));w.add(t);
  const rim=sh(new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.06,28),gry));rim.rotation.x=Math.PI/2;w.add(rim);for(let i=0;i<5;i++){const sp=box(.02,.26,.02,chr);sp.rotation.z=i*Math.PI/5*2;sp.position.z=.035;w.add(sp)}
  const disc=sh(new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.006,24),chr));disc.rotation.x=Math.PI/2;disc.position.z=-.045;w.add(disc);body.add(w);return w};
 const wf=wheel(.64),wb=wheel(-.6);
 const floor=rbox(.6,.06,.3,.02,blk);floor.position.set(.05,.36,0);body.add(floor);
 const rearB=rbox(.75,.36,.34,.1,red);rearB.position.set(-.38,.6,0);rearB.rotation.z=.05;body.add(rearB);
 const shield=rbox(.16,.62,.4,.06,red);shield.position.set(.42,.68,0);shield.rotation.z=-.28;body.add(shield);
 const fend=sh(new THREE.Mesh(new THREE.TorusGeometry(.25,.045,8,20,Math.PI*.8),red));fend.position.set(.64,.29,0);fend.rotation.z=Math.PI*.1;body.add(fend);
 const seat=rbox(.62,.09,.3,.04,std({color:0x18181a,roughness:.45}));seat.position.set(-.3,.83,0);body.add(seat);
 const fork=box(.045,.55,.045,chr);fork.position.set(.6,.55,.09);fork.rotation.z=-.3;body.add(fork);const fork2=fork.clone();fork2.position.z=-.09;body.add(fork2);
 const stem=box(.05,.42,.05,gry);stem.position.set(.5,1.0,0);stem.rotation.z=-.3;body.add(stem);
 const bar=sh(new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.66,10),chr));bar.rotation.x=Math.PI/2;bar.position.set(.45,1.18,0);body.add(bar);
 for(const z of [-.33,.33]){const gr=sh(new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.11,10),rub));gr.rotation.x=Math.PI/2;gr.position.set(.45,1.18,z);body.add(gr);
  const ms=box(.008,.2,.008,chr);ms.position.set(.42,1.29,z*.9);body.add(ms);const mi=sh(new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.012,16),chr));mi.rotation.z=Math.PI/2;mi.position.set(.42,1.4,z*.9);body.add(mi)}
 const head=rbox(.14,.12,.24,.04,red);head.position.set(.52,1.1,0);body.add(head);
 const hl=new THREE.Mesh(new THREE.CircleGeometry(.05,20),glow(0xfff1c8,2.4));hl.rotation.y=Math.PI/2;hl.position.set(.595,1.1,0);body.add(hl);
 const tl=new THREE.Mesh(new THREE.BoxGeometry(.03,.05,.16),glow(0xff1818,2.2));tl.position.set(-.77,.66,0);body.add(tl);
 const rack=box(.42,.025,.36,chr);rack.position.set(-.62,.88,0);body.add(rack);
 // caja térmica: lona con costuras, tapa, cierre y logo de la pizzería
 const bt=ctex(512,512);{const x=bt.x;x.fillStyle='#2c2f7a';x.fillRect(0,0,512,512);noise(x,512,512,20000,.25,v=>v>.5?'#1d1f55':'#3b3f9a',3);x.strokeStyle='rgba(255,255,255,.35)';x.setLineDash([10,8]);x.lineWidth=4;x.strokeRect(22,22,468,468);
  x.setLineDash([]);x.fillStyle='#F6F2EA';x.beginPath();x.roundRect(86,170,340,150,30);x.fill();txt(x,'PIZZA',256,232,'900 76px Inter','#2c2f7a');txt(x,'DELIVERY',256,292,'800 40px Inter','#2c2f7a')}
 const bm=std({map:bt.t,roughness:.85});const tb=rbox(.46,.42,.46,.05,bm);tb.position.set(-.62,1.11,0);body.add(tb);const lidb=rbox(.48,.05,.48,.03,std({color:0x22245e,roughness:.8}));lidb.position.set(-.62,1.33,0);body.add(lidb);
 const ex=sh(new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.45,14),chr));ex.rotation.z=Math.PI/2-.12;ex.position.set(-.5,.33,-.17);body.add(ex);
 const tip=new THREE.Object3D();tip.position.set(-.74,.31,-.17);body.add(tip);
 const plate=box(.002,.08,.14,std({color:0xdddddd,roughness:.5}));plate.position.set(-.78,.5,0);body.add(plate);
 const tailLight=new THREE.PointLight(0xff2020,0,3.5,1.6);tailLight.position.set(-.85,.6,0);g.add(tailLight);
 function update(spin,vib=0,t=0){wf.rotation.z=-spin;wb.rotation.z=-spin;body.position.y=vib*.004*Math.sin(t*157);body.rotation.x=vib*.006*Math.sin(t*131+1);body.rotation.z=vib*.004*Math.sin(t*113)}
 return {group:g,update,headlight:hl,exhaust:tip,tailLight}}

// ---------- utilería extra del local v2 ----------
function addPropsV2(g,refs){const R=rng(77);
 // calendario en la pared derecha (x=4.99) y cartel "Pedidos" escrito a mano
 const cal=ctex(512,720);{const x=cal.x;x.fillStyle='#f4f1ea';x.fillRect(0,0,512,720);x.fillStyle='#b22a2a';x.fillRect(0,0,512,300);txt(x,'DISTRIBUIDORA',256,110,'800 46px Inter','#F6F2EA');txt(x,'LA ESQUINA',256,170,'900 60px Inter','#F6F2EA');
  txt(x,'NOVIEMBRE',256,350,'900 44px Inter','#222');for(let i=0;i<35;i++){const c=i%7,rr=Math.floor(i/7);txt(x,String(i+1>30?'':i+1),50+c*69,420+rr*60,'700 32px Inter',c===6?'#b22a2a':'#333')}}
 const cm=new THREE.Mesh(new THREE.PlaneGeometry(.42,.59),std({map:cal.t,roughness:.85}));cm.rotation.y=-Math.PI/2;cm.position.set(4.985,1.75,-1.2);g.add(cm);
 const ped=ctex(768,384);{const x=ped.x;x.fillStyle='#fff6d6';x.fillRect(0,0,768,384);x.strokeStyle='#d8c89a';for(let y=60;y<384;y+=48){x.beginPath();x.moveTo(0,y);x.lineTo(768,y);x.stroke()}
  x.save();x.translate(384,170);x.rotate(-.05);const w='Pedidos';x.font='italic 800 150px Inter';x.fillStyle='#1d3fbf';let px=-x.measureText(w).width/2;for(const ch of w){x.save();x.translate(px,Math.sin(px*.05)*8);x.rotate((R()-.5)*.12);x.fillText(ch,0,40);x.restore();px+=x.measureText(ch).width*1.02}x.restore();
  txt(x,'por mensaje',384,320,'italic 700 60px Inter','#1d3fbf')}
 const pm=new THREE.Mesh(new THREE.PlaneGeometry(.6,.3),std({map:ped.t,roughness:.9}));pm.position.set(-.55,1.75,-4.985);pm.rotation.z=.03;g.add(pm);refs.pedidos=pm;
 const tape=std({color:0xe8e0c0,roughness:.6,transparent:true,opacity:.8});for(const x of [-.82,-.28]){const t=new THREE.Mesh(new THREE.PlaneGeometry(.1,.03),tape);t.position.set(x,1.89,-4.982);t.rotation.z=(R()-.5)*.6;g.add(t)}
 // estante con latas y botellas en la pared de arriba + afiche
 const sh2=box(2.2,.035,.25,std({color:0x6b4a2e,roughness:.7}));sh2.position.set(-.7,2.45,-4.86);g.add(sh2);
 const cans=['#E5243B','#2a8f3a','#f29a1f','#3a5bd9','#d8d8d8'];for(let i=0;i<14;i++){const ct=ctex(128,128);ct.x.fillStyle=cans[i%5];ct.x.fillRect(0,0,128,128);ct.x.fillStyle='rgba(255,255,255,.8)';ct.x.fillRect(0,50,128,22);
  const c=sh(new THREE.Mesh(new THREE.CylinderGeometry(.033,.033,.12,18),std({map:ct.t,metalness:.6,roughness:.3})));c.position.set(-1.7+i*.15,2.53,-4.86+(R()-.5)*.06);g.add(c)}
 const af=ctex(512,720);{const x=af.x;const gg=x.createLinearGradient(0,0,0,720);gg.addColorStop(0,'#f2c14e');gg.addColorStop(1,'#d9772b');x.fillStyle=gg;x.fillRect(0,0,512,720);x.fillStyle='#7a2a12';x.beginPath();x.arc(256,330,170,0,7);x.fill();x.fillStyle='#f5d579';x.beginPath();x.arc(256,330,150,0,7);x.fill();
  for(let i=0;i<9;i++){x.fillStyle='#b8321c';x.beginPath();x.arc(256+Math.cos(i)*90*(i%3/3+.3),330+Math.sin(i)*90*(i%3/3+.3),18,0,7);x.fill()}txt(x,'MUZZA',256,600,'900 96px Inter','#3a1206');txt(x,'DE LA CASA',256,670,'800 40px Inter','#3a1206');x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=3;x.strokeRect(14,14,484,692)}
 const afm=new THREE.Mesh(new THREE.PlaneGeometry(.55,.77),std({map:af.t,roughness:.7}));afm.rotation.y=Math.PI/2;afm.position.set(-4.985,2.1,-1.6);g.add(afm);
 // servilletero, frasco de ají y latas sobre el mostrador
 const M=refs.mostrador;const sv=new THREE.Group();sv.position.set(-1.65,1.0,.25);M.add(sv);const svm=std({color:0xc9ced6,metalness:.9,roughness:.3});
 const sb=box(.14,.015,.08,svm);sb.position.y=.008;sv.add(sb);for(const z of [-.035,.035]){const s=box(.14,.1,.006,svm);s.position.set(0,.055,z);sv.add(s)}const pap=box(.12,.09,.06,std({color:0xfafafa,roughness:.95}));pap.position.y=.05;sv.add(pap);
 const aji=new THREE.Group();aji.position.set(-1.45,1.0,.3);M.add(aji);const jg=sh(new THREE.Mesh(new THREE.CylinderGeometry(.03,.034,.1,18),new THREE.MeshPhysicalMaterial({color:0xb01e10,roughness:.15,transmission:0,transparent:true,opacity:.9,clearcoat:1})));jg.position.y=.05;aji.add(jg);
 const jc=sh(new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.02,18),svm));jc.position.y=.11;aji.add(jc);
 for(let i=0;i<3;i++){const ct=ctex(128,128);ct.x.fillStyle=cans[(i+1)%5];ct.x.fillRect(0,0,128,128);ct.x.fillStyle='#fff';ct.x.fillRect(0,40,128,30);const c=sh(new THREE.Mesh(new THREE.CylinderGeometry(.033,.033,.12,18),std({map:ct.t,metalness:.6,roughness:.3})));c.position.set(-1.62+i*.08,1.06,-.2);M.add(c)}
 refs.props={cal:cm,servilletero:sv,aji}}
