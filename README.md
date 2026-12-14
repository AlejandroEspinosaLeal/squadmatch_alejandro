# SquadMatch

Aplicación web para buscar compañeros de equipo en videojuegos competitivos según su juego, rango, rol, horario y valoración.

## Puesta en marcha

1. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
2. En una terminal, arranca la API REST de `json-server` (queda escuchando en `http://localhost:3000`):
   ```bash
   npm run api
   ```
3. En otra terminal o desde VS Code con Live Server, abre `index.html`. El archivo `.vscode/settings.json` ya ignora `db.json` para que Live Server no recargue la página al guardar o borrar registros.

Usuarios de prueba incluidos en `db.json` para iniciar sesión:
- `AlexGamer_EUW` / `alex@squadmatch.es`
- `ViperQueen_EU` / `viper@squadmatch.es`

## Backlog

- [x] 1. Menú de navegación entre las páginas de la aplicación.
- [x] 2. Creación de los datos de ejemplo con las entidades de juegos y jugadores.
- [x] 3. Listado de jugadores generado desde JavaScript.
- [x] 4. Ficha de detalle completa al pulsar sobre un jugador del listado.
- [x] 5. Módulo `almacen.js` para centralizar la lectura y escritura de datos.
- [x] 6. Módulo `validacion.js` con las funciones para validar los formularios.
- [x] 7. Formulario de registro y listado de usuarios con edición y borrado en `usuarios.html`.
- [x] 8. Formulario de contacto con contador de caracteres, recuerdo del último envío y listado de mensajes en `crear.html`.
- [x] 9. Paso de los datos a `db.json` con `json-server` y peticiones asíncronas con `fetch` y `async/await` en `almacen.js`.
- [x] 10. Buscador por texto, filtro por juego y micrófono, y ordenación por compatibilidad o valoración resueltos en el servidor con `URLSearchParams`.
- [x] 11. Inicio de sesión simulado con `sessionStorage`, cabecera dinámica y permisos para editar o borrar.
- [x] 12. Paso de la aplicación a SPA sin recargar la página al cambiar de sección.

## Mapa de pantallas

- **Jugadores compatibles (`index.html`)**: carga el texto de `ayuda.txt`, permite buscar, filtrar y ordenar jugadores contra el servidor y muestra la ficha completa al pulsar una tarjeta.
- **Usuarios (`usuarios.html`)**: a la izquierda permite crear cuenta o iniciar sesión en la pestaña «Ya soy miembro»; a la derecha lista los usuarios y solo muestra los botones de editar y borrar cuando hay sesión iniciada.
- **Contacto (`crear.html`)**: a la izquierda tiene el formulario de contacto (que recuerda el nombre y el correo durante 7 días) y a la derecha los mensajes enviados, cuyo botón de borrado solo aparece con sesión iniciada.

## Hito 2

### Mapa de validación

| Formulario | Campo | Regla | Mensaje de error |
| :--- | :--- | :--- | :--- |
| Registro | Nombre de usuario | Obligatorio, entre 3 y 25 caracteres | "El nombre es obligatorio." / "Debe tener entre 3 y 25 caracteres." |
| Registro | Correo electrónico | Obligatorio, expresión regular de correo y máximo 100 caracteres | "El correo electrónico es obligatorio." / "Introduce un correo electrónico válido." |
| Registro | Contraseña | Obligatoria al crear, mínimo 8 caracteres, una mayúscula y un número | "La contraseña es obligatoria." / "La contraseña debe tener al menos 8 caracteres." / "La contraseña debe tener al menos una mayúscula." / "La contraseña debe tener al menos un número." |
| Registro | Repetir contraseña | Obligatoria al crear, debe coincidir con la contraseña | "Debes repetir la contraseña." / "Las contraseñas no coinciden." |
| Registro | Fecha de nacimiento | Obligatoria, no futura y mínimo 16 años | "La fecha de nacimiento es obligatoria." / "La fecha de nacimiento no puede ser futura." / "Debes tener al menos 16 años para registrarte." |
| Registro | Condiciones | Casilla marcada obligatoria | "Debes aceptar las condiciones." |
| Contacto | Nombre | Obligatorio, entre 3 y 40 caracteres | "El nombre es obligatorio." / "Debe tener entre 3 y 40 caracteres." |
| Contacto | Correo | Obligatorio, expresión regular de correo y máximo 100 caracteres | "El correo electrónico es obligatorio." / "Introduce un correo electrónico válido." |
| Contacto | Teléfono | Opcional (obligatorio si marca «Prefiero que me llaméis»), 9 números empezando por 6, 7, 8 o 9 | "El teléfono es obligatorio si marcas «Prefiero que me llaméis»." / "Teléfono no válido (debe tener 9 números y empezar por 6, 7, 8 o 9)." |
| Contacto | Motivo | Obligatorio elegir una opción | "Selecciona un motivo de la lista." |
| Contacto | Mensaje | Obligatorio, entre 15 y 300 caracteres | "El mensaje es obligatorio." / "El mensaje debe tener entre 15 y 300 caracteres." |

### Qué he hecho, qué falta y qué me ha costado más

- **Qué he hecho:** He hecho el módulo `almacen.js` para leer y guardar en `localStorage`, el módulo `validacion.js` con las comprobaciones de cada campo, el formulario de registro con la lista de usuarios para poder crearlos, editarlos y borrarlos (sin guardar la contraseña) y el formulario de contacto con contador de caracteres, borrado de mensajes y guardado del último nombre y correo.
- **Qué falta:** Añadir los filtros para buscar jugadores por criterios, ordenar el listado y juntar todas las vistas en una sola página para que funcione como SPA.
- **Qué me ha costado más:** Hacer que el mismo formulario de registro sirva tanto para crear un usuario nuevo como para editar uno que ya existe cuando pulsas el botón de editar, y controlar cuándo mostrar o quitar los errores con `blur` e `input`.

