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

---

# Nueva fase: diagnóstico de observación del original — parcial

**Estado: abierto.** Inicio Git `d25704c5d2bfd074d44d4616812e925071528e0f`; último commit de código/sonda probado `d83864c4cc48b6f1b0ea3957e45541b4574da3f6`. El SHA-256 del HTML original tanto al inicio como al final es `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. Los commits de evidencia y documentación posteriores se identifican con `git log --oneline d25704c..HEAD`; el propio commit documental no puede contener su hash final sin autorreferencia.

## Causa y diagnóstico

* **Automatización — diálogo real:** el original puede mostrar el modal de riesgo al entrar en una sala nueva. Mientras está abierto (`riskModal`), no se inicia normalmente la oleada: la sonda anterior no lo atendía. En el nuevo intento 4 se **observó** el modal en r5 y se eligió «Ronda normal» con el botón real. El bloqueo anterior en r10 es compatible con este mecanismo, pero no se registró el modal en ese intento, por lo que no se puede afirmar que fuese su causa concreta.
* **Automatización — objetivo:** `DMO.observe().enemies` no incluye al jefe: vive en `o.boss`/`__DD_BRIDGE.getSnapshot().boss`. Antes solo se apuntaba a la lista de enemigos, de modo que, aun llegando al jefe, no se le atacaría cuando no hubiera acompañantes. Corregido para apuntar al jefe visible mediante ratón; aún no se ha validado en un encuentro real original.
* **Automatización — ruta y supervivencia:** se añadieron búsqueda hacia salas no visitadas a través de nodos despejados y uso legítimo de Q, esquiva y boost. No garantizan atravesar obstáculos ni supervivencia. En los cuatro intentos actuales hubo derrota natural antes del residente; no fue un fallo de selector ni se ha probado que el juego no pueda hacer aparecer jefes.
* **Comportamiento original:** los residentes aparecen después de la oleada de las salas locales 10; el núcleo corresponde a la sala 100. `Zo` anuncia el jefe pendiente y la intermisión precede a su aparición; entrar en una sala de otra numeración no equivale a alcanzar un residente. No se ha usado `DMO.explore.debug`, ni `DMO.rogue.debug`, ni alterado progreso o estados.
* **Instrumentación:** `DD_WORLD` está congelado; el wrapper original `ddBossView` usa `pattern71`, `phase`, `exposedT`, `hitFlash` y `_ddaDead`, pero las API públicas de solo lectura no exponen todos esos campos. `DMO.circles.pattern()` y `DMO.observe().sweep` permiten detectar aviso/ejecución cuando son visibles; snapshot permite presencia y variación de HP. La nueva clasificación etiqueta «reposo-aparente» y «daño-observado», no confunde caída de HP con captura del destello ni desaparición con victoria. **Faltan detección fiable de recuperación, impacto visual, fase real y muerte**; el detector tampoco se ha validado frente a ningún jefe natural.
* **Sincronización/Chromium:** sondeo aproximado de 180 ms más el coste variable de capturas y otras operaciones; se guarda reloj y observación antes/después, no una instantánea de frame exacto. Estados transitorios pueden perderse o cambiar durante la captura. `stable:false` no se considera muestra del estado. Ninguno de los intentos actuales quedó bloqueado por timeout de Chromium: terminaron en derrota. La limitación temporal de la sonda previa en r10 tampoco prueba por sí sola error de Chromium.

## Ensayos actuales

Evidencia: [`evidence/escenas/fase-observacion-original/`](evidence/escenas/fase-observacion-original/).

| Ensayo original | Resultado real | Residente / capturas |
|---|---|---|
| `original-1` | Derrota r5, salida 1 | Ninguno; Speaker. |
| `original-2` | Derrota r7, salida 1 | Ninguno; Speaker y estados de hueco. |
| `original-3` | Derrota r4, salida 1 | Ninguno. |
| `original-4` | Derrota r5, salida 1; modal de riesgo atendido | Ninguno; Speaker y estados de hueco. |

Los registros `resumen.json`, capturas y logs guardan los intentos fallidos. Ninguno equivale a un ensayo individual de residente. Se conservan las capturas modulares naturales de siete residentes hasta MATARIFE en `modular-estados/`, y barridos de POGO y MATARIFE en `modular-barridos/`; sus observaciones antes/después están en `modular.log`. Esta primera campaña modular completó el ciclo de hueco y la colisión, pero terminó en derrota tras MATARIFE antes de la transición (salida 1).

`modular-repeticion.log` ejecutó entradas reales sin escritura de estado: `GAP-1` aviso/activo/salida/retirada, colisión, diez residentes, victoria persistida tras recarga y salida 0. No produjo pares originales ni valida fidelidad visual. El texto «original parcial» del log es un nombre histórico de la implementación modular, **no** evidencia de que se ejecutara el original.

Para ANDÉN, MAGNETA, BUFÉ, CAJERO, POGO, OFICIANTE, MATARIFE, IMITADOR, TRAIDOR y NÚCLEO, reposo, preparación, ataque, impacto, daño, cambio de fase y derrota siguen **No comparable todavía** en juego original/modular. Las comparaciones del barrido, sprites, pose, halo, destellos, proyectiles, partículas, anclajes, duración y sincronización no se han podido efectuar con parejas reales. No se ha corregido ningún elemento visual adicional: no hay evidencia nueva que permita justificarlo. Las imágenes controladas de la fase anterior siguen siendo fixtures aislados, no sustitutos de estas referencias.

## Cambios y validación

* `tools/original-real-probe.mjs`: modal, selección de objetivo, registro de HUD y cinematografía, muestras antes/después, ruta y controles ordinarios; devuelve salida 1 ante observación incompleta, derrota o timeout.
* `tools/original-observer.mjs`: clasificación conservadora y búsqueda de puerta sobre datos de solo lectura.
* `tests/original-observer.test.js`: cuatro pruebas aisladas; no prueban que la sonda haya llegado a un residente.
* Implementación `0cbce3d`, `d186ac8`, `d83864c`; pruebas `521e11c`, `e2640f3`; evidencia y matrices/informe en commits separados posteriores.
* `npm run check`, **305/305** pruebas y `git diff --check` pasaron en `d83864c`; logs `check-definitivo.log` y `tests-definitivo.log`. El motor visual no se modificó durante esta fase. El árbol y SHA final se verifican también después de los commits documentales.

Siguiente paso: mejorar navegación y supervivencia con controles legítimos, registrar los diez encuentros originales, instrumentar de forma no invasiva los estados que faltan y emparejarlos con capturas modulares por tiempo/estado. Hasta entonces no hay paridad dinámica ni cierre.

---

# Acceso al primer residente original y primera comparación parcial

**Estado: avance parcial; no paridad dinámica.** Inicio Git `de97ecbb71613de30cfbb752fb3e839384f83d2f`; código/herramientas verificadas en `1cf480b6682815403604f2ece0b63930458ca9ca`. SHA-256 del HTML original, tanto inicial como final: `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. Los commits de implementación/pruebas se listan con `git log --oneline de97ecb..1cf480b`; evidencia y documentación se agregan después en commits separados (el hash documental final no puede estar dentro de su propio contenido).

