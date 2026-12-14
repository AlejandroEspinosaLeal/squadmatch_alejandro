import { obtenerTodos, crear, borrar } from "../almacen.js";
import { obtenerSesion, suscribirCambiosSesion } from "../sesion.js";
import {
  validarNombre,
  validarEmail,
  validarTelefono,
  validarMotivo,
  validarMensaje,
} from "../validacion.js";
import {
  pintarMensajes,
  pintarEstadoContenedor,
  mostrarMensajeEstado,
  ocultarMensajeEstado,
  mostrarErrorCampo,
  limpiarErroresFormulario,
} from "../ui.js";

const CLAVE_CONTACTO = "ultimoContacto";

function formatearFechaISO(fechaTexto) {
  const fecha = new Date(fechaTexto);
  const anio = fecha.getFullYear();
  const mesNum = fecha.getMonth() + 1;
  const diaNum = fecha.getDate();
  const mes = mesNum < 10 ? `0${mesNum}` : `${mesNum}`;
  const dia = diaNum < 10 ? `0${diaNum}` : `${diaNum}`;
  return `${anio}-${mes}-${dia}`;
}

function guardarUltimoContacto(nombre, email, telefono = "") {
  const hoy = new Date();
  const msSieteDias = 7 * 24 * 60 * 60 * 1000;
  const fechaCaducidad = new Date(hoy.getTime() + msSieteDias);
  const telefonoValido =
    telefono !== "" && validarTelefono(telefono, false) === null ? telefono : "";

  const recuerdo = {
    nombre: nombre,
    email: email,
    telefono: telefonoValido,
    caducidad: formatearFechaISO(fechaCaducidad),
  };
  localStorage.setItem(CLAVE_CONTACTO, JSON.stringify(recuerdo));
}

function rellenarUltimoContacto(inputNombre, inputEmail, inputTelefono) {
  const guardado = localStorage.getItem(CLAVE_CONTACTO);
  if (!guardado) {
    return;
  }

  let recuerdo;
  try {
    recuerdo = JSON.parse(guardado);
  } catch {
    localStorage.removeItem(CLAVE_CONTACTO);
    return;
  }

  const hoy = new Date();
  const limite = new Date(recuerdo.caducidad);

  if (hoy > limite) {
    localStorage.removeItem(CLAVE_CONTACTO);
    return;
  }

  inputNombre.value = recuerdo.nombre || "";
  inputEmail.value = recuerdo.email || "";
  if (inputTelefono) {
    inputTelefono.value = recuerdo.telefono || "";
  }
}

