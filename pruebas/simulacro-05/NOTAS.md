# Simulacro 05 · «Este es Gonzalo» (Minecraft + realismo) · notas

Prueba interna, fuera de la cola de publicación (para el martes 8/12, 17:00, la programa Julián). Historia de ejemplo: Gonzalo, la ferretería y todas las cifras son inventadas y van marcadas como ejemplo.

## Entregables
- `reel.mp4`: 1080x1920, 30 fps, 49,17 s (1475 cuadros), H.264 en dos pasadas a 6,3 Mbps, AAC 256k a 48 kHz, +faststart.
- `portada.jpg`: Gonzalo con la llave inglesa frente a los cajoncitos rotulados, contraluz violeta, título «NADIE ENTRABA A SU FERRETERÍA».
- `caption.txt`: el texto exacto del pedido.
- `guion.md`: texto dicho, tabla de planos y filtro de 3 preguntas.
- `voz-recortada.wav`: −14,0 LUFS (de `voz-recortada-sin-normalizar.wav`).
- `CREDITOS.md`.
- Reutilizables:
  - `escenas3d/ferreteria` (ferreteria.js + README);
  - `personajes/gonzalo`, `papa-gonzalo`, `hermano-gonzalo` y `cliente-canilla`, cada uno con su README.
- Fila nueva en `GANCHOS.md`.

## Voz
- La voz de 62,4 s quedó en 49,16 s.
  - silencedetect −30 dB / 0,12 s y 35 cortes con fundido cruzado de 10 ms.
  - Sin atempo.
  - Huecos de 0,05 s entre palabras y 0,08 s entre frases, por debajo del máximo pedido de 0,08 / 0,12, para que entre en 50 s.
- Nueva medición sobre voz-recortada.wav con silencedetect −30 dB / 0,15 s: **0 silencios**.
- La transcripción se corrigió a la ortografía del texto: Tripicchio, grabe, guion, cero, Comentá.
- Subtítulos palabra por palabra, sincronizados con voz-recortada.wav.

## QC técnico del reel.mp4
- Duración: 49,17 s (ffprobe). Decodificación completa sin errores.
- Audio:
  - −13,9 LUFS integrados, pico −2,3 dBFS.
  - Ganancia estática + limitador, sin loudnorm dinámico.
  - Música 18 dB bajo la voz (RMS).
- `audio_check.py`:
  - 1) sin tonos sostenidos de más de 1 s;
  - 2) sin energía estacionaria por encima de 6 kHz;
  - 3) sin clics.
- Sonidos, todos cortos y con caída, sin whooshes ni pitidos:
  - cajoncito que se desliza;
  - giro de la llave;
  - 23 tornillos sincronizados con los impactos de la simulación (8,32–9,13 s);
  - 4 gotas sincronizadas con la física;
  - campanita (22,0 s);
  - pops de las píldoras;
  - golpes de los sellos;
  - ticker del contador;
  - 2 notificaciones;
  - ovación corta;
  - tecleo de FERRE.
- Render:
  - 13 min 12 s en total (Three.js headless en 9 tramos de 180 cuadros).
  - Después se volvieron a renderizar 2 tramos (36–48 s) por el arreglo del plano 8b.
- Revisión visual: un fotograma cada 0,5 s (99 cuadros) en hojas de contacto, todos revisados. Ver «Arreglos».

## Confirmaciones
- **ningún traspaso**:
  - el control automático `CHECK(t)` en los 1475 cuadros da 0 fallas: personaje contra mueble, personaje contra personaje, cámara dentro de mueble o personaje, y objeto dentro de objeto;
  - la cámara solo atraviesa el cajoncito del plano 1, la transición planificada.
- **ninguna cabeza tapando la acción**: `COVERAGE(t)` cada 0,5 s mide la parte del cuadro más cercana que el foco −0,35 m.
  - Todo ≤ 25 %, salvo 1,5 s (30 %): es la salida planificada de la cámara desde adentro del cajoncito; el frente del cajón ocupa el borde.
  - Objetos desenfocados de primer plano: máximo 1 % del cuadro.
- **pies apoyados en el piso**: `groundFix` apoya el punto más bajo de cada pierna en y=0 en cada cuadro, y la fase del paso va atada a la distancia recorrida (sin patinar).
- **mundo siempre completo y realista**:
  - ferretería entera en todos los planos (estanterías hasta el techo, cajoncitos rotulados, mangueras, cadenas, latas, persiana, vereda, casas);
  - sin fondos vacíos ni objetos flotando.

## Recorridos A* (grilla de 5 cm, margen 0,5 m desde el centro = radio 0,2 + 0,3)
- Maciel: de (1,15; 3,90) a (0,62; −2,55), 7,56 m. Entra por la persiana y rodea el mostrador por la derecha: (1,94; −0,71) → (1,96; −2,08).
- Tripicchio: de (0,55; 4,30) a (2,05; −0,45), 4,98 m. Se queda del lado del cliente.
- Empleado nuevo: de (2,25; −0,55) a (0,95; −2,60), 2,80 m. Rodea la punta del mostrador por (1,88; −2,28).

## Arreglos del control automático (antes del render final)
- La cámara del plano 1 arrancaba con el cajón dentro del estante (CHECK, 1,3–2,0 s): el inicio se corrió de z −0,30 a −0,20 y la salida se adelantó.
- Primer plano > 25 %:
  - Plano 1: Gonzalo pasa al lado del cliente y la caja registradora se corre a la punta del mostrador.
  - Plano 2: cámara más alta y abierta.
  - Plano 6b: la mira sigue la canilla.
  - Plano 7: sobre el hombro, más al costado (0,95 m) y más alto (1,95 m).
  - Plano 8b: la cámara entra al local.
- Revisión de los cuadros cada 0,5 s:
  - En el plano 8b los haces de luz, vistos de frente, lavaban la imagen y la fila no entraba en cuadro.
  - Se bajó el haz a 0,25 en ese plano y la fila se armó adentro, del mostrador hacia la puerta.
  - Se volvió a renderizar solo ese tramo.

## Qué mejora respecto del 04
- El bloom bajó y el posproceso se desaturó un poco: no quema los blancos.
- El «(ejemplo)» va debajo de cada cifra 3D, en el mismo plano del número, con sombra.
- El celular que graba va a un costado (sobre el hombro, nunca detrás de la nuca).
- Control de primer plano medido por cuadro, no a ojo.
- Física real:
  - tornillos con rebote y contacto entre ellos dentro del plato de la balanza;
  - gota con gravedad, corona y onda;
  - cajoncito sobre su riel.

## Pendiente o desvío
- No se usaron animaciones de Mixamo ni assets CC0 externos: todo el escenario y los personajes están hechos en código (ver CREDITOS.md).
- La fila de clientes del final está adentro del local, del mostrador hacia la puerta, y no en la vereda, para que entre en cuadro sin taparle la acción a Gonzalo.
