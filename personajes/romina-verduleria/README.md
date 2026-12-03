# Personaje de bloques: romina-verduleria

- `modelo.js`: el modelo (Three.js r160). Depende de `../_base/voxel.js` (builder compartido, poses y estrella del logo).
- `referencia.png`: cómo se ve.

## Uso
Copiá la carpeta `personajes/` entera dentro del `_work` del reel (para servirla por HTTP local) y:

```js
import * as THREE from 'three';
import { crear } from './personajes/romina-verduleria/modelo.js';
import { posar, POSES, mezclarPose } from './personajes/_base/voxel.js';
const P = crear(THREE);            // P.root mide 2 m (unidades de 1/16)
scene.add(P.root);
posar(P, POSES.saludo(t), t);      // por cuadro: idle, saludo, manoCabeza, brazosArriba, celular, caminar
```
- Romina: `P.crate` es el cajón de tomates en la mano izquierda (ocultalo con `P.crate.visible=false`).