## Diagnóstico de las cuatro derrotas anteriores

Las trazas completas son `fase-observacion-original/original-{1,2,3,4}.log`; no registraban cada entrada, posición de peligros ni `damageByCause`. **No es posible atribuir retroactivamente golpes concretos, enemigo causante ni movimiento fatal.** Datos observados:

| Intento anterior | Momento de derrota | Enemigos/recursos registrados | Interpretación limitada |
|---|---|---|---|
| 1 | r5, reloj de página 84,729 s | 20 enemigos vivos; Speaker y mini observados previamente; 3 bombas y 3 boosts sin gastar | El controlador no gestionaba recursos en esa versión; no demuestra qué causó cada golpe. |
| 2 | r7, 115,766 s | 23 enemigos vivos; bombas agotadas, 3 boosts restantes; Speaker y huecos observados | La densidad y consumo anticipado de bombas son riesgos posibles, no causalidad de los golpes. |
| 3 | r4, 79,733 s | 19 enemigos vivos; bombas agotadas, 2 boosts restantes | Derrota durante oleada; los logs no permiten reconstruir el movimiento o tipo de daño. |
| 4 | r5, 210,379 s | 1 enemigo vivo; bombas y boosts agotados; modal de riesgo atendido | Pudo influir el combate prolongado y el agotamiento de recursos; no se identificó el golpe. |

El modal de riesgo **sí se confirmó** en el intento 4 y el botón permitió iniciar la oleada. El puntero separado del jefe se había corregido, pero no se había validado. Análisis estático y nuevas trazas revelaron además que el original desactiva el disparo en `pointerleave`: mantener el botón pulsado mientras el puntero atraviesa elementos superpuestos puede dejar el controlador creyendo que dispara. El intento nuevo A registró solo **2 disparos, 0 impactos**, frente a cuatro daños (tres por láser y uno por contacto); no demuestra que esa misma causa ocurriera en los cuatro intentos históricos. El antiguo controlador tampoco evaluaba el láser y elegía movimiento por pasos locales sin ruta ante obstáculos. La dificultad real y el azar también influyen; no se atribuyen todas las derrotas exclusivamente a la instrumentación.