export const vistaContacto = {
  titulo: "Contacto",
  plantilla: "#tpl-contacto",

  montar(contenedor) {
    const formContacto = contenedor.querySelector("#form-contacto");
    const contenedorMensajes = contenedor.querySelector("#listado-mensajes");

    const inputNombre = contenedor.querySelector("#con-nombre");
    const inputEmail = contenedor.querySelector("#con-email");
    const inputTelefono = contenedor.querySelector("#con-telefono");
    const inputLlamar = contenedor.querySelector("#con-llamar");
    const selectMotivo = contenedor.querySelector("#con-motivo");
    const textareaMensaje = contenedor.querySelector("#con-mensaje");
    const contador = contenedor.querySelector("#contador-mensaje");
    const estadoGuardado = contenedor.querySelector("#estado-guardado-contacto");
    const estadoAccionMensajes = contenedor.querySelector("#estado-accion-mensajes");

    const minMensaje = Number.parseInt(textareaMensaje.getAttribute("minlength"));
    const maxMensaje = Number.parseInt(textareaMensaje.getAttribute("maxlength"));

    const campos = [
      inputNombre,
      inputEmail,
      inputTelefono,
      selectMotivo,
      textareaMensaje,
    ];

    let activa = true;
    let camposTocados = {};
    let cacheMensajes = [];

    rellenarUltimoContacto(inputNombre, inputEmail, inputTelefono);

    async function cargarMensajes() {
      pintarEstadoContenedor(
        contenedorMensajes,
        "Cargando mensajes...",
        "cargando"
      );

      try {
        cacheMensajes = await obtenerTodos("mensajes");
        if (activa) {
          pintarMensajes(contenedorMensajes, cacheMensajes, obtenerSesion() !== null);
        }
      } catch {
        if (activa) {
          pintarEstadoContenedor(
            contenedorMensajes,
            "Error al cargar los mensajes. Comprueba que json-server está encendido.",
            "error"
          );
        }
      }
    }

    const desuscribirSesion = suscribirCambiosSesion(() => {
      pintarMensajes(contenedorMensajes, cacheMensajes, obtenerSesion() !== null);
    });

    cargarMensajes();

    function actualizarContador() {
      contador.textContent = `${textareaMensaje.value.length} / ${maxMensaje}`;
    }

    function revisarCampoContacto(campo) {
      let error = null;

      if (campo.id === "con-nombre") {
        const min = Number.parseInt(inputNombre.getAttribute("minlength"));
        const max = Number.parseInt(inputNombre.getAttribute("maxlength"));
        error = validarNombre(inputNombre.value, min, max);
      }

      if (campo.id === "con-email") {
        const max = Number.parseInt(inputEmail.getAttribute("maxlength"));
        error = validarEmail(inputEmail.value, max);
      }

      if (campo.id === "con-telefono") {
        error = validarTelefono(inputTelefono.value, inputTelefono.required);
      }

      if (campo.id === "con-motivo") {
        error = validarMotivo(selectMotivo.value);
      }

      if (campo.id === "con-mensaje") {
        error = validarMensaje(textareaMensaje.value, minMensaje, maxMensaje);
      }

      mostrarErrorCampo(campo, error);
      return error;
    }

    campos.forEach((campo) => {
      campo.addEventListener("blur", () => {
        camposTocados[campo.id] = true;
        revisarCampoContacto(campo);
      });

      campo.addEventListener("input", () => {
        if (campo.id === "con-mensaje") {
          actualizarContador();
        }
        if (camposTocados[campo.id]) {
          revisarCampoContacto(campo);
        }
      });
    });

    inputLlamar.addEventListener("change", () => {
      inputTelefono.required = inputLlamar.checked;
      if (camposTocados["con-telefono"] || inputLlamar.checked) {
        camposTocados["con-telefono"] = true;
        revisarCampoContacto(inputTelefono);
      }
    });

    formContacto.addEventListener("submit", async (e) => {
      e.preventDefault();
      ocultarMensajeEstado(estadoGuardado);

      let primerError = null;

      campos.forEach((campo) => {
        camposTocados[campo.id] = true;
        const error = revisarCampoContacto(campo);
        if (error && !primerError) {
          primerError = campo;
        }
      });

      if (primerError) {
        primerError.focus();
        return;
      }

      const nuevoMensaje = {
        nombre: inputNombre.value.trim(),
        email: inputEmail.value.trim(),
        telefono: inputTelefono.value.trim(),
        preferenciaLlamada: inputLlamar.checked === true,
        motivo: selectMotivo.value,
        mensaje: textareaMensaje.value.trim(),
      };

      mostrarMensajeEstado(estadoGuardado, "Enviando mensaje...", "cargando");

      try {
        await crear("mensajes", nuevoMensaje);
        guardarUltimoContacto(nuevoMensaje.nombre, nuevoMensaje.email, nuevoMensaje.telefono);

        ocultarMensajeEstado(estadoGuardado);
        formContacto.reset();
        inputTelefono.required = false;
        camposTocados = {};
        limpiarErroresFormulario(formContacto);
        actualizarContador();
        rellenarUltimoContacto(inputNombre, inputEmail, inputTelefono);
        await cargarMensajes();
      } catch {
        mostrarMensajeEstado(
          estadoGuardado,
          "No se pudo enviar el mensaje porque el servidor no responde. No se ha borrado lo que escribiste.",
          "error"
        );
      }
    });

    contenedorMensajes.addEventListener("click", async (e) => {
      if (!e.target.classList.contains("boton-borrar") || obtenerSesion() === null) {
        return;
      }

      const id = e.target.getAttribute("data-id");
      if (!id || !confirm("¿Seguro que quieres borrar este mensaje?")) {
        return;
      }

      mostrarMensajeEstado(
        estadoAccionMensajes,
        "Borrando mensaje...",
        "cargando"
      );

      try {
        await borrar("mensajes", id);
        ocultarMensajeEstado(estadoAccionMensajes);
        await cargarMensajes();
      } catch {
        mostrarMensajeEstado(
          estadoAccionMensajes,
          "No se pudo borrar el mensaje porque el servidor no responde.",
          "error"
        );
      }
    });

    return () => {
      activa = false;
      desuscribirSesion();
    };
  },
};

export default vistaContacto;
