# Simulacro 06 · «Se van sin comprar» (tienda de ropa + humanos) · notas

Prueba interna. No se publica.

## Entregables
- reel.mp4: 1080x1920, 30 fps, 42,90 s, H.264 en dos pasadas a 6 Mbps (mismos ajustes en las dos, `-fastfirstpass 0`), AAC 256k 48 kHz, `+faststart`.
- portada.jpg: cliente saliendo por la puerta con las manos vacías, sol de tarde, título «SE VAN SIN COMPRAR (Y NO ES EL PRECIO)».
- caption.txt, guion.md, voz-recortada.wav, CREDITOS.md.
- Reutilizables nuevos:
  - personajes-humanos/ (_base, sofia, maciel, tripicchio, clientes);
  - escenas3d/tienda-ropa/;
  - escenas3d/assets/ambientcg-WoodFloor041 y ambientcg-Fabric030 (CC0, cada una con CREDITOS.md).
- Fila nueva en GANCHOS.md.

## Voz
- Silencios recortados con silencedetect: 33 cortes, ningún silencio mayor a 0,15 s, 42,89 s.
- Subtítulos corregidos: Mostrá, Comentá y LOCAL.
- Normalizada con ganancia estática (+4,6 dB) y limitador.

## QC técnico del reel.mp4
- Duración: 42,90 s (ffprobe).
- Audio:
  - −14,1 LUFS integrados, pico verdadero −1,7 dBFS.
  - Ganancia estática y limitador, sin loudnorm dinámico.
  - Música 18 dB bajo la voz.
- `audio_check.py` sobre el audio final:
  - 1) sin tonos sostenidos de más de 1 s (el más largo, 0,75 s a 1400 Hz);
  - 2) sin energía estacionaria por encima de 6 kHz;
  - 3) sin clics.
- Sonidos, todos cortos y con caída, sin pitidos ni whooshes en los cambios de plano:
  - campanita de la puerta (0,28 s);
  - percha;
  - cajón de la caja;
  - murmullo de local hecho con ráfagas de charla intermitentes, nunca continuo;
  - caja registradora;
  - golpes de las tarjetas sincronizados con la física;
  - pops de las píldoras;
  - tics del contador;
  - notificaciones suaves;
  - tecleo.
- Render: 585 s (9 min 45 s), Three.js headless en tramos de 180 cuadros, 1287 cuadros.
- Revisión visual: un fotograma cada 0,5 s (86 cuadros) en hojas de contacto. Después se volvieron a renderizar 3 tramos (24–43 s, 237 s) para agregar «(ejemplo)» al «$0 · costo de arreglarlo» y al precio del celular («$ 24.900»). Todas las cifras llevan ahora «(ejemplo)».
- Textos:
  - búsqueda de las palabras prohibidas del brief: 0 resultados;
  - «Esta es» y «Este es»: 0 resultados.
- Identidad v3:
  - paleta navy y celestes;
  - tarjetas ✗ rojas #E5243B y tarjetas ✓ #4FB3DA;
  - sin lima, violeta, lavanda ni estrella;
  - logo TL siempre circular con borde fino #4FB3DA;
  - marca de agua abajo a la derecha, 86 px (8 % del ancho), x 954–1040, **y 1784–1870**, dentro de la banda inferior de 300 px como se pidió;
  - el logo también aparece en el cierre.

## Confirmaciones
- **ningún traspaso**: `CHECK(t)` da 0 fallas en los 1287 cuadros. Revisa:
  - persona contra mueble;
  - persona contra persona;
  - cámara dentro de un objeto;
  - objeto dentro de objeto.
- **ninguna cabeza tapando la acción**: `COVERAGE(t)` cada 0,5 s da un máximo de 23,9 % (plano 8, hombro en el borde del cuadro); el resto queda en 20,8 % o menos. El desenfoque de primer plano ronda el 1 % del cuadro y está siempre en los bordes.
- **pies apoyados**:
  - `apoyarPies` lleva el punto más bajo de cada pie a y=0 en cada cuadro;
  - la fase del paso depende de la distancia recorrida, así que los pies no patinan.
- **humanos sin aspecto de maniquí**: **NO se cumple del todo.**
  - Mejoró respecto de la primera versión: extremidades en cápsula sin bolas en las articulaciones, cabeza deformada con labios, parpadeo y pelo con línea de nacimiento.
  - Aun así se leen como CG estilizado; las manos y los brazos de primera persona (planos 2 y 7) son lo más artificial.
- **nunca aparece «Esta es»**: confirmado, ni en pantalla ni en la voz ni en los textos.

## Recorridos A* (grilla de 5 cm, margen 0,37 m desde el centro = radio 0,22 + 0,15)
- p1in (0,15; 4,1)→(1,85; 1,12): 3,89 m
- p1out (1,85; 1,12)→(0,15; 4,0): 3,79 m
- t1 (0,15; 3,6)→(0,55; 0,9): 2,73 m
- t2 (0,15; 3,6)→(−0,9; 1,75): 2,32 m
- t3 (0,15; 3,6)→(1,0; −1,25): 4,94 m
- p4out (2,42; 1,08)→(0,2; 3,4): 3,73 m
- p6 (0,15; 4,3)→(0,1; 1,55): 2,75 m
- p8c (0,15; 3,9)→(0,25; 1,5): 2,40 m
- p9 (−1,75; −1,3)→(0,2; 3,6): 5,35 m
- peat (−4; 4,2)→(4; 4,2): 8,00 m (peatón en la vereda)

