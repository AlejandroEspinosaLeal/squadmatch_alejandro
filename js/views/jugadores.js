import { obtenerTodos, obtenerPorId, obtenerTexto } from "../almacen.js";
import {
  pintarListado,
  pintarDetalle,
  pintarOpcionesJuegos,
  pintarEstadoContenedor,
} from "../ui.js";

export const vistaJugadores = {
  titulo: "Jugadores Compatibles",
  plantilla: "#tpl-jugadores",

  async montar(contenedor, { params } = {}) {
    const contenedorDetalle = contenedor.querySelector("#detalle-jugador");
    const cajaAyuda = contenedor.querySelector("#caja-ayuda");
    const inputBuscador = contenedor.querySelector("#buscador-texto");
    const selectJuego = contenedor.querySelector("#filtro-juego");
    const selectOrden = contenedor.querySelector("#ordenar-jugadores");
    const checkMicro = contenedor.querySelector("#filtro-micro");
    const recuento = contenedor.querySelector("#recuento-jugadores");
    const contenedorListado = contenedor.querySelector("#listado-jugadores");

    let activa = true;
    let listaJuegos = [];
    let idPeticionActual = 0;

    cargarGuiaAyuda();

    async function cargarGuiaAyuda() {
      if (!cajaAyuda) {
        return;
      }

      try {
        const texto = await obtenerTexto("ayuda.txt");
        if (activa) {
          cajaAyuda.textContent = texto.trim();
        }
      } catch {
        if (activa) {
          cajaAyuda.textContent = "No se ha podido cargar el archivo ayuda.txt.";
        }
      }
    }

    async function mostrarDetalleJugador(jugador) {
      pintarEstadoContenedor(contenedorDetalle, "Cargando ficha...", "cargando");

      try {
        const jugadorActualizado = await obtenerPorId("jugadores", jugador.id);
        const juego = await obtenerPorId("juegos", jugadorActualizado.juegoId);
        if (activa) {
          pintarDetalle(contenedorDetalle, jugadorActualizado, juego);
        }
      } catch {
        if (activa) {
          pintarEstadoContenedor(
            contenedorDetalle,
            "No se pudo cargar la ficha. Comprueba que json-server está en marcha (npm run api).",
            "error",
          );
        }
      }
    }

    function irADetalle(jugador) {
      window.location.hash = `#/jugadores/${jugador.id}`;
    }

    async function cargarJugadoresFiltrados() {
      idPeticionActual = idPeticionActual + 1;
      const peticion = idPeticionActual;

      pintarEstadoContenedor(contenedorListado, "Cargando jugadores...", "cargando");

      const parametros = new URLSearchParams();
      const texto = inputBuscador.value.trim();

      if (texto !== "") {
        parametros.set("q", texto);
      }

      if (selectJuego.value !== "") {
        parametros.set("juegoId", selectJuego.value);
      }

      if (checkMicro.checked) {
        parametros.set("microfono", "true");
      }

      const partesOrden = selectOrden.value.split("-");
      parametros.set("_sort", partesOrden[0]);
      parametros.set("_order", partesOrden[1]);

      try {
        if (listaJuegos.length === 0) {
          listaJuegos = await obtenerTodos("juegos");
          pintarOpcionesJuegos(selectJuego, listaJuegos);
        }

        const listaJugadores = await obtenerTodos("jugadores", parametros);

        if (!activa || peticion !== idPeticionActual) {
          return;
        }

        pintarListado(
          contenedorListado,
          listaJugadores,
          listaJuegos,
          irADetalle,
        );
      } catch {
        if (!activa || peticion !== idPeticionActual) {
          return;
        }

        if (recuento) {
          recuento.textContent = "";
        }

        pintarEstadoContenedor(
          contenedorListado,
          "No se ha podido conectar con el servidor. Arranca la API con npm run api.",
          "error",
        );
      }
    }

    inputBuscador.addEventListener("input", cargarJugadoresFiltrados);
    selectJuego.addEventListener("change", cargarJugadoresFiltrados);
    selectOrden.addEventListener("change", cargarJugadoresFiltrados);
    checkMicro.addEventListener("change", cargarJugadoresFiltrados);

    await cargarJugadoresFiltrados();

    if (activa && params?.id) {
      mostrarDetalleJugador({ id: params.id });
    }

    return () => {
      activa = false;
    };
  },
};

export default vistaJugadores;
