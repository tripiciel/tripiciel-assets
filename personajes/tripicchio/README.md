# Personaje de bloques: tripicchio

- `modelo.js`: el modelo (Three.js r160). Depende de `../_base/voxel.js` (builder compartido, poses y estrella del logo).
- `referencia.png`: cómo se ve.

## Uso
Copiá la carpeta `personajes/` entera dentro del `_work` del reel (para servirla por HTTP local) y:

```js
import * as THREE from 'three';
import { crear } from './personajes/tripicchio/modelo.js';
import { posar, POSES, mezclarPose } from './personajes/_base/voxel.js';
const P = crear(THREE);            // P.root mide 2 m (unidades de 1/16)
scene.add(P.root);
posar(P, POSES.saludo(t), t);      // por cuadro: idle, saludo, manoCabeza, brazosArriba, celular, caminar
```
