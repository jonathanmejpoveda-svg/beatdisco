# Validación de escenario y residentes — avance, no cierre de paridad

**Método.** Chromium headless a 1280×800, teclado y ratón por Playwright, lectura de estado para dirigir/observar, sin escribir posiciones, salud, estados ni resultados. Algunas ejecuciones se solaparon y las capturas no miden rendimiento. La build se identifica por el commit archivado; los commits de documentación posteriores no cambian los resultados. `browser-smoke` usa simulación explícita, no reemplaza una campaña.

## Ciclo y sondeo

`tools/gap-observer.mjs` observa en cada `requestAnimationFrame` e identifica cada instancia por círculo/sala/id. Registra anuncio espacial, aparición/aviso, activación, retirada y desaparición con segundos de juego y de reloj desde la navegación. Ya no se combinan banderas de huecos distintos ni se depende de que el bucle de dirección vea el fotograma de retirada. El presupuesto de observación se amplía al encontrar un hueco según su duración configurada; no hay éxito por timeout. Se distingue ciclo completo, interrupción por muerte/cambio de sala, observación insuficiente y transición anómala o desaparición no explicada. Una anomalía requiere diagnóstico: un muestreo perdido no demuestra por sí mismo un error del motor. Los tests del observador cubren estas clasificaciones; el observador solo modifica su telemetría, no el juego.

**Build `fe4063a`, partida `campana-fe4063a-1.log`:** GAP-1, r2, centro (290,350), semiejes 125,39×91,51. Anuncio a **74,833 s** de juego (77,397 s de reloj), aparición/aviso 76,016 (78,597), activación 78,199 (80,763), retirada 87,816 (90,380), desaparición 88,316 (90,880). El tiempo de reloj es desde la navegación, no una fecha ni un cronómetro de precisión física. La observación depende de fotogramas; su granularidad y la carga del equipo afectan los instantes. La colisión de jugador se observó con control hacia el borde y sin sólido delante. Hubo 5 entradas/4 salidas enemigas y 4 entradas/3 salidas de proyectiles amistosos por continuidad círculo–rectángulo mientras activo; diferencias pueden incluir objetos no seguidos hasta su salida. No prueban una reacción física ni una trayectoria completa entre cuadros. En esta partida no se registró un cruce específico después de la desaparición; la partida `776f8db-1` posterior sí observó entrada controlada por teclado al área recuperada.

La partida `3e8262e-1` también registró por separado dos ciclos completos con anuncio, uno con colisión y observaciones de entidades; después terminó con derrota en r2. En `2f06aa1-1` GAP-1 registró aviso 216,743, activo 218,943, retirada 229,276 y desaparición 229,776 s; tras ello el bot llegó a IRA y perdió en r54. Ambas son builds anteriores y no se extrapolan a `fe4063a`.

**Build `776f8db`, `campana-776f8db-1.log`:** GAP-1 centro (1010,590), semiejes 112,24×99,29. Anuncio 45,349 s de juego / 48,041 de reloj; aparición 46,516 / 49,207; activación 48,716 / 51,407; retirada 57,665 / 60,357; desaparición 58,165 / 60,857. Colisión sin sólido delante y cuatro entradas/salidas de proyectiles amistosos y tres de enemigos muestreadas. Con teclado, el jugador reentró en la huella anterior sin otro hueco activo a 59,765 / 62,457, posición (1121,66;628,93). Tras esa observación murió durante la comprobación, antes de llegar al punto objetivo: salida 1, sin campaña completa. Es entrada observada, no prueba de que todas las rutas de salida sean seguras ni de causalidad de las entidades.

## Matriz de interacciones

