export function limpiarHTML(contenedor) {
  if (!contenedor) {
    return;
  }

  while (contenedor.firstChild) {
    contenedor.removeChild(contenedor.firstChild);
  }
}

export function mostrarErrorCampo(campo, textoError) {
  const idParrafo = campo.getAttribute("aria-describedby");
  const parrafoError = document.querySelector(`#${idParrafo}`);

  if (textoError) {
    campo.setAttribute("aria-invalid", "true");
    campo.classList.add("input-error");
    parrafoError.textContent = textoError;
  } else {
    campo.setAttribute("aria-invalid", "false");
    campo.classList.remove("input-error");
    parrafoError.textContent = "";
  }
}

export function limpiarErroresFormulario(formulario) {
  const campos = formulario.querySelectorAll("input, select, textarea");
  campos.forEach((campo) => {
    campo.removeAttribute("aria-invalid");
    campo.classList.remove("input-error");
  });

  const avisos = formulario.querySelectorAll(".field__error");
  avisos.forEach((aviso) => {
    aviso.textContent = "";
  });
}

export function pintarEstadoContenedor(contenedor, texto, tipo) {
  if (!contenedor) {
    return;
  }

  limpiarHTML(contenedor);

  const parrafo = document.createElement("p");

  parrafo.classList.add("alert");
  if (tipo === "error") {
    parrafo.classList.add("alert--error");
  }

  parrafo.textContent = texto;
  contenedor.appendChild(parrafo);
}

export function mostrarMensajeEstado(elemento, texto, tipo) {
  if (!elemento) {
    return;
  }

  elemento.textContent = texto;
  elemento.classList.remove("oculto", "alert--error", "alert--success");

  if (tipo === "error") {
    elemento.classList.add("alert--error");
  } else if (tipo === "success") {
    elemento.classList.add("alert--success");
  }
}

export function ocultarMensajeEstado(elemento) {
  if (!elemento) {
    return;
  }

  elemento.textContent = "";
  elemento.classList.remove("alert--error", "alert--success");
  elemento.classList.add("oculto");
}

export function pintarCabeceraSesion(usuarioSesion, alCerrarSesion) {
  const barraSesion = document.querySelector("#estado-sesion");
  const sidebarAvatar = document.querySelector("#sidebar-avatar");
  const sidebarNombre = document.querySelector("#sidebar-nombre");
  const sidebarEstado = document.querySelector("#sidebar-estado");

  if (barraSesion) {
    limpiarHTML(barraSesion);

    if (usuarioSesion) {
      const texto = document.createElement("span");
      texto.classList.add("field__label");
      texto.textContent = `Sesión: ${usuarioSesion.username}`;

      const btnSalir = document.createElement("button");
      btnSalir.type = "button";
      btnSalir.classList.add("button", "button--secondary");
      btnSalir.textContent = "Cerrar sesión";
      btnSalir.addEventListener("click", alCerrarSesion);

      barraSesion.appendChild(texto);
      barraSesion.appendChild(btnSalir);
    } else {
      const texto = document.createElement("span");
      texto.classList.add("field__label");
      texto.textContent = "Sin sesión iniciada";

      const enlaceLogin = document.createElement("a");
      enlaceLogin.href = "#/usuarios?tab=login";
      enlaceLogin.classList.add("button");
      enlaceLogin.textContent = "Iniciar sesión";

      barraSesion.appendChild(texto);
      barraSesion.appendChild(enlaceLogin);
    }
  }

  if (sidebarAvatar && sidebarNombre && sidebarEstado) {
    if (usuarioSesion) {
      sidebarAvatar.textContent = usuarioSesion.username
        .slice(0, 2)
        .toUpperCase();
      sidebarNombre.textContent = usuarioSesion.username;
      sidebarEstado.textContent = "Sesión activa";
    } else {
      sidebarAvatar.textContent = "IN";
      sidebarNombre.textContent = "Invitado";
      sidebarEstado.textContent = "Sin sesión";
    }
  }
}

export function pintarOpcionesJuegos(selectJuego, listaJuegos) {
  if (!selectJuego) {
    return;
  }

  limpiarHTML(selectJuego);

  const opcionTodos = document.createElement("option");
  opcionTodos.value = "";
  opcionTodos.textContent = "Todos los juegos";
  selectJuego.appendChild(opcionTodos);

  listaJuegos.forEach((juego) => {
    const opcion = document.createElement("option");
    opcion.value = `${juego.id}`;
    opcion.textContent = juego.nombre;
    selectJuego.appendChild(opcion);
  });
}

