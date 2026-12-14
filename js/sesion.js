const CLAVE_SESION = "usuarioSesion";
const suscriptores = new Set();

export function obtenerSesion() {
  const guardado = sessionStorage.getItem(CLAVE_SESION);
  if (!guardado) {
    return null;
  }

  try {
    return JSON.parse(guardado);
  } catch {
    sessionStorage.removeItem(CLAVE_SESION);
    return null;
  }
}

export function guardarSesion(usuario) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  notificarCambiosSesion(usuario);
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  notificarCambiosSesion(null);
}

export function suscribirCambiosSesion(callback) {
  suscriptores.add(callback);
  return () => {
    suscriptores.delete(callback);
  };
}

function notificarCambiosSesion(usuarioSesion) {
  suscriptores.forEach((callback) => {
    callback(usuarioSesion);
  });
}
