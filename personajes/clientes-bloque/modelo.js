// Clientes de bloques genéricos (fila de clientes, cliente en el sillón). crear(THREE, semilla) varía pelo, piel y ropa.
// Opcional: crear(THREE, s, {capa:true}) agrega la capa de corte (gris) para el cliente sentado; P.pelo (Group del pelo lateral) se achica con el degradé.
import { crearPersonaje, fill, jitter } from '../_base/voxel.js';
const PIEL = ['#E3B08A', '#C68E68', '#9C6B4A', '#F0C9A6', '#7A5036'], PELO = ['#1C140E', '#3B2416', '#6B4226', '#14110F', '#2A2A2A'];
const ROPA = ['#2E7D5B', '#C0563A', '#3D5A99', '#D9A43A', '#6D4C8F', '#2F2F35', '#B23A48', '#4F8A8B'], PANT = ['#273046', '#3B3B40', '#4A3A2A', '#1E2A3A'];
export function crear(THREE, s = 1, o = {}) {
  const r = k => { const x = Math.sin((s * 97.13 + k * 13.7) * 12.9898) * 43758.5453; return x - Math.floor(x) };
  const S = PIEL[Math.floor(r(1) * PIEL.length)], H = PELO[Math.floor(r(2) * PELO.length)], T = ROPA[Math.floor(r(3) * ROPA.length)], J = PANT[Math.floor(r(4) * PANT.length)];
  const face = (i, j) => j < 2 ? H : (j === 4 && (i === 1 || i === 5)) ? '#F4F1EA' : (j === 4 && (i === 2 || i === 6)) ? '#20160F' : (j === 6 && (i === 3 || i === 4)) ? '#8E4A40' : S;
  const SPEC = {
    head: { pz: jitter(face, 0.06, s), px: jitter((i, j) => j < 2 ? H : S, 0.06), nx: jitter((i, j) => j < 2 ? H : S, 0.06), py: jitter(fill(H), 0.08), ny: fill(S), nz: jitter((i, j) => j < 5 ? H : S, 0.06) },
    torso: { all: jitter(fill(T), 0.05, s) },
    arm: { all: jitter((i, j) => j < 4 ? T : S, 0.05), py: fill(T), ny: fill(S) },
    leg: { all: jitter((i, j) => j < 10 ? J : '#1A1A1A', 0.06), py: fill(J), ny: fill('#1A1A1A') },
    extras(THREE, P) {
      // pelo lateral con volumen (se recorta en el degradé)
      const pelo = new THREE.Group(); P.head.add(pelo); P.pelo = pelo;
      const hp = { all: jitter(fill(H), 0.12, s + 3) };
      pelo.add(P.box(1, 5, 8.6, hp, -4.5, 5.5, 0)); pelo.add(P.box(1, 5, 8.6, hp, 4.5, 5.5, 0)); pelo.add(P.box(8.6, 5, 1, hp, 0, 5.5, -4.5));
      pelo.children.forEach(m => { m.geometry.translate(0, -2.5, 0); m.position.y += 2.5; });
      P.head.add(P.box(8.8, 1.6, 8.8, { all: jitter(fill(H), 0.12, s + 5) }, 0, 8.6, 0));
      if (o.capa) P.body.add(P.box(11, 12, 7, { all: jitter(fill('#3A3D44'), 0.05, s) }, 0, 17, 0.6));
    },
  };
  return crearPersonaje(THREE, SPEC);
}
