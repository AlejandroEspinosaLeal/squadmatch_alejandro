const URL_API = "http://localhost:3000";

export async function obtenerTodos(coleccion, parametros) {
  let url = `${URL_API}/${coleccion}`;

  if (parametros && parametros.toString() !== "") {
    url = `${url}?${parametros.toString()}`;
  }

  const respuesta = await fetch(url, {
    method: "GET",
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al obtener ${coleccion}`);
  }

  return respuesta.json();
}

export async function obtenerPorId(coleccion, id) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: "GET",
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al obtener ${coleccion}/${id}`);
  }

  return respuesta.json();
}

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

export async function actualizar(coleccion, id, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dato),
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al actualizar en ${coleccion}`);
  }

  return respuesta.json();
}

export async function borrar(coleccion, id) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: "DELETE",
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al borrar en ${coleccion}`);
  }

  return respuesta.json();
}

export async function obtenerTexto(ruta) {
  const respuesta = await fetch(ruta, {
    method: "GET",
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al cargar ${ruta}`);
  }

  return respuesta.text();
}
