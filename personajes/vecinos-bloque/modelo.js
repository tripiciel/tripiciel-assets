// Vecinos de bloques genéricos (vereda, fila del domingo). crear(THREE, semilla, {bolsas, pelo:'largo'|'corto'|'canoso'}) varía piel, pelo y ropa.
// {bolsas:true} agrega dos bolsas de supermercado blancas colgando de las manos (P.bolsas: Group).
import { crearPersonaje, fill, jitter } from '../_base/voxel.js';
const PIEL = ['#E3B08A', '#C68E68', '#9C6B4A', '#F0C9A6', '#7A5036'], PELO = ['#1C140E', '#3B2416', '#6B4226', '#14110F', '#C9C4BC', '#8A5A2B'];
const ROPA = ['#2E7D5B', '#C0563A', '#3D5A99', '#D9A43A', '#6D4C8F', '#3A3A40', '#B23A48', '#4F8A8B', '#8C7A5B', '#2B5C8A'], PANT = ['#273046', '#3B3B40', '#4A3A2A', '#1E2A3A', '#5A5F6E'];
export function crear(THREE, s = 1, o = {}) {
  const r = k => { const x = Math.sin((s * 71.37 + k * 17.3) * 12.9898) * 43758.5453; return x - Math.floor(x) };
  const S = PIEL[Math.floor(r(1) * PIEL.length)], H = o.pelo === 'canoso' ? '#C9C4BC' : PELO[Math.floor(r(2) * 4)], T = ROPA[Math.floor(r(3) * ROPA.length)], J = PANT[Math.floor(r(4) * PANT.length)];
  const largo = o.pelo ? o.pelo === 'largo' : r(5) < .45;
  const face = (i, j) => j < 2 ? H : (j === 4 && (i === 1 || i === 5)) ? '#F4F1EA' : (j === 4 && (i === 2 || i === 6)) ? '#20160F' : (j === 6 && (i === 3 || i === 4)) ? '#8E4A40' : (largo && (i === 0 || i === 7) && j < 6) ? H : S;
  const SPEC = {
    head: { pz: jitter(face, 0.06, s), px: jitter((i, j) => j < (largo ? 7 : 2) && (largo || true) ? H : S, 0.06), nx: jitter((i, j) => j < (largo ? 7 : 2) ? H : S, 0.06), py: jitter(fill(H), 0.08), ny: fill(S), nz: jitter((i, j) => j < (largo ? 8 : 5) ? H : S, 0.06) },
    torso: { all: jitter((i, j) => (r(6) < .4 && j % 3 === 0) ? '#E9E4DA' : T, 0.05, s) },
    arm: { all: jitter((i, j) => j < (r(7) < .5 ? 4 : 9) ? T : S, 0.05), py: fill(T), ny: fill(S) },
    leg: { all: jitter((i, j) => j < 10 ? J : '#1A1A1A', 0.06), py: fill(J), ny: fill('#1A1A1A') },
    extras(THREE, P) {
      P.head.add(P.box(8.8, 1.4, 8.8, { all: jitter(fill(H), 0.1, s + 5) }, 0, 8.5, 0));
      if (largo) P.head.add(P.box(8.8, 7, 1.4, { all: jitter(fill(H), 0.1, s + 6) }, 0, 4.2, -4.4));
      if (o.bolsas) {
        const g = new THREE.Group(); P.bolsas = g;
        const bolsa = (arm) => { const b = new THREE.Group(); b.position.set(0, -12, 0); arm.add(b);
          const m = new THREE.MeshPhysicalMaterial({ color: 0xf2f2ee, roughness: .55, transmission: 0, sheen: .4, transparent: true, opacity: .96 });
          const body = new THREE.Mesh(new THREE.SphereGeometry(3, 14, 10), m); body.scale.set(1, 1.35, .75); body.position.y = -4.4; body.castShadow = true; b.add(body);
          for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(1.1, .22, 6, 14, Math.PI), m); h.position.set(sx * .9, -.6, 0); b.add(h); }
          // contenido asomando (pan de molde, botella)
          const c1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.6), new THREE.MeshStandardMaterial({ color: 0xd9a650, roughness: .8 })); c1.position.set(-.7, -1.6, 0); b.add(c1);
          const c2 = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 3.2, 10), new THREE.MeshStandardMaterial({ color: 0x2f6fb0, roughness: .3 })); c2.position.set(1, -1.2, 0); b.add(c2);
          g.add(b); return b };
        bolsa(P.armR); bolsa(P.armL);
      }
    },
  };
  return crearPersonaje(THREE, SPEC);
}
