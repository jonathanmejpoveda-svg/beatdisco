# Registro de extracción e integridad

## Línea base reconciliada

La rama activa era `arena/8e5754c8-beatdisco`; HEAD de partida `ee2fe49ece4e5f70c3cdd5402f60bcd64e8ac27c`, descendiente de `942141b`, `b4d9184` y demás integración posterior. La suite real de partida fue **234/234**. El HTML `../index.html` coincide byte a byte en SHA-256 con `22d470840928e55ad919e2cd6bf48003e9053f23:index.html`. `6d82736` y 31 pruebas son antecedentes, no línea base. El extractor activo es `tools/extract-assets.js`, invocado por `npm run assets`, `pretest`, `precheck` y el servidor.

## Reconstrucción y controles

El HTML declara `window.__DD_IMAGES_R1[n]=["fragmento",...].join("")`. Hay 641 índices consecutivos, 1.011 fragmentos y 158 asignaciones con más de uno. Se verifica la gramática literal y el índice único, se concatenan todos los fragmentos en orden y se valida Base64 canónico. Una prueba independiente ejecuta en un contexto aislado las 641 asignaciones literales del HTML con el motor JavaScript y compara el resultado y los bytes; otra elimina un fragmento intermedio real y exige fallo. No se ejecuta el resto del HTML durante la extracción.

Se comprueba tipo real frente a MIME, ausencia de datos vacíos, límites de bloques RIFF/WebP, y para PNG firma, límites y CRC de cada bloque e inflado IDAT; JPEG tiene comprobación estructural de extremos. La auditoría separada compara los ficheros extraídos con la fuente y **decodifica todos** con Chromium (Canvas/ImageBitmap, `Image.decode` para SVG y FontFace para fuentes). El decodificador de navegador es la comprobación real complementaria: una cabecera, extensión o CRC por sí sola no acredita píxeles correctos. Los duplicados de índice o alias fallan; la auditoría informa duplicados de contenido sin descartar los legítimos. No se garantiza detección de toda corrupción semántica que ya existiera en la propia fuente.

`--all` añade seis imágenes raster independientes, dos WOFF2 y cinco recursos adicionales: un SVG Base64, tres SVG percent-encoded y un TTF. Por defecto se extraen únicamente las entradas empleadas/precargadas por el modular y la apertura. Se conservan también las pruebas históricas de comparación fuente/salida.

## Estado de los recursos y uso

Consultar [`INVENTARIO_RECURSOS.md`](INVENTARIO_RECURSOS.md) y el JSON. El inventario distingue encontrado, extraído, decodificado, precargado, conectado, comparación de píxeles y observación funcional. La capa de uso es una revisión estática conservadora, no trazado de todos los frames. Los contadores se refieren a registros incrustados, no a las funciones sintéticas de música/audio.

## Validación de salida

La comparación automatizada generó `evidence/recursos/decodificacion.json` y las láminas `atlas-nativo.png`, `suelos.png`, `residentes-idle.png`, `residentes-estados.png`, `efectos.png` e `interfaz.png`. El atlas se revisó completo a 1024×1323; los 60 pares comparados tienen los mismos píxeles y los 641 raster indexados tienen píxeles no transparentes. Esto no comprueba escala, anclaje o secuencia dentro del motor: para esa cuestión hay capturas de campaña separadas, algunas con elementos de interfaz superpuestos.
