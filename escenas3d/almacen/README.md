# Escenas 3D · almacén

Piezas procedurales para Three.js r160 (sin modelos externos). Un solo módulo: `almacen.js`.

Uso: copiar `almacen.js` junto a `scene.js` (mismo importmap de `three` y `three/addons/` que la plantilla de
reels-3d-cinematico), cargar la fuente Inter antes (las etiquetas se dibujan en canvas) y:

    import * as AL from './almacen.js';
    AL.setAniso(renderer.capabilities.getMaxAnisotropy());

| Función | Qué devuelve |
|---|---|
| `makeBolsa()` | `{group, update(p)}` bolsa de papel kraft abierta arriba; `p` 0→1 la rasga hacia afuera. |
| `makeGondola({len, shelves, gap})` | góndola larga llena (productos instanciados); `gap:{shelf,x,w}` deja un hueco. |
| `makeYerba({hi})` · `makeFideos()` · `makeGaseosa()` · `makeGalletitas()` | productos genéricos sin marca (`PRODUCTOS[tipo]`). `makeYerba({hi:true})` = paquete héroe en alta. |
| `makeMate()` | `{group, update(t, camera)}` mate con bombilla y vapor. |
| `makeVidriera({doorX, letrero})` | `{group, door, bell, update(abrir 0..1, tCampana)}` frente con vidrios, puerta, toldo y campanita. |
| `makeCliente({shirt, pants})` | `{group, walk(fase, amp)}` cliente de bloques con pies en y=0. |
| `makeCelular(texturaPantalla)` | `{group, screen}` celular acostado; la pantalla usa la textura que se pasa (p. ej. un canvas de UI). |
| `makeMostrador()` | mostrador de madera (tapa a y=1,0). |

Paleta en `AL.PAL`. Las piezas miden en metros y apoyan en y=0 de su grupo. Ejemplo completo:
`semana-01/dia-27/reels/reel-1/_work/scene.js`.
