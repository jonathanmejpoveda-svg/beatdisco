# Informe de paridad visual dinámica — avance, no cierre

## Alcance y método

Referencia obligatoria: `../index.html`, SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. Chromium a 1280×800, controles reales, sin escribir estado de juego. Las herramientas consultan observaciones de solo lectura. La campaña modular probada ejecutó el código visual `ac8c452`; las herramientas posteriores de observación no modifican el motor. Capturas JPEG son evidencia visual, no comparación numérica exacta. Los logs completos y rutas relativas siguientes están en [`evidence/escenas/fase-dinamica/`](evidence/escenas/fase-dinamica/).

Para barridos modulares se registran el estado y reloj inmediatamente antes y después de `screenshot`: el fotograma está dentro del intervalo, no necesariamente en un extremo. La campaña completa recogió aviso y ejecución estables de POGO, MATARIFE, TRAIDOR y NÚCLEO; intervalos de juego entre 0,050 y 0,100 s, dependiendo de la captura. `barridos-repeticion/{pogo,matarife,traidor,nucleo}/{aviso,ejecucion}.jpg` y las líneas «captura dinámica barrido» del log contienen valores exactos de tiempo, ángulo, dirección y límites. No hay sincronización con el original. La campaña sin sondeo produjo también capturas de POGO, pero terminó en derrota.

La sonda original por controles recorrió r0, r1, r4, r7, r9 y r10; terminó por límite temporal sin alcanzar jefe (`original-repeticion.log`). La salida 0 solo significa que terminó el instrumento: **no** victoria ni comparación completa. Capturó el mismo hueco en aviso (143,637–143,853 s de juego) y activo (146,586–146,870 s), con estado estable antes/después; su captura `out` perdió el hueco dentro de 156,901–157,151 s, por lo que no se certifica su estado exacto. También registró Speaker en r7, con observaciones antes/después. Las capturas son `original-repeticion/hueco-{warn,on,out}.jpg` y `speaker.jpg`; no tienen parejas modulares equivalentes. Una sonda anterior murió en r5 (`original.log`).

Las escenas `escenas/{menu,hub}-{original,modular}.jpg` y `combate/{original,modular}-{combate,ataque}.jpg` proceden de entradas reales, pero las de combate son habitaciones distintas (original r1, modular r2), con cámaras, tiempos y poblaciones distintos. No sirven para medir diferencias por píxel ni para atribuir una diferencia local a una única causa. Las capturas anteriores de los diez residentes y medallones modulares están en `evidence/escenas/fase-paridad-visual/residentes-c07ab9c/`; no tienen pareja original. Los 70 fixtures aislados idénticos de `fase-paridad-visual/despues/resultados.json` usan imágenes compartidas y estado artificial de dibujo fuera de partida: no demuestran secuencias ni integración en combate.

## Clasificación por residente y estado real

Columnas en orden: reposo, preparación, ejecución, recuperación, impacto/daño, cambio de fase y derrota. **NC = No comparable todavía**: no se observó la secuencia correspondiente del original en un combate equivalente. La tabla no significa que el estado modular no exista.

| Residente | Reposo | Preparación | Ejecución | Recuperación | Impacto/daño | Fase | Derrota |
|---|---|---|---|---|---|---|---|
| ANDÉN | NC | NC | NC | NC | NC | NC | NC |
| MAGNETA | NC | NC | NC | NC | NC | NC | NC |
| BUFÉ | NC | NC | NC | NC | NC | NC | NC |
| CAJERO | NC | NC | NC | NC | NC | NC | NC |
| POGO | NC | NC | NC | NC | NC | NC | NC |
| OFICIANTE | NC | NC | NC | NC | NC | NC | NC |
| MATARIFE | NC | NC | NC | NC | NC | NC | NC |
| IMITADOR | NC | NC | NC | NC | NC | NC | NC |
| TRAIDOR | NC | NC | NC | NC | NC | NC | NC |
| NÚCLEO | NC | NC | NC | NC | NC | NC | NC |