## Controlador, entradas e intentos acotados

Las partidas usan únicamente teclado/ratón y botones de interfaz, con lecturas de `DMO.observe`, estadísticas acumuladas y puente del juego; no escriben vida, coordenadas, progreso ni estados. `tools/original-controller.mjs` puntúa ocho direcciones frente a polígono, obstáculos visibles, enemigos, proyectiles previstos, zonas, huecos, avisos y láser; escoge objetivos visibles, usa recursos según riesgo y calcula una ruta aproximada en cuadrícula hacia la puerta. El controlador reactiva el puntero sobre el lienzo y elige la primera mejora mediante interfaz cuando aparece. Es una heurística sobre observación parcial, no una garantía de seguridad ni reproducción determinista. `original-{A,B,C,D,E}/entradas.jsonl` registra secuencia inicial, decisiones, teclas, ratón, objetivo, recursos, enemigos/peligros visibles, daños acumulados y tiempos de juego/reloj. La ruta del original es aleatoria: D y E prueban repetición del **procedimiento adaptativo**, no reproducción literal de una secuencia de teclas o semilla idéntica.

| Intento | Resultado y evidencia |
|---|---|
| A | Derrota real en r5, 99,179 s de juego; `damageByCause={laser:3,contact:1}`, 2 disparos/0 impactos; `original-A.log` y captura de interrupción. |
| B | Interrumpido manualmente, no éxito: atrapado en r0, x 831,8/y 921 durante un desplazamiento hacia la puerta; 0 daño y sin disparos. Registro `original-B.log`/`entradas.jsonl`; sin resumen final por interrupción. |
| C | Interrumpido manualmente, no éxito: alcanzó r10 con jefe pendiente, 491 disparos/108 impactos y tres daños de contacto; reloj de juego detenido en 160,144 s. El diálogo no se registraba aún; **causa desconocida**, no afirmar que fuera la mejora. |
| D | Alcanzó ANDÉN en r10 por `r0→r1→r3→r4→r5→r8→r10`; 258,827 s de juego al entrar. El registro `bossLog` confirma derrota a los 44,7 s y aparece la elección «Ronda 11 superada». Se atendió por botón real. Luego retrocedió a otras salas y alcanzó el límite; salida 1, no victoria de campaña. |
| E | Nuevo recorrido `r0→r2→r6→r8→r9→r10`; ANDÉN entró en 227,172 s de juego y `bossLog` registró derrota a los 33,9 s. Se detuvo intencionadamente tras esa observación parcial; salida 1 porque no se completó la campaña. |

Los dos encuentros D y E validan que el **procedimiento adaptativo** alcanzó y derrotó naturalmente al primer residente en dos partidas distintas; no validan el replay exacto de D ni el acceso a los nueve restantes. El detector de jefe separado y la puntería funcionaron en ambos: `bossDamage` acumulado fue 149,496 y 149,971 respectivamente. El modal de mejora se observó y atendió en D; no se deduce por ello la causa del bloqueo C. Tras derrotar al jefe, el controlador aún excluye los ascensores de su búsqueda de puerta y puede volver atrás; falta implementar interacción normal con el ascensor y un sistema de detección de atasco, además de replay con semilla/condiciones legítimas si se requiere una ruta idéntica.

## Primera comparación natural de ANDÉN: aviso `fan`

[Original D](evidence/escenas/fase-acceso/original-D/boss_00_anden/preparacion.jpg) y [modular](evidence/escenas/fase-acceso/modular-aviso/anden/preparacion.jpg) son capturas de partidas reales por controles, no fixtures. La modular esperó sin disparar a que el aviso se produjera de forma normal; no se escribió estado. Original: `pattern=fan`, `warn` 0,800→0,520 s, tiempo de juego 262,177→262,460; modular: `pattern=fan`, `warn` 0,7333→0,6667 s, juego 93,6295→93,6961. Ambos intervalos estaban en preparación antes y después; los intervalos de cuenta atrás se solapan. El fotograma exacto dentro de cada ventana es desconocido, las partidas no comparten reloj, ángulo, posición de jugador, cámara, semilla ni geometría. **No es una comparación frame a frame.**

* Se observan en ambos el sprite/pose de ataque de ANDÉN, halo y líneas discontinuas anaranjadas abiertas hacia el jugador. **Coincidencia visual limitada** a la presencia y tipo general de esos elementos, no a su identidad por píxel ni su duración.
* **Diferencia importante** en la escena completa: HUD, muros, decoración e iluminación son visiblemente distintos. También varían las orientaciones/posiciones de las líneas, lo que en estas muestras puede deberse a los ángulos de apuntado distintos; no se cuantifica como error de geometría.
* Opacidad, escala, anclajes, composición fina y duración del aviso no son medibles con precisión entre estas ventanas y cámaras; impactos, partículas, proyectiles y ejecución no quedan validados por este par. El barrido corregido no pertenece a este evento y sigue sin pareja original comparable.

