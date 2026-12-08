// Maciel (Tripiciel, ~29): buzo azul marino #0A3C55 con el monograma TL bordado en un círculo, pelo negro corto, barba corta prolija, cara ancha. Siempre igual.
import { crearHumano } from '../_base/humano.js';
export const CFG = { alto: 1.78, piel: 0xc48a64, pelo: 0x16110d, ojos: 0x3d2716, peinado: 'corto', barba: .85, seed: 11, contextura: 1.05,
  torso: { color: 0x0A3C55, tipo: 'buzo' }, pant: { color: 0x2b3442, tipo: 'jean' }, zap: 0x1a1a1c,
  cara: { ancho: 1.04, mandibula: 1.2, nariz: 1.05, ceja: 1.1, pomulo: .9, menton: 1.1 } };
// extra.logoTex: textura del TL recortado en círculo (la pone la escena desde marca/logo-v3/logo-TL.png)
export const crear = (THREE, extra = {}) => crearHumano(THREE, { ...CFG, ...extra });