Los estados observados solo en modular y los índices fuente por residente constan en [`MATRIZ_PARIDAD_VISUAL.md`](MATRIZ_PARIDAD_VISUAL.md). Un frame aislado idéntico no se reclasifica como coincidencia dinámica.

## Efectos y escenarios

| Elemento | Clasificación | Resultado / pendiente concreto |
|---|---|---|
| Menú | Diferencia importante | En las capturas naturales difieren composición y escala generales; falta reconstrucción fiel de todas las capas. |
| Refugio | Diferencia importante | Divergen decoración, material/iluminación y composición; no extrapolar una diferencia de cámara a una medición geométrica exacta. |
| Habitaciones de combate | No comparable todavía | Geometría y cámaras de las dos capturas difieren; contrastar las mismas salas y semillas antes de medir escala, profundidad y capas. |
| ANDÉN y otros residentes | No comparable todavía | Los diez se recorrieron en modular, ninguno en la sonda original; falta pareja real para todos los estados. |
| Halo, destello, fases, aparición/desaparición | No comparable todavía | Fixtures de dibujo aislados son idénticos bajo sus condiciones; duración, anclaje de cámara, orden y transición en combate real no están emparejados. |
| Barrido: aviso y haz | No comparable todavía | Se corrigieron capas, alpha, geometría y pulsación a partir del código original; cuatro secuencias naturales modulares sin pareja original. |
| Proyectiles, impactos, explosiones, partículas, áreas | No comparable todavía | Faltan parejas de eventos reales y medición de duración, posición, escala, opacidad y sincronización. Recursos descritos abajo. |
| Recursos de proyectiles 468–474, destellos 475–476 y efectos 480–484 | No recuperado | Extraídos e identificados, pero no integrados funcionalmente en modular; no se trata de archivos perdidos. |
| Huecos y Speaker | No comparable todavía | Se observó el original; faltan muestras modulares equivalentes con el mismo estado y márgenes. El `out` original no quedó estable. |
| Medallones | No comparable todavía | Reglas fuente y adaptación documentadas en ambas matrices; diez observados en modular, sin habitaciones originales equivalentes por círculo. Persisten dudas de geometría, luz, capas, profundidad y aparición/desaparición. |

**Coincidencia visual** y **Diferencia menor**: ninguna declarada para secuencias reales comparables. Los fixtures de sprite son una coincidencia local aislada, no una clasificación de la escena.

## Cambio y regresión

`e90bbee` integra el barrido del original sin modificar la mecánica; `913b7dd` cubre aviso, ejecución y ausencia mediante tres pruebas de dibujo. `npm run check`, **301/301 pruebas**, `git diff --check` y hash del original pasaron en `ac8c452`; los mocks no prueban juego equivalente. Ver `check-ac8c452.log` y `tests-ac8c452.log`.

* `campana-ac8c452-repeticion.log`: controles reales, ciclo `GAP-1` completo, colisión, diez residentes, victoria modular persistente tras recarga, salida 0. La telemetría final vacía de huecos es posterior a la recarga; el ciclo anterior está conservado en el mismo log.
* `campana-ac8c452.log`: sondeo agotó plazo sin observar hueco ni choque, salida 1; no es éxito.
* `campana-ac8c452-sin-sondeo.log`: derrota en r54, salida 1; no es victoria pese a capturas útiles.
* En la campaña completa hubo combate, HUD, transiciones y trazas de animación modulares, pero esto no valida su equivalencia visual con el original. Sondeos originales no alcanzaron residentes.

## Trabajo pendiente para cerrar

Conseguir por entradas reales las diez secuencias originales y modulares con observaciones temporales comparables, incluyendo recuperación, impacto, fase y derrota; emparejar salas, cámara, medallones, huecos y Speaker; medir efectos y reconstruir lo que la evidencia demuestre faltante. Integrar recursos pendientes solo al confirmar su selección fuente. Repetir pruebas y campaña tras cambios. Hasta entonces no se declara paridad ni cierre.