Las capturas originales `entrada`, `combate` y `reposo-aparente` se obtuvieron durante la cinemática, por lo que no validan un reposo sin superposición. La preparación está acotada y visible; en E la captura `ataque` fue estable para `burst` con tiros 3→6, pero no hay pareja modular equivalente estable. Las capturas `dano-observado` son deliberadamente `stable:false`: una caída de HP entre observaciones no demuestra que el fotograma contenga destello de impacto. `bossLog` y «Ronda 11 superada» corroboran derrota del encuentro, pero **no** se capturó ni validó visualmente su animación de muerte. Recuperación, impacto visible y cambio de fase siguen sin detectar/validar; los nueve residentes restantes no se han alcanzado en el original. Los fixtures anteriores permanecen separados de estas partidas.

## Regresión y archivos

* `npm run check`, **311/311** pruebas, `git diff --check` y hash original pasaron; logs `fase-acceso/check-verificado.log` y `tests-verificados.log`.
* `fase-acceso/modular.log`: regresión de los diez residentes, victoria persistente tras recarga, salida 0. `modular-aviso.log`: aviso de ANDÉN y regreso/persistencia, salida 0. Son pruebas funcionales modulares, no demuestran paridad.
* Archivos de código: `tools/original-controller.mjs`, `tools/original-real-probe.mjs`, `tools/playthrough.mjs`; pruebas `tests/original-controller.test.js`. Documentos: este informe y las dos matrices. Evidencia nueva: `evidence/escenas/fase-acceso/`.
* Próximos pasos: interacción de descenso legítima, registrar/reproducir condiciones de ruta, capturar pares de ejecución y estados transitorios con intervalos más estrechos, confirmar visualmente muerte/fases/recuperación e instrumentar los nueve encuentros restantes sin alterar el original.

## Fase de paridad dinámica 01 — ANDÉN (2026-12-12)

