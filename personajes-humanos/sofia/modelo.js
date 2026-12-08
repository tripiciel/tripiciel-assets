// Sofía (32): pelo castaño recogido en cola, blazer beige sobre remera blanca, cinta métrica al cuello. Dueña de la tienda de ropa (historia de ejemplo).
import { crearHumano } from '../_base/humano.js';
export const CFG = { alto: 1.66, mujer: true, piel: 0xd29c7a, pelo: 0x5a3a22, ojos: 0x6b4426, peinado: 'recogido', seed: 61, contextura: .95,
  torso: { color: 0xcdb48e, tipo: 'saco' }, pant: { color: 0x2c2f38, tipo: 'algodon' }, zap: 0x3a2a20, cinta: true,
  cara: { ancho: .95, mandibula: .2, nariz: .8, ceja: .5, pomulo: 1.3, menton: .8 } };
export const crear = (THREE, extra = {}) => crearHumano(THREE, { ...CFG, ...extra });
