import {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  borrar,
  obtenerTexto,
} from "./almacen.js";
import {
  obtenerSesion,
  guardarSesion,
  cerrarSesion,
  suscribirCambiosSesion,
} from "./sesion.js";
import {
  validarNombre,
  validarEmail,
  validarPassword,
  validarRepetirPassword,
  validarFechaNacimiento,
  validarCondiciones,
  validarTelefono,
  validarMotivo,
  validarMensaje,
} from "./validacion.js";
import {
  pintarListado,
  pintarDetalle,
  pintarOpcionesJuegos,
  pintarUsuarios,
  pintarMensajes,
  pintarCabeceraSesion,
  pintarEstadoContenedor,
  mostrarMensajeEstado,
  ocultarMensajeEstado,
  mostrarErrorCampo,
  limpiarErroresFormulario,
} from "./ui.js";

const CLAVE_CONTACTO = "ultimoContacto";

document.addEventListener("DOMContentLoaded", () => {
  actualizarBarraSesion();
  suscribirCambiosSesion(() => {
    actualizarBarraSesion();
  });
  iniciarJugadores();
  iniciarRegistroUsuarios();
  iniciarContacto();
});

function actualizarBarraSesion() {
  pintarCabeceraSesion(obtenerSesion(), cerrarSesion);
}

function formatearFechaISO(fechaTexto) {
  const fecha = new Date(fechaTexto);
  const anio = fecha.getFullYear();
  const mesNum = fecha.getMonth() + 1;
  const diaNum = fecha.getDate();
  const mes = mesNum < 10 ? `0${mesNum}` : `${mesNum}`;
  const dia = diaNum < 10 ? `0${diaNum}` : `${diaNum}`;
  return `${anio}-${mes}-${dia}`;
}

async function iniciarJugadores() {
  const contenedor = document.querySelector("#listado-jugadores");
  if (!contenedor) {
    return;
  }

  const contenedorDetalle = document.querySelector("#detalle-jugador");
  const cajaAyuda = document.querySelector("#caja-ayuda");
  const inputBuscador = document.querySelector("#buscador-texto");
  const selectJuego = document.querySelector("#filtro-juego");
  const selectOrden = document.querySelector("#ordenar-jugadores");
  const checkMicro = document.querySelector("#filtro-micro");
  const recuento = document.querySelector("#recuento-jugadores");

  let listaJuegos = [];
  let idPeticionActual = 0;

  cargarGuiaAyuda(cajaAyuda);

  async function mostrarDetalleJugador(jugador) {
    pintarEstadoContenedor(contenedorDetalle, "Cargando ficha...", "cargando");

    try {
      const jugadorActualizado = await obtenerPorId("jugadores", jugador.id);
      const juego = await obtenerPorId("juegos", jugadorActualizado.juegoId);
      pintarDetalle(contenedorDetalle, jugadorActualizado, juego);
    } catch {
      pintarEstadoContenedor(
        contenedorDetalle,
        "No se pudo cargar la ficha. Comprueba que json-server está en marcha (npm run api).",
        "error"
      );
    }
  }

  async function cargarJugadoresFiltrados() {
    idPeticionActual = idPeticionActual + 1;
    const peticion = idPeticionActual;

    pintarEstadoContenedor(contenedor, "Cargando jugadores...", "cargando");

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

      if (peticion !== idPeticionActual) {
        return;
      }

      pintarListado(contenedor, listaJugadores, listaJuegos, mostrarDetalleJugador);
    } catch {
      if (peticion !== idPeticionActual) {
        return;
      }

      if (recuento) {
        recuento.textContent = "";
      }

      pintarEstadoContenedor(
        contenedor,
        "No se ha podido conectar con el servidor. Arranca la API con npm run api.",
        "error"
      );
    }
  }

  inputBuscador.addEventListener("input", cargarJugadoresFiltrados);
  selectJuego.addEventListener("change", cargarJugadoresFiltrados);
  selectOrden.addEventListener("change", cargarJugadoresFiltrados);
  checkMicro.addEventListener("change", cargarJugadoresFiltrados);

  await cargarJugadoresFiltrados();
}

async function cargarGuiaAyuda(cajaAyuda) {
  if (!cajaAyuda) {
    return;
  }

  try {
    const texto = await obtenerTexto("ayuda.txt");
    cajaAyuda.textContent = texto.trim();
  } catch {
    cajaAyuda.textContent = "No se ha podido cargar el archivo ayuda.txt.";
  }
}