Base de esta fase `39acefd2e06345a181053aa566e26b6d6ac4572b`; SHA-256 de `../index.html` inicial y final: `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. No se modificó el HTML original ni se escribió en el estado de ningún juego. Se conservan D/E como evidencia histórica: no son repeticiones idénticas. Esta fase añadió una partida original distinta, con las entradas del controlador adaptativo ya existente, registrada en `evidence/escenas/fase-anden-01/original.log`, `original/entradas.jsonl` y `original-eventos/eventos.jsonl` (los nombres exactos de los archivos de traza están en el directorio). Llegó a r10 y derrotó naturalmente a ANDÉN: `bossLog` ronda 11, 147 HP máximos, duración 25,7 s, 1 de daño recibido por el jugador durante el jefe. Parada intencional tras primer residente: `outcome=first-resident-defeated`, **salida 1**, no victoria de campaña. No se reinterpretó como salida 0. Antes del encuentro el jugador pasó de 2 a 1 vida; no se atribuye esa pérdida al impacto sobre el jefe.

La herramienta de eventos compara lecturas públicas sucesivas y guarda captura y muestras anterior/actual/posterior con tiempo de juego, pared/performance, criterio y confianza. En esta partida los eventos fueron:

| Juego, s | Evento API / criterio | Evidencia y límite visual |
|---|---|---|
| 271,185 → 271,318 → 271,485 | aparece jefe ausente→presente | `original-eventos/aparicion.jpg`: cinemática activa; no equivale a reposo |
| 272,618 → 273,551 → 273,735 | HP 147→135,19→135,19; vida jugador 2 sin cambio | `dano-candidato.jpg` aún tiene cinemática. No demuestra destello de impacto; el intervalo es 0,933 s y el screenshot es posterior |
| 275,451 → 275,985 → 276,168 | `fan` ejecutado→patrón vacío, `chase`→`ranged`, 5 disparos | `fase-ranged_recuperacion-candidata.jpg`; hay personaje, anillo y proyectiles; recuperación **candidata**, no prueba de `exposedT` ni de pose particular |
| 278,584 → 278,801 → 279,034 | `burst` 0→3→6 disparos | `emision-burst.jpg`, proyectiles visibles; no equivale a emisión `fan` sincronizada |
| 287,917 → 288,200 → 288,384 | fase `chase`→`volley`, HP 104,38→96,16 | `fase-volley.jpg`: tinte rojo de pantalla; no se ha establecido su causa visual y no debe confundirse con un destello del jefe ni con daño al jugador |
| 291,000 → 291,267 → 291,417 | `ranged`→`berserk`, HP 57,12→50,96→44,80 | `fase-berserk.jpg`: jefe con brillo rojo y anillo; evidencia de fase y aspecto de ese fotograma, no de transición completa |
| 293,133 → 293,400 → 293,550 | `spiral` 0→4→8 disparos, fase berserk | `emision-spiral.jpg`, otro ataque posterior observado |
| 296,683 → 296,916 → 296,966 | HP 7,82→jefe ausente; `bossLog` crece | `desaparicion_muerte-registro.jpg`: derrota respaldada por registro; aparece figura/efecto junto al botín, no demuestra toda la secuencia de muerte |

La pérdida de HP es del residente, no del jugador. El contador `damageTotal` del jugador se mantiene en 7 en las muestras de `volley`, `berserk` y muerte; el tinte de pantalla no se atribuye sin evidencia causal. Las lecturas en torno a una captura son asíncronas: incluso valores estables no prueban el instante renderizado. La sonda conserva los estados históricos clasificados `entrada`, `combate`, `reposo-aparente`, `preparacion`, `ataque` y `dano-observado` en `original/boss_00_anden/`; «daño observado» tampoco significa fotograma de flash. El detector utiliza `DMO.telemetry().bossState`, `DMO.circles.pattern()`, `DMO.testStats().bossLog` y bridge de solo lectura, sin asumir que las métricas internas de animación sean públicas. El último ajuste exige mismo patrón e índice al comparar contadores de disparo; la partida se ejecutó con el detector anterior, y en los dos eventos registrados de emisión el patrón e índice sí coinciden. La lectura adicional `cam`/rectángulo canvas se añadió después de la partida; esta ya conserva `o.view` completo para cámara.

### Cámara y comparación visual acotada

En `alineacion/original.png` y `alineacion/modular.png` se empareja el aviso natural `fan` de la partida histórica E con el modular de esta fase. Ambas capturas son 1280×800 y los registros antes/después mantienen `fan` (`original` warn 0,580 s inicial; `modular` 0,5333→0,4167 s). La vista original usa `zoom=0,709`, `left=347,3`, `top=360,8`, jefe ≈(1428,60, 908,30); la modular usa cámara `(−160, −42,5, 1800×1125)`, canvas 1280×800, jefe ≈(909,89, 540,95), escala 1280/1800≈0,7111. `tools/align-anden-fan.mjs` convierte cada posición mundial al píxel correspondiente y extrae 440×480 unidades mundiales centradas en el jefe, con **una única escala uniforme** por captura y sin deformar. Los metadatos completos y originales están en `alineacion/metadatos.json`. El centro es la posición observada, no un registro exacto del fotograma: capturas asíncronas, semilla, orientación del jugador y momento distintos. No se ha recortado ni borrado el escenario detrás del personaje; el recorte no es una extracción de capas ni una prueba de tamaño de sprite perfecto.

En el par alineado se reconocen la misma familia de figura/pose de ataque, el óvalo de la pista y las líneas de aviso. El anillo alrededor del jefe presenta tonos/cobertura diferentes en estos fotogramas, y hay diferencias claras de disposición de mobiliario y composición de sala, además de HUD y otros elementos de escena. El encuadre corregido no elimina estas diferencias; las capturas no permiten distinguir con certeza diferencias de implementación de variación temporal/orientación. No se ha inventado una corrección visual a partir de ellas. Las capas de sprite, efectos y escenario se evalúan por separado en la matriz, pero no están aisladas físicamente en estas imágenes. Siguen pendientes fotogramas sincronizados por fase, medición de anclajes/tamaño del contenido y comparación causal del anillo.

### Validación y alcance

- Encuentro modular real mediante controles, `PLAY_WAIT_ANDEN_FAN=1` y captura: `modular/anden/{reposo,preparacion,dano,derrota}.jpg`, junto a muestras y tiempos en `modular.log`. En daño se observaron lecturas de `hitFlash` y una figura aclarada, pero la captura tampoco está sincronizada al frame. `derrota.jpg` muestra efecto/blanqueo y mensaje de residente derrotado. No se consiguió captura modular verificable de recuperación o `volley`/`berserk` de ANDÉN en esta ejecución: el selector prioriza daño y las transiciones pueden ocurrir entre muestras. No equiparar esas ausencias a éxito.
- Misma ejecución modular recorrió los diez residentes y núcleo; `EXIT=0`, victoria conservada al recargar, sin escritura del estado de juego. El conjunto de capturas de los demás residentes es solo subproducto de esta regresión, **no** validación visual de ellos. MAGNETA aparece en modular, pero no se inició una segunda campaña original hasta documentar los estados faltantes de ANDÉN.
- `npm run check`: salida 0; `npm test`: 315/315; `git diff --check`: salida 0. Registros en `fase-anden-01/{check,tests,diff-check}.log`. Pruebas añadidas para fase, separación daño/muerte, recuperación candidata e identidad del patrón.
- Implementación y pruebas de instrumentación: `86a58c0`, `9648acb`, `91ca171`, `67724f3`, `afdf960`, `b2ea136`. No hubo modificación del render ni corrección visual de producción en esta fase: las discrepancias observadas aún no identifican de forma fiable su causa. La matriz **no valida ANDÉN completo**, y mucho menos la paridad del juego.

Pendiente prioritario: capturar ráfaga o vídeo realmente sincronizado y de solo lectura alrededor de impactos, recuperación y muerte, con tiempo de presentación y sin perturbar el combate; obtener estados equivalentes modulares, verificar fase/efectos y capas por observación, y solo después corregir las diferencias demostradas y abordar MAGNETA. Los timeouts y las capturas solapadas o no verificadas permanecen documentados, no convertidos en éxitos.

## Cierre solicitado de ANDÉN — impacto, recuperación y derrota (2026-12-12)

**Resultado: avance parcial; ANDÉN todavía no se marca validado.** Base `7581ce7`; SHA-256 inicial y final del HTML original `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. Un nuevo intento original acotado alcanzó y derrotó naturalmente a ANDÉN, sin escribir estado ni repetir las capturas históricas como objetivo. `original.log` y `original/entradas.jsonl`: ruta r0→r2→r3→r6→r8→r9→r10, jefe ronda 11, 147 HP máximos, duración 36,6 s, dos de daño recibidos por el jugador durante el encuentro. `outcome=first-resident-defeated`, salida **1** por parada intencional tras primer jefe; no es campaña original completada. Hubo una única partida original en este cierre, además de las anteriores ya conservadas, no repetición idéntica.

