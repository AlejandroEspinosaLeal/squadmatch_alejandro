import {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  borrar,
} from "../almacen.js";
import {
  obtenerSesion,
  guardarSesion,
  cerrarSesion,
  suscribirCambiosSesion,
} from "../sesion.js";
import {
  validarNombre,
  validarEmail,
  validarPassword,
  validarRepetirPassword,
  validarFechaNacimiento,
  validarCondiciones,
} from "../validacion.js";
import {
  pintarUsuarios,
  pintarEstadoContenedor,
  mostrarMensajeEstado,
  ocultarMensajeEstado,
  mostrarErrorCampo,
  limpiarErroresFormulario,
} from "../ui.js";

function formatearFechaISO(fechaTexto) {
  const fecha = new Date(fechaTexto);
  const anio = fecha.getFullYear();
  const mesNum = fecha.getMonth() + 1;
  const diaNum = fecha.getDate();
  const mes = mesNum < 10 ? `0${mesNum}` : `${mesNum}`;
  const dia = diaNum < 10 ? `0${diaNum}` : `${diaNum}`;
  return `${anio}-${mes}-${dia}`;
}

export const vistaUsuarios = {
  titulo: "Usuarios",
  plantilla: "#tpl-usuarios",

  montar(contenedor, { query } = {}) {
    const formRegistro = contenedor.querySelector("#form-registro");
    const formLogin = contenedor.querySelector("#form-login");
    const contenedorUsuarios = contenedor.querySelector("#listado-usuarios");

    const tabRegistro = contenedor.querySelector("#tab-registro");
    const tabLogin = contenedor.querySelector("#tab-login");
    const tituloForm = contenedor.querySelector("#titulo-form-registro");

    const inputUsername = contenedor.querySelector("#reg-username");
    const inputEmail = contenedor.querySelector("#reg-email");
    const grupoPasswords = contenedor.querySelector("#grupo-passwords");
    const inputPassword = contenedor.querySelector("#reg-password");
    const inputPassword2 = contenedor.querySelector("#reg-password2");
    const inputFecha = contenedor.querySelector("#reg-fecha");
    const inputCondiciones = contenedor.querySelector("#reg-condiciones");
    const estadoRegistro = contenedor.querySelector("#estado-guardado-registro");
    const btnSubmit = contenedor.querySelector("#btn-submit-registro");
    const btnCancelar = contenedor.querySelector("#btn-cancelar-edicion");

    const inputLoginUsername = contenedor.querySelector("#login-username");
    const inputLoginEmail = contenedor.querySelector("#login-email");
    const estadoLogin = contenedor.querySelector("#estado-login");
    const estadoAccionUsuarios = contenedor.querySelector("#estado-accion-usuarios");

    const camposRegistro = [
      inputUsername,
      inputEmail,
      inputPassword,
      inputPassword2,
      inputFecha,
      inputCondiciones,
    ];
    const camposLogin = [inputLoginUsername, inputLoginEmail];

    let activa = true;
    let tocadosRegistro = {};
    let tocadosLogin = {};
    let idEditando = null;
    let cacheUsuarios = [];

    function mostrarPestanaRegistro() {
      tabRegistro.setAttribute("aria-current", "page");
      tabLogin.removeAttribute("aria-current");
      formRegistro.classList.remove("oculto");
      formLogin.classList.add("oculto");
      ocultarMensajeEstado(estadoLogin);
      tituloForm.textContent =
        idEditando !== null ? "Editar usuario" : "Crea tu cuenta";
    }

    function mostrarPestanaLogin() {
      tabLogin.setAttribute("aria-current", "page");
      tabRegistro.removeAttribute("aria-current");
      formLogin.classList.remove("oculto");
      formRegistro.classList.add("oculto");
      ocultarMensajeEstado(estadoRegistro);
      tituloForm.textContent = "Accede a tu cuenta";
    }

    tabRegistro.addEventListener("click", mostrarPestanaRegistro);
    tabLogin.addEventListener("click", mostrarPestanaLogin);

    if (query?.get("tab") === "login") {
      mostrarPestanaLogin();
    }

    async function cargarUsuarios() {
      pintarEstadoContenedor(
        contenedorUsuarios,
        "Cargando usuarios...",
        "cargando"
      );

      try {
        cacheUsuarios = await obtenerTodos("usuarios");
        if (activa) {
          pintarUsuarios(contenedorUsuarios, cacheUsuarios, obtenerSesion() !== null);
        }
      } catch {
        if (activa) {
          pintarEstadoContenedor(
            contenedorUsuarios,
            "Error al cargar los usuarios. Comprueba que json-server está encendido.",
            "error"
          );
        }
      }
    }

    const desuscribirSesion = suscribirCambiosSesion(() => {
      if (idEditando !== null && obtenerSesion() === null) {
        limpiarModoEdicion();
      }
      pintarUsuarios(contenedorUsuarios, cacheUsuarios, obtenerSesion() !== null);
    });

    cargarUsuarios();

    function revisarCampoRegistro(campo) {
      let error = null;

      if (campo.id === "reg-username") {
        const min = Number.parseInt(inputUsername.getAttribute("minlength"));
        const max = Number.parseInt(inputUsername.getAttribute("maxlength"));
        error = validarNombre(inputUsername.value, min, max);
      }

      if (campo.id === "reg-email") {
        const max = Number.parseInt(inputEmail.getAttribute("maxlength"));
        error = validarEmail(inputEmail.value, max);
      }

      if (campo.id === "reg-password" && idEditando === null) {
        const min = Number.parseInt(inputPassword.getAttribute("minlength"));
        const max = Number.parseInt(inputPassword.getAttribute("maxlength"));
        error = validarPassword(inputPassword.value, min, max, true);

        if (tocadosRegistro["reg-password2"]) {
          const errorRep = validarRepetirPassword(
            inputPassword2.value,
            inputPassword.value,
            true
          );
          mostrarErrorCampo(inputPassword2, errorRep);
        }
      }

      if (campo.id === "reg-password2" && idEditando === null) {
        error = validarRepetirPassword(
          inputPassword2.value,
          inputPassword.value,
          true
        );
      }

      if (campo.id === "reg-fecha") {
        const fechaMin = inputFecha.getAttribute("min");
        error = validarFechaNacimiento(inputFecha.value, fechaMin);
      }

      if (campo.id === "reg-condiciones") {
        error = validarCondiciones(inputCondiciones.checked);
      }

      mostrarErrorCampo(campo, error);
      return error;
    }

    camposRegistro.forEach((campo) => {
      campo.addEventListener("blur", () => {
        tocadosRegistro[campo.id] = true;
        revisarCampoRegistro(campo);
      });

      const eventoCambio = campo.type === "checkbox" ? "change" : "input";
      campo.addEventListener(eventoCambio, () => {
        if (tocadosRegistro[campo.id]) {
          revisarCampoRegistro(campo);
        }
      });
    });

    function limpiarModoEdicion() {
      idEditando = null;
      tocadosRegistro = {};
      formRegistro.reset();
      grupoPasswords.classList.remove("oculto");
      inputPassword.required = true;
      inputPassword2.required = true;
      limpiarErroresFormulario(formRegistro);
      ocultarMensajeEstado(estadoRegistro);
      if (!formRegistro.classList.contains("oculto")) {
        tituloForm.textContent = "Crea tu cuenta";
      }
      btnSubmit.textContent = "REGISTRARSE Y CONTINUAR";
      btnCancelar.classList.add("oculto");
    }

    btnCancelar.addEventListener("click", limpiarModoEdicion);

    formRegistro.addEventListener("submit", async (e) => {
      e.preventDefault();
      ocultarMensajeEstado(estadoRegistro);

      let primerError = null;

      camposRegistro.forEach((campo) => {
        if (
          idEditando !== null &&
          (campo.id === "reg-password" || campo.id === "reg-password2")
        ) {
          return;
        }

        tocadosRegistro[campo.id] = true;
        const error = revisarCampoRegistro(campo);
        if (error && !primerError) {
          primerError = campo;
        }
      });

      if (primerError) {
        primerError.focus();
        return;
      }

      const datosUsuario = {
        username: inputUsername.value.trim(),
        email: inputEmail.value.trim(),
        fechaNacimiento: formatearFechaISO(inputFecha.value),
        condiciones: inputCondiciones.checked === true,
      };

      mostrarMensajeEstado(estadoRegistro, "Guardando usuario...", "cargando");

      try {
        if (idEditando !== null) {
          const actualizado = await actualizar(
            "usuarios",
            idEditando,
            datosUsuario
          );
          const sesionActual = obtenerSesion();
          if (sesionActual && sesionActual.id === actualizado.id) {
            guardarSesion(actualizado);
          }
        } else {
          await crear("usuarios", datosUsuario);
        }

        limpiarModoEdicion();
        await cargarUsuarios();
      } catch {
        mostrarMensajeEstado(
          estadoRegistro,
          "No se pudo guardar el usuario porque el servidor no responde. Tus datos siguen en el formulario.",
          "error"
        );
      }
    });

    contenedorUsuarios.addEventListener("click", async (e) => {
      const id = e.target.getAttribute("data-id");
      if (!id || obtenerSesion() === null) {
        return;
      }

      ocultarMensajeEstado(estadoAccionUsuarios);

      if (e.target.classList.contains("boton-editar")) {
        mostrarMensajeEstado(
          estadoAccionUsuarios,
          "Cargando datos del usuario...",
          "cargando"
        );

        try {
          const usuario = await obtenerPorId("usuarios", id);
          ocultarMensajeEstado(estadoAccionUsuarios);

          mostrarPestanaRegistro();
          idEditando = usuario.id;
          tocadosRegistro = {};
          limpiarErroresFormulario(formRegistro);

          inputUsername.value = usuario.username;
          inputEmail.value = usuario.email;
          inputPassword.value = "";
          inputPassword2.value = "";
          inputPassword.required = false;
          inputPassword2.required = false;
          grupoPasswords.classList.add("oculto");
          inputFecha.value = usuario.fechaNacimiento;
          inputCondiciones.checked = usuario.condiciones === true;

          tituloForm.textContent = `Editar usuario: ${usuario.username}`;
          btnSubmit.textContent = "GUARDAR CAMBIOS";
          btnCancelar.classList.remove("oculto");
          inputUsername.focus();
        } catch {
          mostrarMensajeEstado(
            estadoAccionUsuarios,
            "No se ha podido cargar el usuario para editarlo.",
            "error"
          );
        }
      }

      if (e.target.classList.contains("boton-borrar")) {
        const confirmar = confirm("¿Seguro que quieres borrar este usuario?");
        if (!confirmar) {
          return;
        }

        mostrarMensajeEstado(
          estadoAccionUsuarios,
          "Borrando usuario...",
          "cargando"
        );

        try {
          await borrar("usuarios", id);
          ocultarMensajeEstado(estadoAccionUsuarios);

          const idNumero = Number.parseInt(id);
          if (idEditando === idNumero) {
            limpiarModoEdicion();
          }

          const sesionActual = obtenerSesion();
          if (sesionActual && sesionActual.id === idNumero) {
            cerrarSesion();
          }

          await cargarUsuarios();
        } catch {
          mostrarMensajeEstado(
            estadoAccionUsuarios,
            "No se pudo borrar el usuario porque el servidor no responde.",
            "error"
          );
        }
      }
    });

    function revisarCampoLogin(campo) {
      let error = null;

      if (campo.id === "login-username") {
        const min = Number.parseInt(inputLoginUsername.getAttribute("minlength"));
        const max = Number.parseInt(inputLoginUsername.getAttribute("maxlength"));
        error = validarNombre(inputLoginUsername.value, min, max);
      }

      if (campo.id === "login-email") {
        const max = Number.parseInt(inputLoginEmail.getAttribute("maxlength"));
        error = validarEmail(inputLoginEmail.value, max);
      }

      mostrarErrorCampo(campo, error);
      return error;
    }

    camposLogin.forEach((campo) => {
      campo.addEventListener("blur", () => {
        tocadosLogin[campo.id] = true;
        revisarCampoLogin(campo);
      });

      campo.addEventListener("input", () => {
        if (tocadosLogin[campo.id]) {
          revisarCampoLogin(campo);
        }
      });
    });

    formLogin.addEventListener("submit", async (e) => {
      e.preventDefault();
      ocultarMensajeEstado(estadoLogin);

      let primerError = null;

      camposLogin.forEach((campo) => {
        tocadosLogin[campo.id] = true;
        const error = revisarCampoLogin(campo);
        if (error && !primerError) {
          primerError = campo;
        }
      });

      if (primerError) {
        primerError.focus();
        return;
      }

      const parametros = new URLSearchParams();
      parametros.set("username", inputLoginUsername.value.trim());
      parametros.set("email", inputLoginEmail.value.trim());

      mostrarMensajeEstado(estadoLogin, "Comprobando usuario...", "cargando");

      try {
        const encontrados = await obtenerTodos("usuarios", parametros);

        if (encontrados.length === 0) {
          mostrarMensajeEstado(
            estadoLogin,
            "No existe ningún usuario con ese nombre y correo.",
            "error"
          );
          return;
        }

        ocultarMensajeEstado(estadoLogin);
        formLogin.reset();
        tocadosLogin = {};
        limpiarErroresFormulario(formLogin);
        guardarSesion(encontrados[0]);

        const returnTo = query?.get("returnTo");
        if (returnTo) {
          window.location.hash = returnTo.startsWith("/")
            ? `#${returnTo}`
            : `#/${returnTo}`;
        }
      } catch {
        mostrarMensajeEstado(
          estadoLogin,
          "No se ha podido comprobar el acceso porque el servidor no responde.",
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

export default vistaUsuarios;
