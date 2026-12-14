# Visor de cambios

Abrir `/revision/` en el servidor de desarrollo (`npm start`). También se puede abrir `index.html` directamente desde el sistema de archivos, con el proyecto a su lado. El visor está fijado a la base `22d470840928e55ad919e2cd6bf48003e9053f23` y la revisión de juego `bfde204b0211e251cb497922299e3095c46dbe6d`: los cambios posteriores, incluido el visor, no están en el inventario. Las capturas son históricas salvo indicación expresa y no prueban paridad fotograma a fotograma.

Para generar de nuevo `datos.js` y `exportacion.zip`, ejecutar desde `DEADBEAT_DISCO`:

```sh
node tools/build-review.mjs
```

Requiere Git con las dos revisiones disponibles, `tar` y `zip`. El ZIP generado está ignorado por Git: pesa unos 26 MB y está disponible para descargar desde el visor. Contiene la instantánea del código, pruebas, herramientas, datos y documentación de la revisión fijada; referencias, producción de reposo y evidencias seleccionadas; historial, inventario completo, identificadores de objeto Git y diff textual. El diff representa archivos binarios mediante marcadores, no los contiene; el paquete excluye los binarios no seleccionados y el HTML original monolítico, por lo que no permite ejecutar el juego de forma autónoma. El visor del ZIP puede tener enlaces a elementos no incluidos. El volumen del diff puede superar lo que una herramienta de IA procese en una sola operación.

Para compartir, adjuntar el ZIP a ChatGPT o facilitar acceso explícito a los archivos. Un enlace privado de la vista previa no garantiza el acceso desde otra conversación.