### Método y límites de las ráfagas

`tools/anden-frame-recorder.mjs` toma muestras por `requestAnimationFrame` con intervalo objetivo mínimo de 50 ms, lee únicamente las API disponibles y copia el canvas de juego en JPEG. Conserva un anillo anterior y ventanas acotadas desde el primer descenso de HP fuera de cinemática, la desaparición de patrón tras ejecución y la desaparición del jefe. `original-rafagas/resumen.json` contiene 133 fotogramas únicos (impacto 28, recuperación 71, derrota 34), `modular-rafagas/resumen.json` contiene 145 (31, 78, 36); cada muestra incluye tiempo de juego y `performance.now`, cámara, posición, HP, fase, patrón, cinemática y daño o vida del jugador; el modular además incluye `hitFlash`, `exposedT` y registros de muerte. Los números son índices, no fotogramas consecutivos de todo el encuentro. El canvas no contiene HUD ni cinemática DOM: no se usa su ausencia de la imagen para negarlos; se consulta `DD_CINE.getState()` por separado. La imagen y las lecturas se obtienen en el mismo callback, pero **rAF no es una barrera de presentación** y no garantiza el orden respecto del render del motor. El JPEG y su codificación pueden afectar la cadencia: medianas ≈10–12 ms y máximos 24–36 ms en estas ventanas; los intervalos efectivos no son 50 ms exactos. No se afirma que el observador sea inocuo para el rendimiento ni se interpola lo que cayó entre muestras.

### Qué hace realmente el original

La fuente intacta `../index.html` (offsets orientativos en bytes ASCII del texto de esta revisión) muestra:

