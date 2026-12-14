# Matriz de paridad visual de residentes — comparación parcial

**Estado: abierto.** La fuente obligatoria es el `index.html` original (SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`). El selector realmente usado es `dd-engine-v88` → `ddBossView` → `dd-world-24` → `resolveBossFrame`/`drawBoss`, no el `bossState` alternativo más antiguo. Fuentes y patrones individuales: [`evidence/escenas/FASE_COMBATE.md`](evidence/escenas/FASE_COMBATE.md).

## Qué se comparó

`tools/compare-boss-renderers.mjs` abre el original en Chromium; usa el **mismo objeto Image decodificado del original para ambos renderizadores**, no verifica la carga modular independiente. Dibuja sobre fondo idéntico de 512×512, posición, radio, anclaje, escala, orientación y tiempo iguales; sin cámara, sala ni motor de combate. Los aros que el wrapper original dibuja fuera de `DD_WORLD.drawBoss` se transcriben en el comparador. Son objetos de fixture **aislados**, no una partida ni inyección en juego. Siete casos: reposo, patrón de ataque, exposición/recuperación, destello de daño, fase berserk, congelación y derrota a 0,18 s; un solo instante por caso. No cubre preparación vs. ejecución real, movimiento, tiempos de transición, partículas de combate ni fases completas. Los dos PNG de daño por residente y los 70 resultados están en `evidence/escenas/fase-paridad-visual/{base-776f8db,despues}/`. `COMPARE_ASSERT_EXACT=1` comprueba píxeles en este navegador. Los resultados del después son iguales píxel a píxel en estos 70 fixtures, no una afirmación de paridad de juego.

El antes es la build `776f8db`, con suavizado inicial desactivado como en el renderizador modular; después es `85f751e`, que lo habilita localmente como el original. Los números siguientes son **píxeles distintos en el fixture de daño**, no una puntuación global ni medida de distancia visual de la escena.

| Residente | Recursos originales índices idle/attack/hit/death | Ataque elegido por wrapper | Píxeles daño antes → después | Estados modulares estables muestreados en `85f751e` | Clasificación |
|---|---|---|---:|---|---|
| ANDEN | 405/406/407/408 | ataque dedicado | 41755 → 0 | dano, fase-volley, fase-berserk, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| MAGNETA | 409/410/411/412 | ataque dedicado | 39352 → 0 | dano, fase-volley, fase-berserk, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| BUFE | 413/414/415/416 | ataque dedicado | 34703 → 0 | dano, reposo, fase-volley, ataque, fase-berserk, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| CAJERO | 417/418/419/420 | reposo transformado | 39353 → 0 | dano, preparacion, fase-volley, fase-berserk, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| POGO | 421/422/423/424 | ataque dedicado | 37805 → 0 | reposo, preparacion, ataque, dano, fase-volley, fase-berserk, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| OFICIANTE | 425/426/427/428 | reposo transformado | 40959 → 0 | dano, reposo, preparacion, fase-berserk, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| MATARIFE | 429/430/431/432 | reposo transformado | 38582 → 0 | reposo, preparacion, ataque, dano, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| IMITADOR | 433/434/435/436 | reposo transformado | 40144 → 0 | dano, reposo, preparacion, fase-volley, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| TRAIDOR | 437/438/439/440 | reposo transformado | 43447 → 0 | reposo, preparacion, ataque, dano, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |
| NUCLEO | 441/442/443/444 | reposo transformado | 45155 → 0 | reposo, preparacion, ataque, dano, fase-volley, fase-berserk, derrota | Coincidencia en fixture aislado; escena/animación original comparable pendiente |

## Auditoría de estados de la fuente

| Estado | Fuente original y estado modular | Evidencia / limitación |
|---|---|---|
| Reposo | diez imágenes idle con anclajes R03_JEFES; respiración `sin(t*2.1+x*.01)*.009` y paso si velocidad suavizada >12; congelación suspende pose | Fixture de reposo igual; marcha continua y posición real del original sin pareja. |
| Preparación | `pattern71` o barrido hace que el wrapper elija `attack`, incluso durante el aviso; señales de patrón aparte | Capturas reales cuando antes y después coinciden en la tabla; no prueban duración ni equivalencia temporal. |
| Ataque | misma selección durante patrón; cuatro imágenes con anclaje/revisión compatible, seis hacen fallback a idle con `tilt=.07`, escala 1,045×0,965 y desplazamiento -2×altura/190 | Fixture estático igual; proyectiles y secuencia completa no sincronizados. |
| Recuperación | `exposedT>0` fuera de ataque solicita hit, pero los diez hit carecen de anclaje/revisión compatibles y el wrapper vuelve al idle, con corrección procedural | Fixture aislado igual. Esto no significa que no existan los archivos hit. |
| Impacto/daño | `hitFlash` 0,12 s, inclinación/deformación y silueta `#fff3dd` con máximo 0,36; no selecciona por sí solo `hit` en el wrapper final | Fixture de daño igual; partículas específicas de impacto y tiempos en combate original pendientes. |
| Fase | halo rojo y tinte pulsantes si `berserk`; protecciones/exposición son aros; patrón de ataque depende del motor | Fixture de fase igual; thresholds, ataques y efectos de fase en juego no son equivalentes demostrados. |
| Derrota | wrapper intenta imagen death, las diez no tienen anclaje/revisión compatibles; idle cae, destella y se desvanece durante 1 s | Un instante controlado igual. No demuestra secuencia completa, partículas ni transición original. |
| Aparición y congelación | entrada 1,3 s, crecimiento y alfa; elipse de hielo; tres aros del suelo de entrada pertenecen a `ddBossFloorCues` | Hielo estático comparado; aros de entrada y temporización todavía sin pareja completa. |

La muestra estable significa solo mismo rótulo leído antes y después de pedir una captura; no garantiza el instante visual exacto. Rótulos ausentes no demuestran ausencia de estado. Los JPEG de campañas se recomprimieron con pérdida a resolución original: no sirven para comparación por píxel. El fixture no compara sincronización de IA, cámara, geometría, señales, HUD general ni efectos. El feedback de dados y los aros de entrada originales siguen pendientes.

## Escenarios y medallones — inspección modular y comparación pendiente

Las diez capturas modulares naturales `evidence/escenas/fase-paridad-visual/residentes-85f751e/` se inspeccionaron individualmente a 1280×800. Los centros pueden estar tapados por actores o avisos. No hay una pareja original sincronizada del mismo encuentro, por lo que ninguna fila implica fidelidad de iluminación, escala, profundidad ni disposición.

| Círculo / residente | Observación modular | Clasificación respecto al original |
|---|---|---|
| Limbo / ANDÉN | medallón azul y terciopelo; máquinas laterales | Comparación todavía no reproducible en jefe; escenas ordinarias históricas revelan diferencias importantes de HUD, geometría e iluminación. |
| Lujuria / MAGNETA | pista magenta recortada, terciopelo y pilares | Comparación todavía no reproducible. |
| Gula / BUFÉ | medallón naranja, avisos circulares; centro parcialmente cubierto | Comparación todavía no reproducible. |
| Avaricia / CAJERO | medallón dorado y terciopelo | Comparación todavía no reproducible. |
| Ira / POGO | medallón oscuro de anillos rojos; sin terciopelo visible | Comparación todavía no reproducible. |
| Herejía / OFICIANTE | medallón violeta, terciopelo y zonas | Comparación todavía no reproducible. |
| Violencia / MATARIFE | medallón verde, zonas parcialmente superpuestas | Comparación todavía no reproducible. |
| Fraude / IMITADOR | medallón azul y violeta; figura y centro superpuestos | Comparación todavía no reproducible. |
| Traición / TRAIDOR | medallón azul y rojo, zonas y planta | Comparación todavía no reproducible. |
| Núcleo / NÚCLEO | tablero, mandala central y corona parcialmente cubiertos por el residente | Comparación todavía no reproducible. |

Tras estas capturas se detectó una segunda barra genérica superpuesta a la propia barra del residente. `64b399a` elimina esa barra solo cuando el dibujo dedicado tuvo éxito; conserva la barra de reserva si falla. Las capturas `residentes-85f751e` son anteriores a esa corrección y se conservan como evidencia del defecto; las de la campaña posterior corresponden a `c07ab9c`.

En `residentes-c07ab9c/anden.jpg`, tomado en la regresión posterior, se observa una sola barra de residente; el PNG original de esa captura se convirtió a JPEG de calidad 80. La campaña completa `campana-c07ab9c.log` terminó con victoria persistente y ciclo de hueco, salida 0. Ello no cubre los emparejamientos originales pendientes ni prueba por sí solo la transición de animaciones.

## Actualización dinámica `ac8c452` — sigue abierta

El barrido del suelo se corrigió desde `ddBossFloorCues`/`wf`, no por semejanza: abanico y línea pulsante de aviso, haz exterior e interior y sus tiempos derivados del estado. Las nuevas capturas naturales de POGO, MATARIFE, TRAIDOR y NÚCLEO, y los límites antes/después, están en [`fase-dinamica`](evidence/escenas/fase-dinamica/) y su [informe](INFORME_PARIDAD_DINAMICA.md). Son **No comparable todavía** contra combate original: la sonda original no alcanzó ningún residente. Los 70 fixtures idénticos no suplen esa ausencia. Las clasificaciones de arriba se refieren exclusivamente a fixtures aislados; para cada residente y cada estado real solicitado la clasificación actual es **No comparable todavía**.

El menú y el refugio presentan **Diferencia importante** en composición general; las capturas de combate son partidas distintas, sin sincronización ni geometría equivalente, por lo que no permiten medir cada efecto. La sonda original sí registró hueco `warn` y `on` con estado estable alrededor de la captura y un Speaker en pantalla; `out` desapareció dentro del intervalo. Falta pareja modular controlada para una comparación dinámica. Condiciones y limitaciones de medallones permanecen en la tabla anterior.

## Diagnóstico de la nueva sonda

La fase de observación posterior produjo cuatro derrotas originales antes de alcanzar un residente. Los diez residentes y todos los estados de combate permanecen **No comparable todavía**. La campaña modular repetida sí completó hueco, colisión, diez encuentros y persistencia; no constituye referencia original. La sonda ahora atiende el modal de riesgo y apunta al jefe separado de `enemies`, pero su detección de recuperación, impacto visual, fase y muerte sigue incompleta y no validada en jefe natural. Véase la [ampliación del informe](INFORME_PARIDAD_DINAMICA.md#nueva-fase-diagnóstico-de-observación-del-original--parcial) y `evidence/escenas/fase-observacion-original/`.

## Acceso natural a ANDÉN — actualización posterior

Dos partidas originales por controles alcanzaron y derrotaron ANDÉN; no son replay idéntico. Hay un primer par real de **preparación `fan`** con ventanas de cuenta atrás solapadas ([original D](evidence/escenas/fase-acceso/original-D/boss_00_anden/preparacion.jpg), [modular](evidence/escenas/fase-acceso/modular-aviso/anden/preparacion.jpg)). Sprite/pose, halo y abanico discontinuo están presentes en ambos: **Coincidencia visual limitada** en tipo general, no identidad ni temporización. La composición de escena presenta **Diferencia importante**. Por cámara, ángulo, posición y ventanas distintas no se cuantifica tamaño/anclaje/opacidad ni se atribuye divergencia de orientación al renderer. Los demás estados de ANDÉN y todos los de los otros nueve residentes siguen **No comparable todavía**; véase la [nueva sección del informe](INFORME_PARIDAD_DINAMICA.md#acceso-al-primer-residente-original-y-primera-comparación-parcial).

## Fase dinámica 01 — ANDÉN, matriz de observaciones reales

Ver `INFORME_PARIDAD_DINAMICA.md` y `evidence/escenas/fase-anden-01/` para tiempos y lecturas. No se ha demostrado paridad del residente.

| Estado / capa | Original real | Modular real | Comparación y estado |
|---|---|---|---|
| Entrada | `original-eventos/aparicion.jpg`, cinemática activa | encuentro real, sin frame equivalente validado de entrada | Pendiente secuencia equivalente. |
| Reposo | `original/boss_00_anden/reposo-aparente.jpg`; lectura sin patrón, puede solaparse cinemática | `modular/anden/reposo.jpg`, chase sin patrón/flash | Parecido general no valida pose/timing. |
| Preparación `fan` | E histórico, `original-E/boss_00_anden/preparacion.jpg` | `modular/anden/preparacion.jpg` | `alineacion/{original,modular}.png`, recortes uniformes 440×480 unidades; figura, halo y aviso visibles, no fotogramas sincronizados. Diferente color/cobertura aparente del anillo, origen aún sin demostrar. |
| Emisión | `original-eventos/emision-burst.jpg` y `emision-spiral.jpg` con contadores | trazas de proyectiles y captura de preparación ANDÉN | No se tiene pareja de emisión `fan` sincronizada. |
| Recuperación | `fase-ranged_recuperacion-candidata.jpg`, patrón fan ya vacío y 5 disparos | `exposedT` durante daño tras fan; sin foto ANDÉN de recuperación aislada | Candidata solo; exposedT no accesible en original. |
| Daño / destello del jefe | HP baja 147→135,19; `dano-candidato.jpg` bajo cinemática, sin flash verificado | `modular/anden/dano.jpg`, hitFlash observado antes/después y figura clara | No existe pareja visual válida ni timing medible. La vida del jugador es otra magnitud. |
| Cambio de fase | `fase-volley.jpg`, `fase-berserk.jpg`, fases confirmadas por API | trazas modulares, sin captura equivalente de ANDÉN | Berserk original tiene brillo rojo; la transición no está caracterizada por secuencia. Tinte de pantalla en volley sin causa atribuida. |
| Derrota / partículas | `desaparicion_muerte-registro.jpg`, bossLog respalda derrota | `modular/anden/derrota.jpg`, efecto y mensaje | Fotogramas no sincronizados, no demuestran secuencia completa, caída o partículas equivalentes. |
| Escenario / composición | suelo, muebles, marco y HUD del original | suelo y muebles de escena modular adaptada | Diferencias visibles incluso tras alinear jefe; no se ocultan mediante recorte ni se atribuyen automáticamente a la cámara. |

La alineación separa conceptualmente cámara, figura, efectos y escenario, pero no extrae capas y no corrige diferencia alguna. No se abordó MAGNETA original porque esta matriz conserva estados críticos pendientes.

## Cierre solicitado de ANDÉN — actualización de matriz

Las rutas son relativas a `evidence/escenas/cierre-anden/`. Todas las comparaciones están limitadas por el orden de presentación del rAF; los recortes uniformes no aíslan capas ni sincronizan estados.

| Estado | Original | Modular | Diferencia, causa y corrección | Resultado |
|---|---|---|---|---|
| Impacto durante fan | `original-rafagas/frames/00064–00066.jpg`: HP baja y figura se aclara sin cinemática observada, vida del jugador intacta | `modular-rafagas/frames/00070–00072.jpg`: HP baja, hitFlash positivo | `parejas/impacto-fan-*`, mundo (1088,54;847,37) escala 0,7089 vs (906,50;546,22) escala 0,711111, warn 0,32 vs 0,3332. Orientación y tiempo exacto del flash distintos. Fuente fija flash normal 0,12 s, intensidad no medida en original; sin corrección. | Observado en ambos; igualdad de duración/intensidad pendiente. |
| Recuperación y retorno | `00135→00136→00154→00184`, burst→vacío→movimiento→ring | `00079→00080→00098→00124`, fan→exposición→reposo→burst | `parejas/recuperacion-candidata-*`: escalas 0,7/0,711111. Fuente usa pose procedural de idle + anillo de exposición, sin frame hit compatible; ataques diferentes y daño solapado. Sin corrección. | Secuencias observadas; equivalencia temporal exacta pendiente. |
| Inicio de derrota / fin | `00653→00654→00675`, jefe ausente y bossLog; `o.t` casi no avanza después | `00253→00254→00262→00275`, registro de muerte 0,0333→0,4666→ausente | `parejas/inicio-derrota-*`, escalas 0,835/0,711111; ancla original última posición viva. Figura/efecto/botín no aislados, edad original desconocida. La cola de profundidad modular difiere de original, oclusión no demostrada; sin corrección. | Derrotas confirmadas; secuencia comparable y oclusión pendientes. |
| Fan: líneas, halo y anillos | `Ch` y `ddBossRings` en HTML intacto | `drawBossTelegraph`, `drawBossRings`, `drawBossArt` | Tres rayos, arco naranja de progreso `r+8` y círculo cian pulsante `r+12` son capas distintas; se declara exposición también en aviso. La mira se fija al inicio. Código y pruebas coinciden para esas fórmulas; halo y composición requieren medición dinámica adicional. Sin corrección por intuición. | Causa de las dos capas identificada; diferencia completa no cerrada. |
| Fases / ataques posteriores | Evidencia anterior fase 01 y nueva secuencia burst→ring | Regresión real, con registros de fase | Sin pareja de transición de fase de edad visual equivalente. | Pendiente. |

**ANDÉN no validado todavía.** Ver diagnóstico y límites exactos en `INFORME_PARIDAD_DINAMICA.md`; no se abordó MAGNETA.
