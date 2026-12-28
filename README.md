# Mamá, rebobina

Un radiocasete en 3D con doce cintas y 116 preguntas, para que una madre le cuente su historia a su hija.

- **La hija** entra en la página principal, manda el enlace a su madre (puede cambiar el mensaje y la firma) y después abre ahí los archivos que le lleguen.
- **La madre** abre `cinta/`, contesta grabando su voz o escribiendo y toca «Mandar».

No hay servidor ni cuentas. Las respuestas se guardan en el aparato de cada una (IndexedDB) y viajan solo en el archivo que ella manda. El mensaje personalizado va dentro del enlace, detrás de la almohadilla.

## Cambiar cosas

- Preguntas: `js/preguntas.js`. Se puede tocar todo menos los identificadores.
- Mensaje y firma por defecto: `js/config.js`.
- Volver a ver el principio: `cinta/?regalo`.

Son archivos estáticos, sin compilar. Usa [Three.js](https://threejs.org) y letras de Google Fonts.