| Caso | Prueba controlada / fuente | Partida normal | Límite |
|---|---|---|---|
| Jugador contra hueco | `stage-gaps.test.js`, K2 círculo–rectángulo, contacto estricto y expulsión | choque GAP-1 en `fe4063a-1` | No prueba todas las geometrías ni expulsión natural en cada borde. |
| Proyectil entra y sale | `projectile-contact.test.js`: no se trata como sólido | telemetría `fe4063a-1` | Observación discreta de objetos vivos, no causalidad. |
| Proyectil / sólido fino | barrido continuo `projectile-contact.test.js` | sin observación individual atribuida | Materiales, rebotes y destrucción originales pendientes. |
| Enemigo / hueco | `enemy-navigation.test.js`, consulta de sólidos sin pared de hueco | entradas/salidas muestreadas en `fe4063a-1` | No prueba reacción física específica ni ausencia de obstáculos entre cuadros. |
| Jefe aplaza anillo | `boss-corridor.test.js`, `cross-integration.test.js`, fuente `Eh` | no observado en jefe con hueco activo | Falta campaña natural del caso. |
| Zona y hueco | `scenario-interactions.test.js`, `du` permite solapamiento; daño de zona no consulta hueco | no observado el solapamiento | Posiciones de fixture artificiales; no supone que un jugador pueda permanecer ahí naturalmente. |
| Barrido y geometría | `scenario-interactions.test.js`; rama fuente `sr` usa distancia a segmento sin oclusión por sólido/hueco | barridos registrados, no pareja comparable con hueco | No cubre otros barridos del director ni sus planificadores. |
| Retirada / recuperación | `scenario-interactions.test.js`: tras retirada jugador cruza la zona | `776f8db-1`: centro vuelve al área tras desaparición con teclado; después muere | No es un cruce completo ni prueba seguridad de todas las salas. |
| Reinicio y recursos | `stage-gaps.test.js`, `cross-integration.test.js` (100 transiciones), `assets-lifecycle.test.js` | recarga de progreso/victoria de `fe4063a-2` | Sin medición física de fugas ni auditoría completa de memoria. |

## Campañas conservadas

- `08681aa-1`: dos ciclos y choque; tras siete residentes derrotados, derrota frente a IMITADOR en r87 (salida 1). No se alcanzó victoria; las entradas/salidas registradas no prueban causalidad.
- `776f8db-1`: ciclo completo, choque, entrada posterior a huella y derrota durante el intento de recuperación; salida 1.
- `fe4063a-2`: diez residentes, victoria modular y persistencia después de recargar, salida 0. No se observó hueco en esta partida, no usarla como campaña completa con huecos. Las diez capturas están en `fase-validacion/residentes-fe4063a-2/`. Bot con movimiento defensivo y puntería por ratón reales; no inyección.
- `fe4063a-1`: ciclo y choque natural con disparos y telemetría; después superó tres residentes, despejó CAJERO y la interacción de salida no produjo el HUB esperado. Terminó en aserción (salida 1). No se guardó estado suficiente tras la tecla para distinguir muerte tardía, sincronización o error de motor; no se etiqueta como victoria ni como derrota. `finishResident` añade diagnóstico y reintento con controles para ejecuciones posteriores.
- `012976c-1`: ciclo y choque, ocho residentes capturados y derrota legítima en sala r97 del círculo IX, salida 1; no se alcanzó victoria. Esta build es anterior al recorte de Lujuria. La causa concreta de la derrota no se ha aislado.
- `c4994e4-1` y `c4994e4-2`: derrotas en r40 y CAJERO respectivamente; la primera observó ciclo/choque, la segunda no realizó sondeo. `3e8262e-1` perdió en r2 y `2f06aa1-1` en r54. Se conservan logs y resultados sin inyección. El antiguo bot dejaba apuntando al hueco tras el disparo dirigido; esto es una limitación de automatización comprobada en código, no prueba de que causara cada derrota. La versión posterior reapunta mediante ratón y usa teclas defensivas.

## Correspondencia visual modular de círculos

Inspeccionadas las diez capturas completas `residentes-fe4063a-2/`, del recorrido real; no hay imágenes originales emparejadas en situación equivalente. Correspondencia observada en estas salas: ANDÉN/Limbo `limbo_floor_medallion`; MAGNETA/Lujuria recorte `lujuria_reference_floor`; BUFÉ/Gula `gula_floor_medallion`; CAJERO/Avaricia `avaricia_floor_medallion`; POGO/Ira `ira_floor_medallion`; OFICIANTE/Herejía `herejia_floor_medallion`; MATARIFE/Violencia `violencia_floor_medallion`; IMITADOR/Fraude `fraude_floor_medallion`; TRAIDOR/Traición `traicion_floor_medallion`; NÚCLEO `nucleo_floor_mandala`. Se aprecia terciopelo en Limbo, Lujuria, Avaricia y Herejía en esas capturas; los actores o señales tapan parcialmente centros. La pista de Lujuria usa imagen 554, recorte original (8,8,1114,688), tinte, 760 de ancho máximo y área mínima 520×340; el resto conserva sus propios umbrales y alfa. La profundidad respecto a actores se observa en las capturas, no se ha demostrado equivalencia de iluminación, transición, escala o posición con el original.

