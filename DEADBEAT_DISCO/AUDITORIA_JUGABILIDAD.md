# Auditoría de jugabilidad — base d4ec9ac

Inspección estática y 43 pruebas automatizadas de la base, no una partida humana completa. La única rama remota disponible consultada es `main` en `22d4708`; no apareció otra versión modular. Fuente: `../index.html`, especialmente `dd-engine-v88` y `dd-opening-24`.

| Área | Estado en la base | Limitación comprobable |
|---|---|---|
| Sprinter y tanque | Estados de preparación, ataque y recuperación conectados; velocidad y vida base adaptada de `iu`/`eu`. | Sin sectores, asignación de turnos, evitación de obstáculos ni predicción originales; daño y selección de enemigos adaptados. |
| Otros enemigos | Perseguidor de contacto y jefe básico en salas de combate. | Dancer, speaker, variantes, élites y residentes originales no están implementados; pueden quedarse bloqueados por obstáculos. |
| HUB | Grieta, diálogo básico de DJ y barra, seis estaciones y regreso tras residente. | Arsenal, arcade y sellos no implementan interacciones originales; render, salida y persistencia simplificados. |
| Tienda y economía | Dos ofertas, costes del catálogo, compra con dos ranuras y persistencia. | Surtido y premios de sala adaptados; cada sala normal paga solo 10 CR y no se paga por enemigo. En la primera planta hay menos de 260 CR disponibles antes del residente, por lo que las ofertas son inalcanzables allí. `Ep` de la fuente paga 18 CR por enemigo normal y 130 por jefe; `na` añade el premio de cámara. |
| Audio | Sintetizador original de portada, tonos de disparo/compra/daño y volumen, activados por el usuario. | Sin música de campaña/HUB ni resto de mezcla o eventos; la escucha física no se ha comprobado. |
| Cinemáticas | Apertura y descenso originales recuperados, con 16 imágenes; salto, ejecución y enlace reales. | El salto/continuación original requiere reproducción web; cinemáticas de `dd-cine-24` y narrativa de residentes faltan. |
| Menú, progresión | Nueva partida, HUB, campaña, guardar/continuar, tienda y vuelta a HUB conectados. | Smoke anterior modifica directamente posición, salud de enemigos y créditos; no demuestra partida completa. |

El código de créditos y navegación debe contrastarse con la fuente y probarse mediante entradas reales. Esta auditoría refleja la base, no afirma que las limitaciones permanezcan tras las correcciones posteriores.
