# Matriz de recursos visuales y pendientes

Inventario de referencia: [`INVENTARIO_RECURSOS.md`](INVENTARIO_RECURSOS.md), `data/resource-inventory.json` y `data/source-resource-map.json`. Encontrar, extraer o conectar no significa observar, ni equivale a recuperar un efecto. El mapa estático registra 654 recursos íntegros y no resuelve todas las referencias dinámicas; `observedInGame:null` significa no evaluado.

## Diez familias de residentes

| Residente | Idle / ataque / impacto / derrota (índices originales) | Conexión y límite |
|---|---|---|
| ANDEN | 405/406/407/408 | Los cuatro extraídos y declarados; idle seleccionado, ataque dedicado, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| MAGNETA | 409/410/411/412 | Los cuatro extraídos y declarados; idle seleccionado, ataque dedicado, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| BUFE | 413/414/415/416 | Los cuatro extraídos y declarados; idle seleccionado, ataque dedicado, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| CAJERO | 417/418/419/420 | Los cuatro extraídos y declarados; idle seleccionado, ataque recurre a idle, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| POGO | 421/422/423/424 | Los cuatro extraídos y declarados; idle seleccionado, ataque dedicado, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| OFICIANTE | 425/426/427/428 | Los cuatro extraídos y declarados; idle seleccionado, ataque recurre a idle, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| MATARIFE | 429/430/431/432 | Los cuatro extraídos y declarados; idle seleccionado, ataque recurre a idle, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| IMITADOR | 433/434/435/436 | Los cuatro extraídos y declarados; idle seleccionado, ataque recurre a idle, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| TRAIDOR | 437/438/439/440 | Los cuatro extraídos y declarados; idle seleccionado, ataque recurre a idle, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |
| NUCLEO | 441/442/443/444 | Los cuatro extraídos y declarados; idle seleccionado, ataque recurre a idle, impacto y derrota recurren a idle por regla del original. Sin pareja de animación real. |

## Efectos y escenario

| Recurso/función | Situación demostrada | Pendiente |
|---|---|---|
| `proj_slug` 465, `proj_pellet` 467 | Conectados en `drawSourceProjectiles` para disparos amistosos | Parámetros, estelas y armas del original no comparados en escena. |
| `proj_cryo` 468, plasma 469, ricochet 470, lane 471, flame 472, rail 473, homing 474 | Identificados/extraídos, no conectados en manifiesto modular | Auditar selección y condiciones originales antes de integrar; no sustituir por slug y declarar paridad. |
| `vfx_muzzle_gold` 475, `vfx_muzzle_plasma` 476 | Identificados/extraídos, sin conexión modular | Correspondencia por arma y secuencia. |
| `vfx_impact_spark` 477, plasma 478, explosion 479 | Conectados a `drawSourceParticles`; selección alterna y umbral reproducen el dibujo fuente | Los eventos, intensidades y partículas por impacto/arma/derrota no están todos portados ni comparados. |
| Shockwave 480, fire 481, soul 482, lightning 483, smoke 484 | Identificados/extraídos, sin conexión modular | Auditar origen y condiciones; formas procedurales actuales no equivalen al recurso. |
| Halo, sombra, destello, tinte berserk, hielo, barra | Implementación procedural de `DD_WORLD.drawBoss`, comparación aislada exacta bajo condiciones descritas | Falta secuencia y escena real; el halo usa canvas cacheado por imagen mediante `WeakMap`. |
| Aros de aparición, feedback de dados, señales y efectos ambientales | Fuente localizada, integración parcial | Tiempos, capas y comparación natural en cada residente. |
| Diez medallones, Lujuria 554 y terciopelo | Integrados condicionalmente; diez capturas modulares naturales | Solo Limbo tiene comparación de sala original/modular no equivalente; falta emparejamiento por círculo, iluminación, escala, profundidad y transición. |

Los índices son de `window.__DD_IMAGES_R1`. Los activos sin conexión siguen disponibles entre los extraídos; no se declaran perdidos ni recuperados funcionalmente. Véanse las comparaciones y carencias individuales en `MATRIZ_PARIDAD_VISUAL.md`.