## Estados de residentes

`estados-fe4063a-2/<residente>/` recoge imágenes reales de estados detectados mediante muestreo, a resolución completa, con antes/después en el log. Las capturas de estado fueron convertidas de PNG a JPEG calidad 94 para contener tamaño; no sirven para comparación exacta de píxeles. **Estable** indica que el mismo estado se leyó antes y después de solicitar la captura, no garantiza instante exacto ni correspondencia con el original. `—` indica que no se registró estable, no ausencia del comportamiento. Para daño, el criterio es `hitFlash`, no se afirma que la imagen capture por separado impacto y partículas.

| Residente | Reposo | Preparación | Ataque | Daño | Fase | Derrota |
|---|---|---|---|---|---|---|
| ANDÉN | — | — | — | estable | — | estable |
| MAGNETA | — | — | — | estable | volley y berserk | estable |
| BUFÉ | estable | — | — | estable | volley y berserk | estable |
| CAJERO | — | — | estable | estable | volley y berserk | estable |
| POGO | estable | estable | — | estable | berserk | estable |
| OFICIANTE | estable | estable | — | estable | — | estable |
| MATARIFE | estable | estable | estable | estable | — | estable |
| IMITADOR | — | — | — | estable | — | estable |
| TRAIDOR | estable | — | — | estable | — | estable |
| NÚCLEO | estable | estable | estable | estable | volley y berserk | estable |

Los estados no estables pueden tener captura con otro estado al finalizar y no se cuentan como prueba. Faltan las contrapartes originales, capturas individualizadas de impacto/partículas y la comparación de fotogramas, duración, posición, efectos, señales y HUD. El movimiento nuevo usa oscilación procedural derivada de `DD_WORLD.drawBoss`, no una secuencia de fotogramas recuperada. Se mantienen los fallbacks por anclaje/revisión: no se afirman animaciones originales completas.

