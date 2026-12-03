# Escenas 3D · pizzería de barrio

Piezas para Three.js r160 en un solo módulo: `pizzeria.js`. Todo funciona procedural como antes; si antes se llama a
`await PZ.loadAssets(renderer)`, el local usa además las texturas PBR, el HDRI, las personas rigueadas y los sprites de
humo CC0 de `escenas3d/assets/` (cada carpeta con su CREDITOS.md). El módulo los busca con una ruta relativa a sí mismo
(`../assets/`): servir la carpeta `tripiciel-assets` entera e importar `escenas3d/pizzeria/pizzeria.js` sin copiarlo.

Uso: copiar `pizzeria.js` junto a `scene.js` (mismo importmap de `three` y `three/addons/` que la plantilla de
reels-3d-cinematico), cargar la fuente Inter antes (carteles y pizarrón se dibujan en canvas) y:

    import * as PZ from './pizzeria.js';
    PZ.setAniso(renderer.capabilities.getMaxAnisotropy());
    const L = PZ.makeLocal(); scene.add(L.group);   // en cada cuadro: L.update(t)

| Función | Qué devuelve |
|---|---|
| `makeLocal()` | `{group, refs, update(t)}` el local entero: piso de baldosas, azulejos blancos, techo con tubos de luz, ventilador que gira, horno de barro con fuego que titila (luz naranja), mostrador de acero con pilas de cajas, pizarrón de precios, heladera de bebidas iluminada, tres mesas con sillas, vidriera con puerta y letrero, calle de noche (vereda, faroles, fachada con ventanas, autos que pasan, bokeh), moto de delivery estacionada y harina flotando. |
| `refs` | `fan`, `horno`, `fireLight`, `mostrador`, `pizarron`, `drawPizarron('tapado' \| 'precio')`, `door` (girar `rotation.y` para abrir), `vidriera`, `calle`, `cars`, `moto`, `harina`. |
| `makePizza({r})` | `{group, slice, update(lift 0..1, t)}` muzza con aceitunas y orégano; `lift` levanta la porción y estira hilos de queso que gotean. |
| `makeCaja()` · `makePilaCajas(n)` | caja de pizza con tapa con bisagra (`update(abrir 0..1)`) · pila de cajas cerradas. |
| `makePala()` | pala de madera (sirve como primer plano desenfocado atada a la cámara). |
| `makePersona({tipo})` | `'pizzero'` (gorro + delantal con harina), `'cliente'` (campera con cierre), `'repartidor'` (casco). `{group, handR, handL, head, pose({sR,sL,eR,eL,head,legs}), walk(fase)}`. Brazo con codo; pies en y=0. |
| `makeCelularV(textura)` | celular vertical para tener en la mano; la pantalla usa la textura que se pasa. |
| `makeMoto()` | `{group, update(giroRuedas), headlight}` moto de delivery con caja. |
| `makeVapor({n,w,rise,size})` | `{group, update(t, intensidad)}` vapor de sprites suaves. |

Planta: x −5..5, z −5 (pared del horno) .. 4,5 (vidriera); techo a 3,2 m; mostrador en (0,4; 0; −1,8) con tapa a
y=1,0; horno en (−2,6; 0; −4,05); pizarrón en (1,7; 2,15; −4,97); puerta en x≈−3,2; moto en (−0,6; 0; 6,1).

Paleta en `PZ.PAL`. Ejemplo completo (9 planos, primera/tercera persona y cámara libre):
`pruebas/simulacro-01/_work/scene.js`.

Lecciones del simulacro:
- La porción inclinada más de ~0,2 rad se ve de canto desde el lado de adentro de la órbita: dejarla casi plana.
- Hilos de queso: anclar en los bordes del corte (pizza y porción), no en el centro del hueco.
- Carteles en el vidrio: medir el ancho real visible del cuadro vertical (con fov 56 a 2,7 m son ~1,2 m).
- Render: 2 submuestras de motion blur alcanzan para este estilo (~0,36 s por cuadro).

## v2 (simulacro 02)

    import * as PZ from '../../../escenas3d/pizzeria/pizzeria.js';
    await PZ.loadAssets(renderer);            // ANTES de makeLocal()
    const L = PZ.makeLocal();                 // azulejos con juntas sucias, acero rayado, ladrillo, asfalto mojado,
                                              // calendario, cartel "Pedidos", servilletero, ají, latas, moto v2
    scene.environment = PZ.A.env;             // HDRI de interior (Poly Haven)

| Función v2 | Qué devuelve |
|---|---|
| `makePizzaV2({r,seed,strands})` | `{group, body, slice, setLift(fn(t), t0), update(t)}` masa extruida con canto en capas (masa, salsa, queso), cornisa inflada y tostada con burbujas quemadas, aceitunas 3D, salsa visible en el borde. Hilos de queso: cadena verlet de 20 puntos por hilo, malla tubular que se afina, fluye, se corta y gotea; se simula desde `t0` en cada llamada (determinista). |
| `makeHumo({n,life,rate,start,vel,spread,size,grow,color,opacity,lift})` | `{group, update(t, k, origen?)}` sprites de humo CC0 que nacen, suben, se expanden, giran y se desvanecen. |
| `makeHumano({tipo,alto})` | `'pizzero'` (gorro, chaqueta y delantal con harina), `'cliente'` (campera con cierre, jean, zapatillas), `'repartidor'` (casco), `'peaton'`. `{group, root, bones, play(anim, t), reach('R'/'L', punto, polo), fingers(lado, 0..1), aim, hand, headPos}`. Animaciones: idle, walk, punch, crouch. |
| `makeCelularV2(textura)` | celular con marco metálico, bisel, isla, módulo de 3 cámaras y vidrio con reflejo; pantalla con brillo propio. |
| `makeTarjeta3D({w,h,d,bad,good,neutral})` | bloque con espesor y caras impresas que reciben la luz; `flip(0..1)` da vuelta de ✗ rojo a ✓ lima. |
| `makeSombraSuave(w,h,a)` | sombra de contacto suave para apoyar tarjetas y carteles en vidrio, pared o mostrador. |
| `makeMotoV2()` | `{group, update(giro, vibración, t), exhaust, tailLight}` moto con caja térmica (procedural: no hay una moto glTF CC0 sin cuenta en esas fuentes). |

Lecciones del simulacro 02:
- Los personajes de Kenney tienen cabeza grande: en tercera persona por detrás, la cámara va al costado del hombro y el celular lejos de la cara (si no, la cabeza tapa todo).
- La escala de `makeHumano` se mide con el hueso Head y los pies (la caja de la escena incluye controles del rig y achicaba al personaje).
- Primera persona: se oculta el hueso Neck (no Head, queda un muñón), los brazos se afinan al 68 % y las manos se ponen a ~0,4 m delante y ~0,15-0,25 m debajo del ojo para que entren en cuadro. Para ver los pies, mirar ~85° hacia abajo y correr el cuerpo 0,3 m hacia atrás.
- Ejemplo completo: `pruebas/simulacro-02/_work/scene.js`.

- Hilos de queso: al cortarse, cada mitad se retrae hacia su borde (rest *= .985 por paso). Antes quedaban tirados en zigzag sobre el plato.
- No cruzar peatones entre la cámara y la vidriera: a menos de 1 m tapan medio cuadro.
