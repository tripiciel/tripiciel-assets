# NOTAS · simulacro 01 (pizzería, formato 0 en modo cine 3D)

Simulacro: no va a ninguna cola de publicación ni a GANCHOS.md.

## Números del control de calidad
- ffprobe: 28,733 s · 1080x1920 · 30 fps · 862 cuadros · H.264 two-pass 5,97 Mbps + AAC 256k (242 kb/s medidos), +faststart.
- Decodificación completa sin errores. Peso: 22,4 MB (22 351 077 bytes).
- ebur128: −13,9 LUFS integrados, pico verdadero −1,5 dBFS.
- silencedetect (−35 dB, 0,15 s) sobre el reel: 20 tramos de 0,15-0,22 s, todos huecos entre golpes de la música percusiva mientras la voz respira; a −45 dB: 0 silencios. Sobre la voz sola hay 12 pausas buscadas entre bloques (0,45-1,0 s), ver desvíos.
- Render medido: 400 s (6 min 40 s) para 862 cuadros, 6 tandas de 150 cuadros de a una + concat. Más los fotogramas de prueba y la portada: unos 9 min en total, debajo de los 15 min. Motion blur con 2 submuestras (en lugar de 4) y sin supermuestreo extra.

## Planos (punto de vista y tiempos)
| Plano | Tiempo | Tipo |
|---|---|---|
| P1 caja que se abre, vapor que empaña, se ve el local | 0,00-3,35 | Primera persona |
| P2 detrás del pizzero que saca la foto quieta | 3,35-5,85 | Tercera persona |
| P3 bullet time 180° de la porción con queso | 5,85-9,00 | Cámara libre |
| P4 travelling lateral por la vidriera desde la calle | 9,00-14,50 | Tercera persona |
| P5a el cliente mira el pizarrón y se va hacia la puerta | 14,50-18,75 | Primera persona |
| P5b vuelve al pizarrón, precio gigante | 18,75-20,30 | Primera persona |
| P6a atraviesa el celular y entra al chat | 20,30-23,90 | Cámara libre |
| P6b sale por la puerta siguiendo a la moto | 23,90-25,00 | Cámara libre |
| P7 cierre con fondo de marca | 25,00-28,73 | Cierre |
Conteo: 3 en primera persona, 2 en tercera persona, 3 de cámara libre. Nunca dos movimientos iguales seguidos.

## Fotogramas revisados (tamaño completo, del mp4 final)
- 10 al azar: 3,95 · 5,41 · 6,63 · 7,05 · 15,20 · 16,29 · 17,59 · 18,23 · 22,64 · 24,57 s.
- 1 por plano: 1,0 · 4,8 · 7,9 · 12,9 · 16,9 · 19,6 · 22,0 · 24,4 · 27,6 s.
- Resultado: ningún objeto flotando en negro (siempre hay local, vidriera o calle detrás; el cierre es fondo de marca, permitido). Tarjetas y precios sin tapar. Personajes armados con pies en el piso. Detalles abajo en "qué mejorar".

## Audio (chequeo completo en _work/audio-check.txt)
- Tonos sostenidos (música+sfx sin voz, ventanas de 0,5 s): tramo estable más largo 0,75 s a 126 Hz (el arranque de la moto) → OK, ninguno > 1 s.
- Energía > 6 kHz fuera de la voz: tramo estacionario más largo 0,3 s → OK.
- Clics al inicio y en los 8 cortes: OK (primera muestra +0,00003).
- Ding de 0,5 s; moto de 1,05 s; música solo con golpes que caen rápido (bombo con fase reiniciada, palmas, bajo y punteos cortos); música a −19,5 dB bajo la voz.

## Búsqueda de palabras prohibidas
grep -riE sobre guion.md, caption.txt, NOTAS.md, el texto de la voz y los 41 textos de pantalla → 0 coincidencias.

## Qué salió bien
- Escena completa y reutilizable (escenas3d/pizzeria): horno con fuego, mostrador de acero, pizarrón, heladera, ventilador, vidriera y calle con autos.
- El gancho funciona: el título está desde el cuadro 0 y el empañado del vapor da una transición natural hacia el local entero.
- El bullet time del queso se lee bien con el horno de fondo, y el chat con las tres burbujas se ve limpio y legible.
- El audio pasó los tres chequeos a la primera y el render quedó muy por debajo del presupuesto.

## Qué mejorar (honesto)
- Duración vs. "sin silencios": el guion textual a +15 % dura 20,9 s de habla. Para llegar a 28-32 s se dejaron pausas de 0,45-1,0 s entre bloques (las llenan la música y la acción). Es un desvío de la regla de voz sin silencios. Lo correcto sería un guion un poco más largo.
- El gancho dura 3,35 s (no 2,5) porque la primera frase termina a los 2,96 s y el corte va atado a la voz.
- P2: la pantalla del celular del pizzero se ve chica ("8 vistas (ejemplo)" se lee poco); el brazo en primer plano es grande y en bloque. Conviene acercar la cámara o el celular.
- P3: la porción a veces queda cortada arriba del cuadro durante la órbita y los hilos de queso son rectos (sin caída blanda real). Los tonos de la bandeja quedan algo lavados por el contraluz violeta.
- P4: el cartel "PARA EL VIERNES" pasa cerca del pizarrón del fondo (el "$??.???" de fondo, no es el precio clave). La pared de arriba del local se ve gris lisa.
- P5: el giro hacia la puerta no tiene cuerpo visible del cliente; el primer plano lo dan las pilas de cajas.
- P6b: plano corto (1,1 s) y la moto queda detrás del marco de la puerta en parte del plano; el repartidor es bastante en bloque.
- Portada: horno de fondo y contraluz violeta bien, pero la porción levantada queda cortada a la derecha.
- Las burbujas del chat ("Hasta las 00:00", "Llega en 30 min") son texto textual del pedido; se agregó debajo "(horario y demora de ejemplo)".
- Choque de reglas: BLOQUE-BASE prohíbe whoosh en cambios de escena; el pedido los pide en cada movimiento de cámara. Se pusieron 7 whoosh suaves sobre los movimientos, siempre ≥ 0,25 s después de cada corte (nunca encima del corte).
- Portada con título: BLOQUE-BASE dice portada sin texto; el pedido pide "NUNCA SUBAS ESTO". Mandó el pedido.
- Filtro de 3 preguntas: la 3 (caso con nombre y cifra real) no se cumple del todo: todas las cifras son de ejemplo.