`npm run check`, 292 pruebas y `git diff --check` pasaron en `776f8db` (antes: 291 en `fe4063a`). `smoke-fe4063a.log` pasó escritorio/móvil con simulación donde indica. El HTML original conserva SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`.

## Campañas adicionales fijadas en `776f8db`

- `campana-776f8db-2.log`, salida 0: la generación de GAP-1 fue natural en r2; el bot dirigió entradas reales para comprobar el contacto y disparar, sin escribir estado. Anuncio a 191,964 s de juego / 194,397 s de reloj; aviso 193,130 / 195,563; activación 195,330 / 197,763; retirada 202,580 / 205,013; desaparición 203,080 / 205,513. Se observó choque sin sólido delante y contactos muestreados de enemigos y proyectiles, no causalidad física de estos últimos. La entrada posterior a la huella se registró a 256,994 / 259,427, sin otro hueco activo: no demuestra cruce completo. En **esa misma ejecución** se superaron los diez residentes y se conservó la victoria tras recarga. La navegación se dirigió para la prueba, por lo que no representa un recorrido exclusivamente espontáneo.
- `campana-776f8db-3.log`, salida 0: diez residentes y victoria conservada tras recarga, sin sondeo dirigido, pero sin ciclos observados. No satisface la condición de otra campaña completa con huecos.

La build ejecutable es `776f8db`; los commits posteriores solo conservan evidencia y documentación. En ese momento se disponía de una campaña completa de esta build con ciclo natural observado; las repeticiones posteriores figuran a continuación. Persisten los límites de comparaciones originales y fidelidad descritos arriba. Las salidas, derrotas anteriores y telemetría se conservan íntegramente. Las listas vacías tras recargar reflejan el reinicio del observador, no invalidan el ciclo registrado antes de la recarga.

### Repeticiones adicionales `776f8db-4` y `776f8db-5`

Ambas ejecutaron Chromium en paralelo, con generación natural y sondeo dirigido por teclado/ratón, sin escribir estado. Las dos terminaron con diez residentes derrotados, victoria persistente tras recarga y **salida 0**.

| Ejecución | Centro | Anuncio juego/reloj (s) | Aviso | Activo | Retirada | Desaparición |
|---|---|---|---|---|---|---|
| `776f8db-4` | (1070,230) | 43,765 / 46,705 | 44,932 / 47,872 | 47,132 / 50,072 | 58,631 / 61,571 | 59,148 / 62,088 |
| `776f8db-5` | (1010,710) | 118,079 / 120,993 | 119,245 / 122,177 | 121,445 / 124,377 | 130,061 / 132,993 | 130,561 / 133,493 |

Ambas registraron contacto dirigido sin sólido delante y ciclo completo. La retirada y desaparición no prueban por sí solas un cruce posterior; estas dos no solicitaron navegación de recuperación. Con `776f8db-2` son tres campañas completas de esta build con ciclos observados, aunque el bot prolongó deliberadamente r2 y orientó el sondeo: no equivalen a campañas sin intervención de prueba ni acreditan fidelidad completa. Los logs completos conservan eventos y límites del muestreo.

## Paridad visual y animaciones — fase posterior (abierta)

La auditoría y clasificación individual están en [`MATRIZ_PARIDAD_VISUAL.md`](../../MATRIZ_PARIDAD_VISUAL.md) y [`MATRIZ_RECURSOS_VISUALES.md`](../../MATRIZ_RECURSOS_VISUALES.md). `b2597cd` portó aura, sombra, halo, silueta de daño, tinte de fase, hielo y barra del wrapper original; `85f751e` ajustó el suavizado. `64b399a` evitó la segunda barra genérica cuando el residente ya tiene la propia. No se cambió la selección para forzar imágenes sin metadatos compatibles.

`tools/compare-boss-renderers.mjs` compara solo fixtures de dibujo 512×512 (siete estados por cada residente, un instante, mismo Image original, aros transcritos). En Chromium, los 70 fixtures posteriores al cambio dan cero píxeles distintos; no es campaña, no prueba movimiento continuo, efectos de armas o correspondencia de escenas. `fase-paridad-visual/{base-776f8db,despues}/` conserva resultados e imágenes PNG de daño. Las capturas de partidas y estados son JPEG recomprimidos con pérdida, no pruebas de píxel exacto.

`campana-f187e07.log` y `campana-85f751e.log`: cada una obtuvo ciclo de hueco generado naturalmente con sondeo dirigido, diez encuentros y victoria persistente sin escribir el estado; ambas salida 0. Las diez capturas y los muestreos con antes/después están separados por build. La segunda comprobó GAP-1: anuncio 55,836 / 58,084 s de juego/reloj, aviso 57,003 / 59,251, activo 59,203 / 61,451, retirada 67,386 / 69,634 y desaparición 67,886 / 70,134. El sondeo terminó con tres vidas. La campaña `85f751e` precede a la corrección de barra duplicada y por sí sola no valida la revisión posterior.

Persisten diferencias importantes en escenas, geometría, cámara y HUD; faltan contrapartes originales de los diez encuentros, tiempos de animación naturales equivalentes y efectos por ataque, así como la comprobación visual emparejada de medallones y entornos. **No se cierra la fase ni se declara paridad.**

**Regresión posterior a la corrección de barra:** `campana-c07ab9c.log`, Chromium 1280×800 con entradas reales y lectura sin escritura: ciclo natural GAP-1 en r2 (anuncio juego/reloj 23,254 / 25,574 s; aviso 24,421 / 26,741; activo 26,621 / 28,941; retirada 37,720 / 40,040; eliminado 38,220 / 40,540), contacto dirigido, diez residentes, victoria y persistencia tras recarga; salida 0. Hay diez capturas `residentes-c07ab9c/`. En ANDÉN se observó una sola barra en vez de las dos de `residentes-85f751e/`. El contacto y la victoria no validan fidelidad visual de escenas o transición animada.

`npm run check`, suite completa **298/298**, comparación aislada Chromium 70/70 y `git diff --check` pasaron con código ejecutable `c07ab9c`; los logs están en `fase-paridad-visual/`. El HTML original conserva SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`, idéntico a `main`.