function crearBaseCard(inicial, titulo, subtitulo) {
  const card = document.createElement("article");
  card.classList.add("player-card");

  const info = document.createElement("div");
  info.classList.add("cluster");

  const avatar = document.createElement("div");
  avatar.classList.add("avatar", "avatar--sm");
  avatar.textContent = inicial;

  const textos = document.createElement("div");
  textos.classList.add("player-card__body");

  const nombre = document.createElement("p");
  nombre.classList.add("player-card__name");
  nombre.textContent = titulo;

  const datos = document.createElement("p");
  datos.classList.add("player-card__meta");
  datos.textContent = subtitulo;

  textos.appendChild(nombre);
  textos.appendChild(datos);

  info.appendChild(avatar);
  info.appendChild(textos);

  card.appendChild(info);

  return card;
}

export function crearCardJugador(jugador, listaJuegos, alPulsarCard) {
  const juego = listaJuegos.find((item) => item.id === jugador.juegoId);
  const nombreJuego = juego ? juego.nombre : "Juego desconocido";
  const textoMicro = jugador.microfono ? "Micrófono activo" : "Sin micrófono";

  const card = crearBaseCard(
    jugador.gamerTag[0].toUpperCase(),
    `${jugador.gamerTag} · Rol: ${jugador.rol}`,
    `${nombreJuego} · ${jugador.rango} · ★ ${jugador.karma} · ${textoMicro}`
  );

  const boton = document.createElement("button");
  boton.type = "button";
  boton.classList.add("button");
  boton.textContent = "Ver detalle";

  card.appendChild(boton);

  card.addEventListener("click", () => {
    alPulsarCard(jugador);
  });

  return card;
}

export function pintarListado(contenedor, lista, listaJuegos, alPulsarCard) {
  if (!contenedor) {
    return;
  }

  limpiarHTML(contenedor);

  const seccion = contenedor.closest("section");
  const recuento =
    (seccion && seccion.querySelector("#recuento-jugadores")) ||
    document.querySelector("#recuento-jugadores");
  if (recuento) {
    recuento.textContent = `${lista.length} jugadores`;
  }

  if (lista.length === 0) {
    pintarEstadoContenedor(
      contenedor,
      "No se han encontrado jugadores con esos criterios.",
      "vacio"
    );
    return;
  }

  lista.forEach((jugador) => {
    const card = crearCardJugador(jugador, listaJuegos, alPulsarCard);
    contenedor.appendChild(card);
  });
}

export function pintarDetalle(contenedor, jugador, juego) {
  if (!contenedor) {
    return;
  }

  limpiarHTML(contenedor);

  const ficha = document.createElement("div");
  ficha.classList.add("panel", "stack");

  const nombre = document.createElement("h3");
  nombre.textContent = jugador.gamerTag;

  const estado = document.createElement("p");
  estado.classList.add("badge");
  if (jugador.verificado) {
    estado.classList.add("badge--selected");
  }
  estado.textContent = jugador.verificado
    ? "Cuenta verificada"
    : "Sin verificar";

  const parrafoJuego = document.createElement("p");
  parrafoJuego.textContent = juego
    ? `Juego: ${juego.nombre} (${juego.modo})`
    : "Juego: No disponible";

  const parrafoPlataforma = document.createElement("p");
  parrafoPlataforma.textContent = juego
    ? `Plataforma: ${juego.desarrollador} · ${juego.plataforma}`
    : "Plataforma: No disponible";

  const parrafoRango = document.createElement("p");
  parrafoRango.textContent = `Rango: ${jugador.rango}`;

  const parrafoRol = document.createElement("p");
  parrafoRol.textContent = `Rol: ${jugador.rol}`;

  const parrafoKarma = document.createElement("p");
  parrafoKarma.textContent = `Karma: ★ ${jugador.karma} (${jugador.valoraciones} valoraciones)`;

  const parrafoCompatibilidad = document.createElement("p");
  parrafoCompatibilidad.textContent = `Compatibilidad: ${jugador.compatibilidad}%`;

  const parrafoMicro = document.createElement("p");
  parrafoMicro.textContent = jugador.microfono
    ? "Comunicación: Micrófono activo"
    : "Comunicación: Solo chat";

  const parrafoHorario = document.createElement("p");
  parrafoHorario.textContent = `Horario: ${jugador.horario}`;

  const parrafoEspecialidad = document.createElement("p");
  parrafoEspecialidad.textContent = `Especialidad: ${jugador.especialidad}`;

  const parrafoNota = document.createElement("p");
  parrafoNota.classList.add("alert");
  parrafoNota.textContent = jugador.nota;

  ficha.appendChild(nombre);
  ficha.appendChild(estado);
  ficha.appendChild(parrafoJuego);
  ficha.appendChild(parrafoPlataforma);
  ficha.appendChild(parrafoRango);
  ficha.appendChild(parrafoRol);
  ficha.appendChild(parrafoKarma);
  ficha.appendChild(parrafoCompatibilidad);
  ficha.appendChild(parrafoMicro);
  ficha.appendChild(parrafoHorario);
  ficha.appendChild(parrafoEspecialidad);
  ficha.appendChild(parrafoNota);

  contenedor.appendChild(ficha);
}