function iniciarRegistroUsuarios() {
  const formRegistro = document.querySelector("#form-registro");
  const formLogin = document.querySelector("#form-login");
  const contenedorUsuarios = document.querySelector("#listado-usuarios");

  if (!formRegistro || !formLogin || !contenedorUsuarios) {
    return;
  }

  const tabRegistro = document.querySelector("#tab-registro");
  const tabLogin = document.querySelector("#tab-login");
  const tituloForm = document.querySelector("#titulo-form-registro");

  const inputUsername = document.querySelector("#reg-username");
  const inputEmail = document.querySelector("#reg-email");
  const grupoPasswords = document.querySelector("#grupo-passwords");
  const inputPassword = document.querySelector("#reg-password");
  const inputPassword2 = document.querySelector("#reg-password2");
  const inputFecha = document.querySelector("#reg-fecha");
  const inputCondiciones = document.querySelector("#reg-condiciones");
  const estadoRegistro = document.querySelector("#estado-guardado-registro");
  const btnSubmit = document.querySelector("#btn-submit-registro");
  const btnCancelar = document.querySelector("#btn-cancelar-edicion");

  const inputLoginUsername = document.querySelector("#login-username");
  const inputLoginEmail = document.querySelector("#login-email");
  const estadoLogin = document.querySelector("#estado-login");
  const estadoAccionUsuarios = document.querySelector("#estado-accion-usuarios");

  const camposRegistro = [
    inputUsername,
    inputEmail,
    inputPassword,
    inputPassword2,
    inputFecha,
    inputCondiciones,
  ];
  const camposLogin = [inputLoginUsername, inputLoginEmail];

  let tocadosRegistro = {};
  let tocadosLogin = {};
  let idEditando = null;
  let cacheUsuarios = [];

  function mostrarPestanaRegistro() {
    tabRegistro.classList.add("activa");
    tabLogin.classList.remove("activa");
    formRegistro.classList.remove("oculto");
    formLogin.classList.add("oculto");
    ocultarMensajeEstado(estadoLogin);
    tituloForm.textContent =
      idEditando !== null ? "Editar usuario" : "Crea tu cuenta";
  }

  function mostrarPestanaLogin() {
    tabLogin.classList.add("activa");
    tabRegistro.classList.remove("activa");
    formLogin.classList.remove("oculto");
    formRegistro.classList.add("oculto");
    ocultarMensajeEstado(estadoRegistro);
    tituloForm.textContent = "Accede a tu cuenta";
  }

  tabRegistro.addEventListener("click", mostrarPestanaRegistro);
  tabLogin.addEventListener("click", mostrarPestanaLogin);

  if (window.location.hash === "#login") {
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
      pintarUsuarios(contenedorUsuarios, cacheUsuarios, obtenerSesion() !== null);
    } catch {
      pintarEstadoContenedor(
        contenedorUsuarios,
        "Error al cargar los usuarios. Comprueba que json-server está encendido.",
        "error"
      );
    }
  }

  suscribirCambiosSesion(() => {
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
    } catch {
      mostrarMensajeEstado(
        estadoLogin,
        "No se ha podido comprobar el acceso porque el servidor no responde.",
        "error"
      );
    }
  });
}

function iniciarContacto() {
  const formContacto = document.querySelector("#form-contacto");
  const contenedorMensajes = document.querySelector("#listado-mensajes");

  if (!formContacto || !contenedorMensajes) {
    return;
  }

  const inputNombre = document.querySelector("#con-nombre");
  const inputEmail = document.querySelector("#con-email");
  const inputTelefono = document.querySelector("#con-telefono");
  const inputLlamar = document.querySelector("#con-llamar");
  const selectMotivo = document.querySelector("#con-motivo");
  const textareaMensaje = document.querySelector("#con-mensaje");
  const contador = document.querySelector("#contador-mensaje");
  const estadoGuardado = document.querySelector("#estado-guardado-contacto");
  const estadoAccionMensajes = document.querySelector("#estado-accion-mensajes");

  const minMensaje = Number.parseInt(textareaMensaje.getAttribute("minlength"));
  const maxMensaje = Number.parseInt(textareaMensaje.getAttribute("maxlength"));

  const campos = [
    inputNombre,
    inputEmail,
    inputTelefono,
    selectMotivo,
    textareaMensaje,
  ];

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
      pintarMensajes(contenedorMensajes, cacheMensajes, obtenerSesion() !== null);
    } catch {
      pintarEstadoContenedor(
        contenedorMensajes,
        "Error al cargar los mensajes. Comprueba que json-server está encendido.",
        "error"
      );
    }
  }

  suscribirCambiosSesion(() => {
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
      if (campo.id === "con-motivo") {
        console.log("input en motivo", selectMotivo.value)
      }
      if (campo.id === "con-mensaje"){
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


