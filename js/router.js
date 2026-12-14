import { obtenerSesion } from "./sesion.js";

export class Router {
  #contenedor;
  #rutas;
  #alNavegar;
  #estaAutenticado;
  #desmontarVista = null;
  #rutaActual = null;
  #tokenRender = 0;
  #iniciado = false;
  #manejadorHashChange = () => {
    this.#renderizar();
  };

  constructor({
    contenedor,
    rutas,
    alNavegar = null,
    estaAutenticado = () => obtenerSesion() !== null,
  }) {
    if (!contenedor) {
      throw new Error("Router necesita un contenedor, por ejemplo #app.");
    }
    if (!Array.isArray(rutas) || rutas.length === 0) {
      throw new Error("Router necesita al menos una ruta registrada.");
    }

    this.#contenedor = contenedor;
    this.#rutas = rutas;
    this.#alNavegar = alNavegar;
    this.#estaAutenticado = estaAutenticado;
  }

  iniciar() {
    if (this.#iniciado) {
      return;
    }
    this.#iniciado = true;
    window.addEventListener("hashchange", this.#manejadorHashChange);
    this.#renderizar();
  }

  destruir() {
    if (!this.#iniciado) {
      return;
    }
    window.removeEventListener("hashchange", this.#manejadorHashChange);
    this.#iniciado = false;
    this.#tokenRender += 1;
    this.#desmontarVista?.();
    this.#desmontarVista = null;
  }

  navegar(ruta) {
    const destino = ruta.startsWith("#")
      ? ruta
      : `#${ruta.startsWith("/") ? ruta : `/${ruta}`}`;

    if (window.location.hash === destino) {
      this.#renderizar();
    } else {
      window.location.hash = destino;
    }
  }

  get rutaActual() {
    return this.#rutaActual;
  }

  #parsearHash() {
    const hash = window.location.hash || "";
    const sinHash = hash.startsWith("#") ? hash.slice(1) : hash;
    const indiceQuery = sinHash.indexOf("?");
    const rutaCruda = indiceQuery === -1 ? sinHash : sinHash.slice(0, indiceQuery);
    const queryCruda = indiceQuery === -1 ? "" : sinHash.slice(indiceQuery + 1);
    const conBarra = rutaCruda.startsWith("/") ? rutaCruda : `/${rutaCruda}`;
    const ruta = conBarra.length > 1 ? conBarra.replace(/\/+$/, "") : conBarra;

    return { ruta, query: new URLSearchParams(queryCruda) };
  }

  #buscarCoincidencia(ruta) {
    for (const rutaDef of this.#rutas) {
      const params = this.#emparejar(rutaDef.patron, ruta);
      if (params) {
        return { rutaDef, params };
      }
    }
    return null;
  }

  #emparejar(patron, ruta) {
    if (patron === "*") {
      return {};
    }

    const patronSegmentos = patron.split("/").filter(Boolean);
    const rutaSegmentos = ruta.split("/").filter(Boolean);

    const resolver = (i, j, params) => {
      if (i === patronSegmentos.length) {
        return j === rutaSegmentos.length ? params : null;
      }

      const segmentoPatron = patronSegmentos[i];

      if (segmentoPatron.startsWith(":")) {
        const opcional = segmentoPatron.endsWith("?");
        const nombre = opcional
          ? segmentoPatron.slice(1, -1)
          : segmentoPatron.slice(1);

        if (j < rutaSegmentos.length) {
          const conValor = resolver(i + 1, j + 1, {
            ...params,
            [nombre]: rutaSegmentos[j],
          });
          if (conValor) {
            return conValor;
          }
        }

        return opcional ? resolver(i + 1, j, params) : null;
      }

      if (j >= rutaSegmentos.length || segmentoPatron !== rutaSegmentos[j]) {
        return null;
      }

      return resolver(i + 1, j + 1, params);
    };

    return resolver(0, 0, {});
  }

  async #renderizar() {
    this.#tokenRender += 1;
    const token = this.#tokenRender;

    let { ruta, query } = this.#parsearHash();
    let coincidencia = this.#buscarCoincidencia(ruta);

    let saltos = 0;
    while (coincidencia?.rutaDef.redireccion && saltos < 5) {
      saltos += 1;
      window.history.replaceState(
        null,
        "",
        `#${coincidencia.rutaDef.redireccion}`,
      );
      ({ ruta, query } = this.#parsearHash());
      coincidencia = this.#buscarCoincidencia(ruta);
    }

    if (!coincidencia) {
      return;
    }

    const { rutaDef, params } = coincidencia;

    if (rutaDef.protegida && !this.#estaAutenticado()) {
      const returnTo = encodeURIComponent(
        query.toString() ? `${ruta}?${query}` : ruta,
      );
      window.location.hash = `#/usuarios?tab=login&returnTo=${returnTo}`;
      return;
    }

    this.#desmontarVista?.();
    this.#desmontarVista = null;
    this.#rutaActual = ruta;
    this.#contenedor.innerHTML = "";

    const { vista } = rutaDef;

    if (vista.plantilla) {
      const plantilla = document.querySelector(vista.plantilla);
      if (plantilla) {
        this.#contenedor.appendChild(plantilla.content.cloneNode(true));
      }
    }

    if (this.#alNavegar) {
      this.#alNavegar({ ruta, params, query, rutaDef, vista });
    }

    try {
      const desmontar = vista.montar
        ? await vista.montar(this.#contenedor, { params, query, ruta })
        : null;

      if (token !== this.#tokenRender) {
        if (typeof desmontar === "function") {
          desmontar();
        }
        return;
      }

      this.#desmontarVista =
        typeof desmontar === "function" ? desmontar : null;
    } catch (error) {
      if (token !== this.#tokenRender) {
        return;
      }
      console.error("Error al montar la vista:", error);
      this.#contenedor.innerHTML = "";
      const parrafo = document.createElement("p");
      parrafo.className = "estado-error";
      parrafo.textContent = "Ha ocurrido un error al cargar esta sección.";
      this.#contenedor.appendChild(parrafo);
    }
  }
}