export function pintarUsuarios(contenedor, listaUsuarios, haySesion) {
  if (!contenedor) {
    return;
  }

  limpiarHTML(contenedor);

  const seccion = contenedor.closest("section");
  const avisoPermisos =
    (seccion && seccion.querySelector("#aviso-permisos-usuarios")) ||
    document.querySelector("#aviso-permisos-usuarios");
  if (avisoPermisos) {
    avisoPermisos.textContent = haySesion
      ? "Sesión activa: puedes editar o borrar usuarios del listado."
      : "Inicia sesión en «Ya soy miembro» para poder editar o borrar usuarios.";
  }

  if (listaUsuarios.length === 0) {
    pintarEstadoContenedor(
      contenedor,
      "No hay usuarios registrados.",
      "vacio"
    );
    return;
  }

  listaUsuarios.forEach((usuario) => {
    const card = crearBaseCard(
      usuario.username[0].toUpperCase(),
      usuario.username,
      `${usuario.email} · Nacimiento: ${usuario.fechaNacimiento}`
    );

    if (haySesion) {
      const acciones = document.createElement("div");
      acciones.classList.add("cluster");

      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.classList.add("button", "button--secondary", "boton-editar");
      btnEditar.setAttribute("data-id", usuario.id);
      btnEditar.textContent = "Editar";

      const btnBorrar = document.createElement("button");
      btnBorrar.type = "button";
      btnBorrar.classList.add("button", "button--danger", "boton-borrar");
      btnBorrar.setAttribute("data-id", usuario.id);
      btnBorrar.textContent = "Borrar";

      acciones.appendChild(btnEditar);
      acciones.appendChild(btnBorrar);
      card.appendChild(acciones);
    }

    contenedor.appendChild(card);
  });
}

export function pintarMensajes(contenedor, listaMensajes, haySesion) {
  if (!contenedor) {
    return;
  }

  limpiarHTML(contenedor);

  const seccion = contenedor.closest("section");
  const avisoPermisos =
    (seccion && seccion.querySelector("#aviso-permisos-mensajes")) ||
    document.querySelector("#aviso-permisos-mensajes");
  if (avisoPermisos) {
    avisoPermisos.textContent = haySesion
      ? "Sesión activa: puedes borrar mensajes enviados."
      : "Inicia sesión en la sección Usuarios para poder borrar mensajes.";
  }

  if (listaMensajes.length === 0) {
    pintarEstadoContenedor(
      contenedor,
      "No hay mensajes enviados.",
      "vacio"
    );
    return;
  }

  listaMensajes.forEach((item) => {
    const card = document.createElement("article");
    card.classList.add("panel");

    const cabecera = document.createElement("div");
    cabecera.classList.add("chat-header");

    const autor = document.createElement("h3");
    autor.textContent = `${item.nombre} · ${item.email}`;
    cabecera.appendChild(autor);

    if (haySesion) {
      const btnBorrar = document.createElement("button");
      btnBorrar.type = "button";
      btnBorrar.classList.add("button", "button--danger", "boton-borrar");
      btnBorrar.setAttribute("data-id", item.id);
      btnBorrar.textContent = "Borrar";
      cabecera.appendChild(btnBorrar);
    }

    const parrafoMotivo = document.createElement("p");
    parrafoMotivo.classList.add("badge");
    parrafoMotivo.textContent = item.motivo;

    const parrafoTel = document.createElement("p");
    parrafoTel.classList.add("player-card__meta");
    if (item.telefono !== "") {
      parrafoTel.textContent = item.preferenciaLlamada
        ? `Teléfono: ${item.telefono} (Prefiere llamada)`
        : `Teléfono: ${item.telefono}`;
    } else {
      parrafoTel.textContent = "Sin teléfono";
    }

    const parrafoMensaje = document.createElement("p");
    parrafoMensaje.classList.add("message");
    parrafoMensaje.textContent = item.mensaje;

    card.appendChild(cabecera);
    card.appendChild(parrafoMotivo);
    card.appendChild(parrafoTel);
    card.appendChild(parrafoMensaje);

    contenedor.appendChild(card);
  });
}