## Hito 3

### Ventajas e inconvenientes de la carga asíncrona y cambios en la app

Cargar los datos desde un servidor permite que los cambios se guarden fuera del navegador, que no haya que descargar toda la base de datos de golpe y que sea el servidor quien filtre y ordene. El inconveniente es que las respuestas tardan en llegar y la red o el servidor pueden fallar.

Para adaptarlo he quitado `datos.js`, he pasado `juegos`, `jugadores`, `usuarios` y `mensajes` a `db.json` y he reescrito `almacen.js` con funciones `async`. En `main.js` he tenido que esperar cada operación con `await` dentro de bloques `try/catch`, pintar los estados de «cargando», lista vacía y error en `ui.js`, y vaciar los formularios solo cuando el guardado termina bien para no perder lo escrito si `json-server` está apagado.

### Por qué `fetch` con `async/await` frente a `XMLHttpRequest` o `.then()`

`XMLHttpRequest` es una API antigua basada en eventos y callbacks que obliga a escribir bastante más código y no trabaja con promesas. Usar `fetch` con `.then()` sí usa promesas, pero al encadenar varias comprobaciones (`respuesta.ok`, lectura del JSON y pintado) o varias peticiones seguidas el código se anida y cuesta más seguir los errores que con un `try/catch` normal. Con `async/await` el flujo se lee de arriba abajo igual que el código síncrono:

```js
export async function crear(coleccion, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dato),
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al crear en ${coleccion}`);
  }

  return respuesta.json();
}
```

### Qué protege y qué no el inicio de sesión simulado

Este inicio de sesión solo cambia la interfaz en el navegador: comprueba si existe una pareja de `username` y `email` en `/usuarios`, guarda el usuario en `sessionStorage` y oculta los botones de editar y borrar cuando no hay sesión. No protege los datos de verdad porque cualquiera puede modificar `sessionStorage` desde DevTools o lanzar un `DELETE http://localhost:3000/usuarios/1` directamente contra `json-server`.

En una aplicación real haría falta enviar usuario y contraseña por HTTPS, guardar en base de datos solo el hash de la contraseña (por ejemplo con bcrypt), emitir una cookie de sesión firmada (`HttpOnly`) o un token desde el servidor y comprobar los permisos en el backend en cada petición `POST`, `PUT` o `DELETE`.

### Comparación de una petición JSON real frente a la del fichero de texto

- **Alta de un mensaje (`POST` con JSON):** la URL es `http://localhost:3000/mensajes` (en el listado filtrado de jugadores, en cambio, los criterios viajan en la propia URL, como `GET http://localhost:3000/jugadores?q=platino&juegoId=1&_sort=compatibilidad&_order=desc`, y el cuerpo va vacío). En el `POST`, el cuerpo lleva el objeto convertido a texto JSON con `JSON.stringify(nuevoMensaje)` y la cabecera `Content-Type: application/json`, sin campo `id` para que lo genere `json-server`. La respuesta vuelve en formato JSON con el registro creado y su `id`, y se lee con `await respuesta.json()`.
- **Guía de ayuda (`GET` de texto plano):** la URL es `ayuda.txt` con método `GET` y no lleva cuerpo ni cabecera `Content-Type`. El servidor devuelve texto plano (`text/plain`) y en `obtenerTexto` lo leemos con `await respuesta.text()` para escribir la cadena directamente en `#caja-ayuda`.

## Hito 4

La aplicación es ahora una SPA: hay un único `index.html` con la estructura común (menú lateral, cabecera y barra de sesión) y un `<main id="app">` donde el enrutador monta la plantilla (`<template>`) de cada vista. El código de cada pantalla vive en su módulo de `js/views/` (`jugadores.js`, `usuarios.js`, `contacto.js`, `noEncontrada.js`), `js/main.js` solo arranca la app y la sesión común está en `js/sesion.js`. Se usa **Hash Routing** (`#/ruta`) porque el fragmento no llega al servidor: al recargar la página se pide siempre `index.html` y el router lee la ruta del hash, así la vista actual se mantiene sin necesitar configuración de servidor (con History API, Live Server devolvería 404 al recargar en `/usuarios`).

### Mapa de rutas

| Ruta | Vista | ¿Pide sesión? |
| :--- | :--- | :--- |
| `#/` | Redirección a `#/jugadores` | No |
| `#/jugadores` | Jugadores compatibles (`views/jugadores.js`) | No |
| `#/jugadores/:id` | Jugadores compatibles con la ficha de ese jugador cargada | No |
| `#/usuarios` | Usuarios: registro y listado (`views/usuarios.js`) | No (solo editar y borrar exigen sesión) |
| `#/usuarios?tab=login` | Usuarios con la pestaña «Ya soy miembro» activa | No |
| `#/contacto` | Contacto y mensajes enviados (`views/contacto.js`) | Sí: ruta `protegida: true`; sin sesión redirige a `#/usuarios?tab=login&returnTo=%2Fcontacto` y, tras iniciar sesión, vuelve a `#/contacto` |
| `*` (cualquier otra ruta) | Página no encontrada (`views/noEncontrada.js`) | No |

El enlace activo de la navegación se marca con `aria-current="page"` (en vez de una clase), igual que la pestaña activa del formulario de usuarios. Las decisiones de diseño tomadas frente al plan inicial (ruta de contacto protegida, ficha de jugador en la URL y router orientado a objetos) están recogidas en [DECISIONES.md](DECISIONES.md).
