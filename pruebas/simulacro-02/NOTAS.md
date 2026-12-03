# Simulacro 02 · pizzería realista (modo cine 3D) · NOTAS

Prueba interna. No va a la cola de publicación ni a GANCHOS.md.

## Entregables
| Archivo | Estado |
|---|---|
| reel.mp4 | 1080x1920, 30/1, 26.000 s, 780 cuadros |
| portada.jpg | 1080x1920, «NUNCA SUBAS ESTO», porción levantada con hilos de queso, horno a leña, contraluz violeta |
| caption.txt | texto literal de la voz |
| guion.md | tabla de voz, planos P1-P7, filtro de 3 preguntas, cifras con "(ejemplo)" |
| voz-recortada.wav | voz.mp3 recortada, sin atempo |
| _work/ | temporales (ignorados por .gitignore: `_work/`) |

## QC técnico del reel.mp4
- ffprobe: H.264 1080x1920, 30/1, video 5,997 Mbps (dos pasadas a 6 Mbps), AAC 259,7 kbps a 48 kHz, +faststart, 26,000 s.
- Tamaño: 20.365.892 bytes (19,4 MB, límite 45 MB).
- Decodificación completa (`ffmpeg -f null`): sin errores.
- ebur128: −14,0 LUFS integrado, LRA 1,6 LU, pico real −2,8 dBFS.

## Voz
- Fuente: voz.mp3 provista (no se generó otra).
- Recortada: 25,921 s, 29 cortes, crossfade de 10 ms equal-power, sin atempo.
- Huecos: 0,055 s entre palabras y 0,085 s entre frases (límites 0,08 / 0,12).
- silencedetect −30 dB / 0,15 s sobre voz-recortada.wav: 0 silencios.
- Colas: cada corte medido a ≤ −52 dBFS en su cola, ninguna palabra mordida.
- Nivel: +1,75 dB fijos y limitador 0,891, da −14,1 LUFS y pico −0,8 dBFS.
- Música: RMS 18,0 dB por debajo de la voz (ganancia −14,0 dB). Mezcla final: −14,0 LUFS.
- Audio check (`_work/audio-check.txt`):
  1) tono sostenido: tramo estable más largo 0,50 s a 96 Hz, OK (sin tonos continuos);
  2) energía > 6 kHz fuera de la voz: 11 bloques sin voz, sin tramo estacionario, OK;
  3) clics en el arranque y en los 8 cortes de plano: ninguno, OK.
  Nota: el check 2 se cayó la primera vez porque el umbral de voz era −45 dB y, con la voz recortada, no quedaban bloques "sin voz". Se pasó al mismo umbral del recorte (−30 dB).

## Planos (cortes en s)
P1 0-3,20 gancho primera persona · P2 3,20-5,17 foto quieta · P3 5,17-7,58 bullet time del queso · P4 7,58-12,67 vidriera · P5a 12,67-16,12 pizarrón primera persona · P5b 16,12-17,20 precio · P6a 17,20-21,05 celular · P6b 21,05-22,18 moto · P7 22,18-26,0 cierre.

## Cuadros revisados a tamaño completo
- Uno por plano: 1,5 · 4,5 · 6,6 · 10,5 · 14,9 · 16,7 · 19,9 · 21,6 · 24,5.
- 10 al azar (semilla 202): 19,82 · 16,73 · 10,62 · 5,14 · 17,56 · 25,15 · 11,10 · 22,08 · 0,94 · 13,70.
- Defectos encontrados en la revisión y corregidos antes de entregar:
  1. P4 (10,2-10,6 s): un peatón cruzaba pegado a la cámara y tapaba el 70 % del cuadro y el primer cartel. Se sacó el peatón de P4 (sigue en P6b) y se re-renderizó ese tramo.
  2. P3 y portada: los hilos de queso cortados quedaban tirados en zigzag sobre el plato. Ahora, al cortarse, cada mitad se retrae a su borde (arreglado en escenas3d/pizzeria/pizzeria.js, sirve para las próximas). Se re-renderizó P3 y la portada pasó a t = 6,3 s, con los hilos todavía estirados.
- Primera persona:
  - Brazos y manos: en P1 las dos manos sostienen la caja. En P5a/P5b la mano derecha señala el pizarrón y la izquierda queda baja. En P6a solo la izquierda sostiene el celular.
  - Cuerpo y pies: la mirada abajo en P5a (14,55-15,95 s) muestra piernas, jean y zapatillas apoyadas en el piso (cuadro 13,70 y 14,9).
  - No se ve cuello cortado: el hueso Neck está oculto y los brazos están afinados al 68 %.

## Control de palabras
Búsqueda con la lista de palabras prohibidas de la regla de marca (grep -riE, sin distinguir mayúsculas) sobre todos los .md y .txt de pruebas/simulacro-02 y escenas3d, y sobre los textos de pantalla (cadenas de index.html y scene.js): 0 coincidencias.

## Assets (todos CC0, sin cuentas ni logins)
En escenas3d/assets/, cada uno en su carpeta con CREDITOS.md. Total 16 MB, ningún archivo de más de 20 MB.
- Poly Haven: HDRI warm_restaurant_night 1K.
- ambientCG: Tiles107, Metal011, Cardboard002, Bricks105, Asphalt031 (1K PBR).
- Kenney: Animated Characters Protagonists (personajes y animaciones) y Smoke Particles (vapor).
- Mixamo no se usó: pide iniciar sesión con cuenta de Adobe.
- Quaternius no se usó: su descarga pasa por el flujo de pago/donación de itch.io.
- No apareció ninguna moto CC0 en glTF en esas fuentes, así que la moto es procedural (makeMotoV2).

## Render
- Completo: 410 s (6 min 50 s), 780 cuadros en 6 tandas de 150, puerto 9081.
- Re-render de correcciones: P3 (cuadros 150-300) 88 s y P4 (300-450) unos 90 s.
- Total de máquina: unos 10 min, dentro del límite de 15.

## 01 vs 02 (honesto)
Mejor en 02:
- Materiales PBR reales: baldosas con junta sucia, ladrillo, metal cepillado, cartón y asfalto mojado.
- Iluminación por HDRI de restaurante.
- Vapor con sprites en vez de esferas.
- Personas con esqueleto, animación y dedos; primera persona con cuerpo, manos y pies.
- Queso con física: se estira, cede, se corta y se retrae.
- Carteles 3D dentro de la escena en vez de placas planas.
- Utilería del local: calendario, cartel de pedidos, latas, póster, servilletero.
- Voz más ajustada: 0 silencios.

Sigue flojo:
- Los personajes Kenney son de estilo caricatura (cabeza grande, manos tipo mitón) y chocan con el entorno realista. Es el límite más visible.
- P2: el fondo es el piso y la tarjeta queda en parte detrás del celular.
- La tarjeta de P6a aparece recién a 17,62 s.
- P6b dura 1,13 s, corto.
- El cierre arranca a 22,18 s, en medio de la pregunta (después de "así").
- Las sombras sobre el vidrio son planos de contacto suaves.
- Las tarjetas son cajas con texto en la cara, no texto extruido.
- P4 quedó sin peatones.

## Desvíos
- Respecto de BLOQUE-BASE, por pedido de este simulacro: voseo, whooshes en cambios de plano, portada con texto y 26 s de duración.
- La mirada a los pies está en P5a (14,55-15,95 s), no en P5b.
- La portada usa t = 6,3 s (antes 6,95) por el arreglo del queso.
- P4 sin peatón.
- No hubo commit ni push. Nada se tocó fuera de pruebas/simulacro-02 y escenas3d.