**Verificación de regresión:** `c07ab9c` pasó 298 pruebas y campaña real completa con persistencia; la generación, extracción o comparación aislada de los recursos no se confunde con validación de los efectos dentro del combate original.

## Actualización dinámica `ac8c452`

| Recurso / señal | Clasificación | Evidencia y límite |
|---|---|---|
| Abanico, línea pulsante y doble haz de barrido | No comparable todavía | Capas/ángulo transcritos de `ddBossFloorCues`/`wf`; tres pruebas de dibujo; capturas naturales de cuatro residentes en `fase-dinamica/barridos-repeticion`, sin pareja original. |
| Hueco | No comparable todavía | Capturas naturales originales `warn` y `on` con observación estable; `out` no estable. Falta pareja equivalente modular y medición de composición/tiempos. |
| Speaker | No comparable todavía | Captura natural original y presencia/ataque modular en campaña, no estados equivalentes emparejados. |
| Proyectiles y efectos 468–476, 480–484 | No recuperado | Archivos identificados y extraídos, pero su integración/selección funcional no se ha recuperado; no significa que se hayan perdido los archivos. |
| Menú y refugio | Diferencia importante | Comparación natural en `fase-dinamica/escenas`; composición, decoración e iluminación aún divergentes. |

La clasificación y los límites por estado y ensayo se detallan en [`INFORME_PARIDAD_DINAMICA.md`](INFORME_PARIDAD_DINAMICA.md).

## Observación original posterior

Ninguna familia de residente o efecto se reclasifica por las cuatro nuevas derrotas anteriores al jefe. Las capturas modulares de siete residentes y barridos de POGO/MATARIFE no tienen pareja original; siguen **No comparable todavía**. La integración funcional no demostrada de los recursos 468–476 y 480–484 continúa **No recuperado**. No se ha añadido ni sustituido ningún recurso visual en esta fase. Detalles y fallos conservados en [informe dinámico](INFORME_PARIDAD_DINAMICA.md#nueva-fase-diagnóstico-de-observación-del-original--parcial).

## Primera observación natural de ANDÉN

El aviso `fan` original/modular presenta en ambos sprite de ataque, halo y líneas discontinuas: **Coincidencia visual limitada** a presencia/tipo, sin verificación de identidad de píxel, escala ni tiempo. HUD/escenario completos presentan **Diferencia importante** en las capturas. El resto de efectos, estados y nueve residentes siguen **No comparable todavía**; los recursos no integrados 468–476 y 480–484 mantienen **No recuperado** funcional. Datos y ventanas temporales en [informe dinámico](INFORME_PARIDAD_DINAMICA.md#acceso-al-primer-residente-original-y-primera-comparación-parcial).

### Observación dinámica de ANDÉN — fase 01

El par natural de aviso normalizado en `evidence/escenas/fase-anden-01/alineacion/` muestra figura de la misma familia y el recurso central de pista en ambos motores. No demuestra igualdad de anclajes, composición, animación, halo ni escala intrínseca del recurso: cámara y posición fueron normalizadas sin deformación, pero los fotogramas son asíncronos y el escenario permanece detrás. Se observan distintos muebles y tratamiento aparente del anillo. No se sustituye ningún recurso ni se afirma paridad; ver tabla de estados y pendientes en `MATRIZ_PARIDAD_VISUAL.md`.

### Cierre ANDÉN: recuperación y muerte

La fuente `DD_WORLD.resolveBossFrame` exige anclajes y revisión compatibles con `boss_00_anden_idle` para usar otro estado. El inventario extraído sí contiene `boss_00_anden_hit` y `boss_00_anden_death`, pero esas entradas no tienen los anclajes/revisión necesarios: en esta ruta se usa `idle` y se aplica recuperación o caída procedural más halo, flash y otras capas. Esto es un diagnóstico de selección de recursos, no una afirmación de que las capas o su temporalidad ya sean equivalentes. Las parejas y limitaciones están en `evidence/escenas/cierre-anden/parejas/` y la matriz dinámica.