## Arreglos del control automático (antes del render final)
- A* sin camino: se ensanchó la puerta, se movió la mesa1 y se bajó el margen.
- Choques entre caminantes:
  - plano 3: entradas y salidas por la puerta en serie;
  - plano 9: la fila pasó a x −2,45 y un cliente pasó a la mesa2.
- Tarjetas que caían dadas vuelta: se corrigió la cara trasera.
- Carteles de la vidriera espejados: corregidos.
- Un peatón tapaba la vidriera en el plano 5: se quitó.
- Cámaras de los planos 2, 3, 4, 5, 7 y 8 reencuadradas por cobertura.

## Qué mejora respecto del 05 y del 04
- Personas con proporciones humanas en lugar de vóxeles (04 y 05). Hay labios que se mueven, parpadeo, ropa con tela CC0 y piso con textura real.
- Las tarjetas 1-2-3 son objetos 3D que caen con física sobre el mostrador y se dan vuelta a ✓. En 04 y 05 eran placas planas.
- La vidriera se ordena en cámara (de amontonado a 3 prendas), sin corte.
- Espejo con reflejo real (Reflector) en el plano del probador.
- El murmullo del local está hecho de ráfagas intermitentes, no de un colchón continuo.
- Peor que el 05: la escena es menos densa en detalle que la ferretería, y los humanos todavía delatan el CG más que los vóxeles, que eran estilizados a propósito.

## Pendiente o desvío
- **Sin Mixamo ni MakeHuman.** Las dos descargas requieren cuenta, así que no se usaron. Los humanos son procedurales y tienen animación propia por poses. Es el desvío principal y la razón del punto «maniquí».
- El margen de A* es de 0,15 m de holgura y no de 0,30 m: con 0,30 m la tienda no tenía paso. Los recorridos pasan igual el control de choques.
- La marca de agua no aparece en la portada; el logo sí está en el cierre del reel.

## Ronda de correcciones (personas, plano 4, plano 8, barra de comentario)
- Humanos rehechos (personajes-humanos/_base/humano.js): cuerpo continuo por campo de distancia + piel con huesos, cabezas con mandíbula/nariz/orejas/cuencas, manos con palma, falanges, nudillos y pulgar; 8 clientes distintos (pelo, ropa, contextura, altura). Poses con peso, contrarrotación, balanceo y respiración.
- ~8-12 s: los clientes entran caminando desde fuera de cuadro por la vereda y salen caminando hasta perderse.
- Plano 4: la mano toma la percha del gancho (contacto verificado en CHECK), la saca hacia el costado y la vuelve a colgar; etiqueta en blanco agrandada. PENDIENTE: la etiqueta no la da vuelta la mano (el brazo no llegaba sin estirarse de más); el chequeo "prenda dentro del cuerpo" sigue marcando ~7 cm en 26 cuadros (caja aproximada; a la vista la prenda pasa muy cerca de la cabeza).
- Plano 8: plano abierto, Tripicchio sostiene el celular con la mano (contacto verificado), pantalla con interfaz REC visible, Maciel alcanza la camisa, Sofía con 3 prendas distintas (cortina se cierra y se abre), espejo girado hacia ella.
- Cinta métrica: proyectada sobre cuello y hombros; CHECK la mide en cada cuadro (sin fallas).
- Barra de comentario: avatar, texto y «Publicar» centrados (flex). Fuente compartida: escenas3d/plantillas/barra-comentario/ (css, js, README); copia en la skill reels-3d-cinematico/plantilla/; puntero en ESTILO-REELS.md §7 (assets y skill) y SKILL.md.
- CHECK final: 2 cuadros de roce cliente0/cliente4 (~10.5 s) y 26 de "prenda dentro del cuerpo" en plano 4; resto limpio. Render 935 s. −14.1 LUFS, pico −1.7 dBFS, audio_check OK, 42.9 s, 33 MB.

## Segunda ronda (cero cruces)
- Plano 4 rehecho: la clienta se para al costado de la punta del perchero (1.0, 0.38) y no frente a las perchas; toma la percha 0 con la derecha, la levanta del caño, la saca hacia afuera bajándola a la altura del pecho, toma la etiqueta en blanco con la izquierda y la da vuelta, la suelta y vuelve a colgar la percha. CHECK de cuerpo con cápsulas (cabeza r 13 cm, torso r 17 cm) contra la prenda, roce con prendas vecinas, mano–gancho y mano–etiqueta: 0 fallas.
- ~10.5 s: el cliente 4 entra desde la vereda más tarde (10.2 s), cuando la clienta 0 ya salió: 0 roces.
- CHECK de los 1287 cuadros: 0 fallas.
- 23-31 s: Sofía aparece chica detrás del mostrador en el plano 6 (cabeza real, se lee como persona); en el plano 7 (28.4-31.25 s, tarjetas sobre el mostrador) no hay personas en cuadro.
- Portada regenerada con los humanos nuevos (clienta saliendo con las manos vacías, sol de tarde, mismo título).
- Cierre: barra con «LOCAL» tipeado; avatar, texto y «Publicar» sobre la misma línea (verificado a tamaño completo).
- Re-render solo de los cuadros 180-540 (planos 2-4); 42.9 s, −14.1 LUFS, pico −1.7 dBFS, audio_check OK.
