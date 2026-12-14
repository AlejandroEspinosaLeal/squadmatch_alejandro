# Decisiones del Hito 4 (SPA)

Este documento recoge los cambios que se pidieron sobre el plan inicial de migración a SPA, ya aceptados Hash Routing (`#/ruta`) y un único `index.html` con `<template>` por vista, junto con las características de programación orientada a objetos de `js/router.js`.

## 1. `#/contacto` es una ruta protegida (`protegida: true`)

- **Plan inicial:** ninguna ruta exigía sesión para entrar; la sesión solo gobernaba acciones (mostrar u ocultar botones como editar y borrar), porque el contacto y el registro eran públicos.
- **Cambio pedido:** la ruta de contacto pasa a ser privada.
- **Resultado:** en la tabla de rutas de `js/main.js`, `/contacto` se registra con `protegida: true`. La guarda del router (`js/router.js`) comprueba la sesión antes de montar la vista: si no hay sesión, redirige a `#/usuarios?tab=login&returnTo=%2Fcontacto`.
- **Vuelta tras el login:** la vista de usuarios lee el parámetro `returnTo` de la query (`views/usuarios.js`); al iniciar sesión correctamente navega a esa ruta, así que el usuario aterriza en `#/contacto` sin tener que volver a pulsar el enlace. Sin `returnTo`, se permanece en `#/usuarios`.
- El resto de rutas siguen siendo públicas: el registro debe poder visitarse sin cuenta y solo editar/borrar en el listado de usuarios sigue dependiendo de la sesión.

## 2. La ficha del jugador tiene su propia ruta: `#/jugadores/:id`

- **Plan inicial:** la ficha era un panel interno de la vista de jugadores, sin identidad en la URL; llevar su `id` a la ruta se dejaba como fase posterior opcional.
- **Cambio pedido:** incluir `#/jugadores/:id` desde el principio.
- **Resultado:** pulsar una tarjeta navega a `#/jugadores/<id>` y el router pasa `params.id` a la vista, que tras cargar el listado pide la ficha de ese jugador y la pinta. Al recargar la página se mantiene la misma ficha, no solo la vista; además funciona atrás/adelante del navegador.

## 3. El router es una clase `Router` (POO en JS)

- **Plan inicial:** un router funcional (`crearRouter` con funciones sueltas sobre variables de módulo).
- **Cambio pedido:** implementar `js/router.js` como `class Router` con constructor, campos privados `#` y métodos.
- **Resultado:** la lógica de enrutado vive en una clase instanciada una sola vez en `js/main.js` (`new Router({ contenedor, rutas, alNavegar })`), y cada vista es un objeto con la misma interfaz (`titulo`, `plantilla`, `montar()` que devuelve su `desmontar()`). El router no conoce las vistas concretas: compone la tabla de rutas que recibe.

## Características de POO utilizadas en `class Router`

- **Clase y constructor:** `export class Router` valida sus opciones (contenedor presente, tabla de rutas no vacía, lanzando `Error` si falta algo) y guarda el estado recibido. Admite dependencias inyectadas con valores por defecto: `alNavegar` (callback para pintar título y enlace activo en el shell) y `estaAutenticado` (por defecto, `obtenerSesion() !== null` desde `sesion.js`), lo que permite probar la guarda sin sesión real.
- **Encapsulación con campos privados `#`:** `#contenedor`, `#rutas`, `#alNavegar`, `#estaAutenticado`, `#desmontarVista`, `#rutaActual`, `#tokenRender` e `#iniciado`. El motor impide acceder a ellos desde fuera de la clase (no aparecen ni en `Object.keys(router)`), a diferencia de la convención `_nombre`.
- **Métodos privados `#`:** `#parsearHash()` separa ruta, `:params` y `?query` del hash; `#buscarCoincidencia()` y `#emparejar()` resuelven la tabla de rutas (soportan segmentos `:id`, `:id?` opcionales y el comodín `*` de la 404); `#renderizar()` es el núcleo del ciclo de navegación.
- **API pública mínima:** `iniciar()` (escucha `hashchange` y hace el primer render), `destruir()` (retira el listener y desmonta la vista actual) y `navegar(ruta)`. El estado solo se lee hacia fuera mediante el getter `rutaActual`, sin setter.
- **Campo arrow function `#manejadorHashChange`:** captura `this` léxicamente y conserva siempre la misma referencia, condición necesaria para que `removeEventListener` en `destruir()` retire exactamente el mismo listener registrado en `iniciar()`.
- **Composición sobre herencia:** no hay `extends` ni métodos `static`; el router depende de objetos vista con duck typing (`titulo`, `plantilla`, `montar`) y de callbacks, lo que desacopla el enrutado de las vistas y del shell.

### Cómo el ciclo de vida evita restos entre vistas

Al cambiar de ruta, `#renderizar()` ejecuta primero el `desmontar` guardado de la vista anterior (`#desmontarVista`) y después vacía `#app` y clona la plantilla nueva. Cada vista devuelve su función de limpieza:

- Los listeners sobre elementos de la plantilla desaparecen al borrarse los nodos con `innerHTML = ""`; las suscripciones externas (cambios de sesión en `sesion.js`) se cancelan explícitamente llamando a la función de baja guardada por la vista, para no acumular callbacks de visitas anteriores.
- Las peticiones asíncronas en vuelo quedan invalidadas por dos vías: la vista pone su bandera `activa` a `false` y sus continuaciones comprueban ese flag antes de pintar, y el router lleva un `#tokenRender` creciente — si una vista termina de montar cuando ya se navegó a otra ruta, ejecuta su `desmontar` al momento y descarta el resultado.