- La colisión de proyectil con el jefe llama `lu.applyBoss(..., {weaponId, flash:.12})` (≈23512646; también ruta de arma ≈23308451). `applyBoss` descuenta daño y llama `f.bossHit` (≈23336210), que pone `hitFlash` a 0,12 s por defecto (≈24201513); el update lo reduce por `dt` (≈23509145). Existen otras rutas, incluida reducción de HP por daño periódico (≈23339483), por lo que **bajar HP por sí solo no demuestra un flash ni identifica el proyectil**. La vida/daño del jugador son mediciones separadas.
- `ddBossView` (≈24803300) decide ataque mientras hay patrón, recuperación si no lo hay y `exposedT>0`, y reposo en otro caso; `flash` es una capa independiente. En `DD_WORLD.drawBoss` (≈22868221) el flash altera giro/escala y superpone silueta clara con intensidad cuadrática; convive con figura, halo, resplandor, sombra, anillo y barra. La resolución solo admite el recurso de estado cuando tiene anclajes y revisión compatibles: `boss_00_anden_hit` y `death` existen, pero el manifiesto extraído no aporta sus anclajes/revisión y en esa puerta se usa `idle`. Por ello la recuperación de ANDÉN es **pose procedural sobre recurso idle + capas**, no una secuencia dedicada demostrada. Otros sistemas como `DD_DICE_FEEDBACK` pueden sumar reacción; no se ha aislado su contribución en esta partida.
- `wh/Th` (≈23594558–23597700) fija exposición también durante el aviso; tras emitir, limpia patrón, asigna `exposedT=spec.recover` y espera antes de iniciar el siguiente ataque. `fan` declara aviso 0,8 y recuperación 0,8 s; `burst` aviso 0,82 y recuperación 0,95 s (≈23046248). `exposedT` no puede leerse directamente en las API de jefe usadas aquí: el fin de patrón y el código sustentan una **ventana candidata**, no su edad exacta renderizada.
- `playBossIntro` (≈24850598) se inicia al detectar jefe activo nuevo (≈24852716), dura 2,5 s, no bloquea, y añade letterbox. La captura de impacto anterior de la fase 01 se produjo durante esa introducción. En este intento el jefe empezó a `t0≈235,077`; el par de muestras del nuevo impacto está en 238,860–238,910, con `DD_CINE` nulo en ambas; no se omite el dato de que el canvas no incluye overlays DOM.
- En muerte `Ep` encola un registro de muerte (≈24207787); el wrapper final ajusta duración a 1 s (≈24805740) y `DD_WORLD.drawBossDeath` (≈22871471) usa el recurso compatible, caída/escala procedural si no hay frame dedicado, flash, halo y desvanecimiento. La muerte por arma también dispara efectos `vs` y otros cambios, y `bossLog` registra la derrota. Una figura o destello junto al botín no identifica por sí sola cada una de esas capas.

### Evidencia observada y parejas

Las imágenes de entrada están en `evidence/escenas/cierre-anden/{original,modular}-rafagas/frames/`. Las parejas recortadas `parejas/*.png` usan 440×480 unidades mundiales con una escala uniforme por imagen, sin espejar, deformar, borrar escenario ni sincronizar animaciones. `parejas/metadatos.json` registra cada fuente, cámara, coordenada, escala y advertencia; `tools/anden-frame-alignment.mjs` reproduce la transformación. Como referencia: impacto original jefe (1088,54;847,37), zoom 0,7089; modular (906,50;546,22), escala 0,711111. En recuperación original (1010,18;814,14), escala 0,7, y modular (906,50;546,22), 0,711111. Para muerte original se usa la última posición viva (861,56;797,80), zoom posterior 0,835: el punto exacto final y edad de muerte original no son públicos; modular usa la posición del registro de muerte (955,50;622,21), escala 0,711111. Los centros proceden de lecturas y pueden diferir del render por orden de rAF o movimiento. No se normaliza la orientación del jugador ni la composición.

| Estado | Original | Modular | Diferencia / causa / corrección |
|---|---|---|---|
| Antes, durante y después del impacto | `00064.jpg` 238,860 HP 147; `00065.jpg` 238,910 HP 137,7552 y figura claramente más clara; `00066.jpg` 238,977 misma HP y figura oscura. En los tres `cine=null`, jugador 3 vidas y `damageTotal=3`. | `00070`→`00071`→`00072` durante fan; en `00071` baja HP 2859→2815,5, `hitFlash=0,0866`. Pareja `impacto-fan-{original,modular}.png`, aviso 0,32 frente a 0,3332 s. | Impacto visible en ambos y aviso comparable, pero la intensidad del flash no está sincronizada: original no expone `hitFlash` y el modular recibió disparos sucesivos; orientación opuesta, HP y composición distintos. Fuente explica reacción nominal 0,12 s; intervalo observado solo acota cambios entre muestras. Sin corrección visual. |
| Emisión y recuperación | `00135` 242,893 `burst`, 6 disparos; `00136` 242,977 patrón vacío, 9 disparos, jefe inmóvil; `00154` 243,960 ya se mueve; `00184` 245,693 siguiente aviso `ring`. `00136` también coincide con descenso de HP. | `00079` fan warn 0; `00080` 95,980 patrón vacío y `exposedT=0,8`; `00098` 96,963 exposición 0; `00124` 98,346 aviso `burst`. | Ambos muestran figura y anillo cian en recuperación candidata, pero el original llega desde **burst** y modular desde **fan**, con daño solapado: `recuperacion-candidata-*` no son pareja temporal exacta. Fuente: 0,95 vs 0,8 s de recuperación nominal. Pendiente igualar patrón y aislar fase sin daño. |
| Último combate e inicio de derrota | `00653` 271,625 HP 0,6144; `00654` 271,675 jefe ausente y `bossLog=1`, efecto/figura junto al botín; `00675` 1,25 s de pared después. | `00253` 105,196 HP 2,5; `00254` 105,262 registro de muerte edad 0,0333/1 s; `00262` edad 0,4666; `00275` registro ya ausente. | `inicio-derrota-*` son comparaciones diagnósticas, **no** fotogramas de la misma edad: edad de muerte original no expuesta y no se han separado figura de muerte, botín y partículas. En original `o.t` solo avanza a 271,691 aunque siguen cambiando imágenes; causa no establecida y no debe convertirse tiempo de pared en edad de animación. Resultado original confirmado por `bossLog`, modular por registro de efecto y victoria. Desaparición final y pose temporalmente equivalentes pendientes. |

