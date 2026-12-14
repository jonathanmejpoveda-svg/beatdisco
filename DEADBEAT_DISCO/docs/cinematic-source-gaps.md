# Cinemática original: alcance recuperado y dependencias pendientes

Fuente: `../index.html`, `dd-engine-v88`, sin modificaciones. La llegada modular
implementa únicamente el movimiento de jugador/cámara y el bloqueo de controles de
`floorDropAnim2.beginStairArrival` / `update` (skyfall e impact). El eje `(0,-1)`
para el descenso desde el refugio procede de la grieta `(1250,1463)`, normal
`(0,-1)`, y destino `(1250,925)`, **suponiendo que `ic()` no desplaza el punto
seguro**. El motor modular no ha recuperado `ic`, `js` ni `nc`; si la trayectoria
modular está obstruida, la llegada se rechaza explícitamente. La llegada directa
sin fase de bajada usa el eje de reserva de la fuente. No se afirma equivalencia
visual: faltan `drawLiftShaft`, `drawFloorWorldFX`, `drawAerialWorldFX`,
`drawScreenFX`, `playFloorDropSfx`, `floorDropAnim2.setWalkingPose` / `pAnim` y los callbacks de
`DMO_MUSIC.onStairStep`/`onStairDescentStart`. El descenso que precede a esta
llegada es el `DD_OPENING` ya existente, no el `beginPlunge` original.

## Secuencia CINE identificada, aún no portada

`NARR_onRunStart` dispara `intro_turno_001` al iniciar en el refugio si no se
ha visto y no existe progreso heredado. `cineCanPlay` exige juego activo, refugio,
sin pausa, modal, muerte, transición ni invasión. La secuencia tiene los planos:

| Plano | Duración en segundos |
|---|---:|
| 1.1_portada | 2.8 |
| 1.2_pista | 4.6 |
| 1.3_barra | 3.4 |
| 2.1_averia | 4.8 |
| 2.2_llamada | 3.0 |
| 2.3_tarjeta | 5.4 |
| 2.4_firma | 2.4 |
| 3.1_reaccion | 3.2 |
| 3.2_grietas | 3.2 |
| 3.3_acerca | 3.6 |
| 4_caida | hasta `fallDone`, `landedAt + .9`, o 13 s |
| 5_llegada | 2.4 |

Saltarla requiere mantener pulsado .6 s. `cineFinish` restaura posición, zoom,
entrada y bloqueo; al reproducirla restaura la posición guardada. No se ha
sustituido la secuencia por un simulacro: dependen, entre otras funciones no
portadas, de `introDressClub`, `drawFigurant`, `drawIntroCardStaged`,
`drawCoverArt`, `cineSub`, las señales `mcall` de `DMO_MUSIC` y del motor completo
`floorDropAnim2`. Las vistas y el orden de cámara no están integrados todavía.

## Disparadores de sacudida `pe` encontrados

- `6`: muerte de enemigo por arma/proyectil y colisión de impulso con enemigo;
  `6` más `Cs(.15)` en contacto de impulso con residente.
- `25` y `Cs(.3)`: muerte de residente (armas, proyectiles y daño porcentual).
- `25` y `Cs(.25)`: bomba `tp`; `8` y `Cs(.34)`: activación RAVE.
- `4` y `Cs(.1)`: subida de categoría de combo; `8` y `Cs(.2)`: nivel de
  progresión. `me=.09` puede activarse aleatoriamente con combo superior a 4.
- `12`: daño al jugador; `32.5`: muerte del jugador. Escudo absorbido no es
  daño al jugador. `5`: comienzo del disparo del láser del director.
- `10`: escudo de emergencia durante invasión del refugio.

Ya existían en la adaptación muerte ordinaria, muerte de residente y daño/muerte
del jugador. Se recuperaron ahora los impulsos `Cs(.22)` de aparición de
residente, `Cs(.25)` de berserk no final y `Cs(.2/.3)` de fases del Núcleo;
no se deben confundir con `pe`. Bomba, RAVE, combo/progresión, láser del director,
impulso y redada/escudo de emergencia carecen de sus funciones originales
`tp`, `vp`/activación RAVE, `Ep`/`yd`, la actualización del láser dentro de `Tf`, `Cr`
y `hub.invasion` completas en el modular, por lo que sus disparadores no se han
fingido. También faltan otros `Cs` originales asociados a armas, generadores,
minijefes, eventos especiales y la ruta secreta. El `Ts` (hit-stop) aún no está
integrado con el decaimiento de cámara: no se afirma paridad temporal.

## Recuperación parcial posterior (sin integración)

Los módulos `source-cine-original.js`, `source-cine-tick-original.js`,
`source-cine-drawing-original.js`, `source-floor-methods-original.js`,
`source-floor-audio-original.js` y `source-safe-point-original.js` contienen
los cuerpos originales extraídos con `tools/recover-cinematic-original.mjs`.
Incluyen los doce planos, sus helpers de dibujo, tick, `beginPlunge`,
`drawLiftShaft`, sonido y `ic`/colisiones. Exigen dependencias explícitas y no
están conectados al bucle ni al renderizador modular. Los recursos V5 del pad,
altavoz y portero se añadieron a la extracción de assets.

Las pruebas `tests/cinematic-original-recovery.test.js` ejecutan los doce planos
por separado y, después, el tick secuencial, pausa por documento oculto, salto,
sonido, colisión y comienzo de descenso **con dobles**, no en el juego. No
verifican fotogramas reales, interrupción con restauración de controles ni
punto de llegada del hub real. No son validación de paridad ni de la secuencia
jugable. Faltan la conexión real de `cineCanPlay`, `cinePlay`, `cineFinish`,
`NARR_onRunStart`, subtítulos, señales de música y guardado, cámara/jugador,
atlas y escenas a las APIs modulares; también el `update` y los demás métodos
`floorDropAnim2` de caída y dibujo, sus callbacks y el traslado de sus sólidos y
polígono de fuente a `Rs`/`tc`. `beginSkyfall` en el código fuente llama a la
llegada ya portada, pero aún debe comprobarse la continuidad de estado real.
Hasta completar esa integración no ejecutar la regresión completa de campaña ni
tratar esta extracción como cinematográfica terminada.

## Integración parcial posterior

El commit `c8a08c2` conecta `ic` al refugio y destino modular con adaptadores
para su geometría y props (que no son necesariamente idénticos al original), y
conecta los sonidos originales `stairArrival`/`arrival` y dibujo de suelo de la
llegada modular. Se verificó esa llegada en navegador, no `CINE` ni
`beginPlunge`; no se ha demostrado el punto final de la secuencia original.
