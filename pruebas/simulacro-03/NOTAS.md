# Simulacro 03 · «Este es Matías» (Minecraft + realismo) · NOTAS

Prueba interna. No va a la cola de publicación. Fila agregada en GANCHOS.md (Matías · barbería · Adrogué · Minecraft + realismo · presentación + contraste · CORTE).

## Entregables
| Archivo | Estado |
|---|---|
| reel.mp4 | 1080x1920, 30/1, 42,433 s, 1273 cuadros, 33.405.985 bytes |
| portada.jpg | Matías de bloques con la máquina, luz del neón violeta, espejo que lo refleja, título «NADIE SE CORTABA ACÁ» |
| caption.txt | texto pedido, literal |
| guion.md | voz transcripta, tabla de planos, filtro de 3 preguntas |
| voz-recortada.wav | voz.mp3 recortada y nivelada (sin atempo) |
| _work/ | temporales |

## QC técnico del reel.mp4
- H.264 1080x1920 30/1, video 6,04 Mbps (dos pasadas a 6 Mbps), AAC 258 kbps a 48 kHz, +faststart.
- Decodificación completa sin errores.
- ebur128: −13,9 LUFS integrado, LRA 1,6 LU, pico −2,6 dBFS.
- Duración 42,43 s: por debajo de 45 s (ver Desvíos).

## Voz
- Transcripción con WhisperX (transcribe.sh). Correcciones de escritura: Tripicchio, grabe, guion, 6.000, 52.000, Comentá.
- Recorte: silencedetect −30 dB / 0,12 s, 28 cortes, huecos máximos 0,08 s entre palabras y 0,12 s entre frases, fundido cruzado de 10 ms, sin atempo.
- De 52,77 s a 42,42 s. Con los huecos máximos permitidos no llega a 45 s: se entrega con la duración natural.
- silencedetect −30 dB / 0,15 s sobre voz-recortada.wav: 0 silencios.
- Nivel de la voz: +3,3 dB fijos y limitador: −13,9 LUFS. Música 18 dB por debajo (ganancia −13,8 dB).
- Control de audio (_work/audio-check.txt): tono estable más largo 0,50 s a 94 Hz (zumbido corto de la máquina), sin energía estacionaria > 6 kHz fuera de la voz, sin clics en el arranque ni en los 10 cortes. Música solo con golpes cortos que decaen; sin pitidos, sin colchones de ruido.

## Planos (s)
P1 0-4,39 libre (dolly desde la calle) · P2 4,39-9,70 tercera persona (trae el sillón, píldoras y Polaroid) · P3 9,70-11,64 libre (bullet time ×0,3) · P4 11,64-15,36 primera persona (celular, 0 TURNOS) · P5 15,36-18,30 tercera persona (papá, globo, sello) · P6a 18,30-21,56 libre (neón, entran Maciel y Tripicchio) · P6b 21,56-27,00 tercera persona (graban, píldoras apiladas) · P7 27,00-29,75 primera persona (antes/después en el celular) · P8a 29,75-35,19 libre (contador, notificaciones) · P8b 35,19-37,70 tercera persona (agenda, fila, brazos arriba) · P9 37,70-42,43 cierre.

## Cuadros revisados a tamaño completo
- 10 al azar (semilla 303): 1,38 · 36,43 · 7,49 · 37,39 · 35,61 · 9,87 · 19,51 · 15,10 · 15,52 · 29,73. En todos el lugar se ve completo y los personajes son de bloques con sombra.
- Revisión de cada plano durante el armado; defectos corregidos antes del render final: haces de luz que dejaban un rectángulo negro (valor fuera de rango en el sombreador), cámaras metidas dentro de los personajes en P2, P3, P5 y P6b, Matías flotando al cortar, píldoras fuera de cuadro, brazos de primera persona demasiado gruesos.
- Primera persona: P4 muestra las dos manos (antebrazo derecho con el tatuaje pixel) sosteniendo el celular; P7, las dos manos de Maciel con el celular.

## Control de palabras
grep -riwE de las palabras prohibidas de la regla de marca y de la palabra de series sobre los .md, .txt, .js, .html y .json de esta carpeta, personajes nuevos y escenas3d/barberia: 0 coincidencias.

## Assets (CC0, sin cuentas)
Nuevos en escenas3d/assets/, con CREDITOS.md: ambientCG Leather037 (cuero de los sillones), Wood066 (estantes y mostrador), Plaster003 (paredes); Poly Haven venice_sunset 1K (luz ambiente y reflejos). Reutilizados: Bricks105, Tiles107, Asphalt031, Metal011, Cardboard002, warm_restaurant_night, Kenney Smoke Particles. Mixamo no se usó (pide cuenta de Adobe). Personajes de bloques propios: personajes/matias, papa-matias, clientes-bloque (más maciel y tripicchio). Escena reutilizable: escenas3d/barberia/barberia.js.

## Render
Three.js r160 headless con Playwright, 2 submuestras por cuadro (desenfoque de movimiento), puerto 9083, tandas de 180 cuadros: 614 s (10 min 14 s). Codificación final 2 min. Total dentro de los 20 min.

## 02 vs 03
Mejor en 03:
- Los personajes de bloques encajan con el estilo pedido y ya no chocan con el mundo como los muñecos caricatura de 02.
- Espejo con reflejo real de los personajes y del local.
- Sol bajo con sombras de la vidriera y de los árboles, haces de luz y polvo en el aire.
- Pelo con física: cae, aletea y se junta en el piso, y queda para los planos siguientes.
- Pantalla del celular en vivo (render a textura) con antes/después.
- Textos 3D extruidos (0 TURNOS, contador) en vez de cajas con texto.
Sigue pareciendo render:
- Escala de los personajes (cabeza de 46 cm): en planos cerrados ocupan mucho cuadro y P3 queda muy encima de la cabeza.
- Los brazos de primera persona siguen siendo bloques grandes.
- El vidrio no refleja personajes (solo el entorno); el piso tampoco.
- La calle, los árboles y las casas son geométricos simples.
- El globo de diálogo y el sello son placas.

## Desvíos
- Voseo y whooshes suaves en los movimientos de cámara: pedidos en este brief (BLOQUE-BASE los prohíbe).
- Duración 42,43 s en vez de 45-55: la voz recortada con los huecos máximos dura 42,42 s; no se agregó silencio ni se estiró la voz.
- Portada con texto (pedido del brief).
- Pico final −2,6 dBFS (cumple ≤ −1).
- No hubo commit ni push. No se tocó web/, tripiciel-web.zip ni semana-*/ (el isotipo solo se copió para leerlo).