### Diferencia del aviso fan: función y capas, no corrección intuitiva

La comparación anterior ya existente queda preservada; se ha investigado el código, no se repitió su validación. `Ch` (≈23598100) dibuja **tres** líneas naranjas desde radio 44 hasta 340 unidades, ángulos de mira fijada al comenzar el patrón y offsets −0,32/0/+0,32 rad, anchura 2, alpha 0,8 y guiones 10/9 en aviso. Dibuja además un arco naranja de progreso a radio `r+8`, anchura 3, proporción `1-warn/0,8`. Ese arco no es el anillo cian. `wh` fija `patternAim71=atan2(jugador−jefe)` al iniciar, y `exposedT=max(exposedT,0,8)`: la posición posterior del jugador no rota la mira fijada. `ddBossRings` (≈24803639) dibuja, cuando `exposedT>0`, un **segundo** círculo cian de radio `r+12`, anchura 4 y alpha `0,6+0,4·sin(12·Z)`, dividido detrás/delante de la figura por clips; también hay condiciones independientes de congelación y esbirros. `DD_WORLD.drawBoss` dibuja halo de silueta y resplandor aparte. En modular `drawBossTelegraph`, `drawBossRings` y `drawBossArt` contienen las mismas fórmulas de esas capas; hay pruebas controladas nuevas de radios, color, geometría y condición. Ello explica que los arcos naranja y cian puedan coexistir y variar visualmente por progreso/tiempo, pero **no prueba** que toda diferencia de intensidad/tamaño de los fotogramas sea únicamente esa causa. La cámara se ha normalizado de manera uniforme; orientación, luz, cadencia y escena diferentes siguen siendo factores. No se alteró el anillo por intuición.

Una discrepancia estructural relevante de composición sigue pendiente: en el original la cola ordenada por profundidad incluye `bossDeath` junto a props, jugador y demás actores (≈24166996); `src/renderer.js` modular dibuja las muertes antes de todos los actores. Puede cambiar oclusiones si se superponen; los fotogramas capturados no aíslan ese caso ni permiten atribuirle la diferencia concreta de derrota. Se documenta sin aplicar un cambio de render sin una comparación causal y su propia regresión.

### Comprobaciones y archivos

- Regresión modular real de diez residentes: `modular.log`, `EXIT=0`, regreso a HUB tras ANDÉN, victoria conservada tras recargar; no se estudiaron otros residentes ni se inició paridad de MAGNETA.
- `npm run check` 0; suite **320/320**; `git diff --check` 0, registros en `evidence/escenas/cierre-anden/{check,tests,diff-check}.log`. Las pruebas nuevas son controladas y separadas de la campaña: exclusión de cinemática y ventanas, proyección uniforme y rechazo de escala anisotrópica, capas de fan.
- Implementación de instrumentación `8cee601`, pruebas `c561c29`, alineación `47b4f0c`, pruebas `08d51d6`, pruebas de capas `9e92a23`. Archivos de código: `tools/anden-frame-recorder.mjs`, `tools/anden-frame-alignment.mjs`, `tools/original-real-probe.mjs`, `tools/playthrough.mjs`; pruebas `tests/anden-frame-{recorder,alignment}.test.js`, `tests/anden-fan-layers.test.js`. No se modificó código de producción ni se alteró el original. Evidencia e informe se versionan en commits separados posteriores.
- Pendientes para el criterio de cierre: pareja de recuperación de **mismo patrón** sin daño superpuesto; secuencia original de muerte con edad/render y ausencia de overlays verificables; comparación causal de partículas y oclusiones; ataques/fases contrastados con equivalencia temporal suficiente. El caso de impacto de esta ejecución es evidencia real más fuerte, no prueba de igualdad exacta de duración, render ni paridad completa del juego.
