import { Router } from "./router.js";
import { vistaJugadores } from "./views/jugadores.js";
import { vistaNoEncontrada } from "./views/noEncontrada.js";
import {
  obtenerSesion,
  cerrarSesion,
  suscribirCambiosSesion,
} from "./sesion.js";
import { pintarCabeceraSesion } from "./ui.js";

const rutas = [
  { patron: "/", redireccion: "/jugadores" },
  { patron: "/jugadores", vista: vistaJugadores, nav: "/jugadores" },
  { patron: "/jugadores/:id", vista: vistaJugadores, nav: "/jugadores" },
  // Aquí se registran las rutas de Usuarios y Contacto
  // (esta última con protegida: true) al montar sus vistas.
  { patron: "*", vista: vistaNoEncontrada },
];

document.addEventListener("DOMContentLoaded", () => {
  actualizarBarraSesion();
  suscribirCambiosSesion(() => {
    actualizarBarraSesion();
  });

  const contenedor = document.querySelector("#app");
  if (!contenedor) {
    return;
  }

  const router = new Router({
    contenedor,
    rutas,
    alNavegar: actualizarShellPorRuta,
  });
  router.iniciar();
});

function actualizarBarraSesion() {
  pintarCabeceraSesion(obtenerSesion(), cerrarSesion);
}

function actualizarShellPorRuta({ vista, rutaDef }) {
  const titulo = vista?.titulo || "SquadMatch";
  const tituloVista = document.querySelector("#titulo-vista");

  if (tituloVista) {
    tituloVista.textContent = titulo;
  }
  document.title = `SquadMatch · ${titulo}`;

  document.querySelectorAll(".navegacion .enlace").forEach((enlace) => {
    enlace.classList.toggle("activo", enlace.dataset.nav === rutaDef.nav);
  });
}
