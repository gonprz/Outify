/**
 * Enrutador propio basado en hash.
 * Gestiona cambios de vista sin recargar la página, rutas con parámetros,
 * rutas protegidas (requieren sesión) y vista 404.
 */
export class Router {
    /**
     * @param {HTMLElement} contenedor Elemento donde se pintan las vistas.
     * @param {Object} deps Dependencias inyectadas (haySesion, renderSesion, etc.).
     */
    constructor(contenedor, deps = {}) {
        this.contenedor = contenedor;
        this.deps = deps;
        this.routes = [];
        this.view404 = null;
        this.vistaActual = null;
    }

    /**
     * Registra una ruta y su vista asociada.
     * @param {string} path Ruta sin hash, ejemplo "/", "/login", "/detalle/:id".
     * @param {Function} view Función que pinta la vista. Recibe (params, contexto).
     * @param {Object} options Opciones, ej. { protected: true } para requerir sesión.
     */
    addRoute(path, view, options = {}) {
        this.routes.push({ path, view, options });
    }

    /**
     * Define la vista que se muestra cuando no hay coincidencia.
     * @param {Function} view Función que pinta la vista 404.
     */
    set404(view) {
        this.view404 = view;
    }

    /**
     * Inicia el enrutador: escucha cambios de hash y dispara la primera navegación.
     */
    start() {
        window.addEventListener("hashchange", () => this.navegar());
        window.addEventListener("load", () => this.navegar());
        // No llamamos a navegar() aquí: el evento 'load' ya se encarga de la navegación inicial
        // y evita la doble ejecución que duplicaba la vista al recargar.
    }

    /**
     * Navega a una ruta específica actualizando el hash.
     * @param {string} path Ruta destino, ejemplo "/login" o "/detalle/3".
     */
    ir(path) {
        const normalizada = path.startsWith("#") ? path : "#" + path;
        window.location.hash = normalizada;
    }

    /**
     * Resuelve la ruta actual del hash y ejecuta la vista correspondiente.
     */
    async navegar() {
        const hash = window.location.hash || "#/";

        // Quitar el '#' inicial para comparar con las rutas registradas (sin #)
        let ruta = hash;
        if (ruta.startsWith("#")) {
            ruta = ruta.slice(1);
        }

        // Quitar posibles query strings (?redirect=...) para buscar solo la ruta base
        const rutaBase = ruta.split("?")[0];

        const rutaEncontrada = this._buscarRuta(rutaBase);

        if (!rutaEncontrada) {
            if (this.view404) {
                this.vistaActual = null;
                this.contenedor.replaceChildren();
                await this.view404({}, this._contexto());
            }
            return;
        }

        // Comprobar si la ruta requiere sesión
        if (rutaEncontrada.options.protected && !this._haySesion()) {
            this.ir("/login?redirect=" + encodeURIComponent(ruta));
            return;
        }

        this.vistaActual = rutaEncontrada;
        this.contenedor.replaceChildren();

        const params = this._extraerParams(rutaEncontrada.path, rutaBase);
        await rutaEncontrada.view(params, this._contexto());

        // Actualizar título y menú activo
        this._actualizarUI(rutaEncontrada.path);
    }

    _buscarRuta(ruta) {
        for (const route of this.routes) {
            const regex = this._pathToRegex(route.path);
            const match = ruta.match(regex);
            if (match) {
                return route;
            }
        }
        return null;
    }

    _pathToRegex(path) {
        // Convierte "/detalle/:id" en una expresión regular que capture el parámetro
        const regexPattern = path
            .replace(/:(\w+)/g, "(?<$1>[^/]+)")
            .replace(/\//g, "\\/");
        return new RegExp("^" + regexPattern + "$");
    }

    _extraerParams(pathRuta, rutaActual) {
        const regex = this._pathToRegex(pathRuta);
        const match = rutaActual.match(regex);
        if (!match) return {};
        const params = {};
        for (const [key, value] of Object.entries(match.groups || {})) {
            params[key] = value;
        }
        return params;
    }

    _haySesion() {
        if (typeof this.deps.haySesion === "function") {
            return this.deps.haySesion();
        }
        return false;
    }

    _contexto() {
        return {
            contenedor: this.contenedor,
            ir: (path) => this.ir(path),
            haySesion: this._haySesion.bind(this),
        };
    }

    _actualizarUI(ruta) {
        document.title = this._tituloParaRuta(ruta);
        this._marcarEnlaceActivo(ruta);
        this._actualizarClasesLayout(ruta);
        if (typeof this.deps.renderSesion === "function") {
            this.deps.renderSesion();
        }
    }

    _actualizarClasesLayout(ruta) {
        const body = document.body;
        const app = this.contenedor;

        // Resetear clases de vista en body (mantener vista base y fondo-marca)
        const clasesBody = body.className.split(" ").filter((c) => !c.startsWith("vista--"));
        body.className = clasesBody.join(" ");

        // Resetear clases de principal en app (mantener principal base)
        const clasesApp = app.className.split(" ").filter((c) => !c.startsWith("principal--"));
        app.className = clasesApp.join(" ");

        // Mapeo de ruta -> clases (coinciden con los HTML originales)
        const layoutMap = {
            "/": { body: "vista--inicio", app: "" },
            "/login": { body: "vista--formulario", app: "principal--formulario" },
            "/registro": { body: "vista--formulario", app: "principal--formulario" },
            "/perfil": { body: "vista--perfil", app: "principal--perfil" },
            "/usuario/:id": { body: "vista--perfil", app: "principal--perfil" },
            "/subastas": { body: "vista--subastas", app: "principal--subastas" },
            "/crear": { body: "vista--crear", app: "principal--crear" },
            "/mensajeria": { body: "vista--mensajes", app: "principal--mensajes" },
            "/explorar": { body: "vista--explorar", app: "" },
            "/detalle": { body: "vista--detalle", app: "" },
            "/contacto": { body: "vista--formulario", app: "principal--formulario" },
        };

        const layout = layoutMap[ruta] || layoutMap["/"];
        if (layout.body) body.classList.add(layout.body);
        if (layout.app) app.classList.add(layout.app);

        // Asegurar que siempre esté la clase base "vista" en body
        if (!body.classList.contains("vista")) {
            body.classList.add("vista");
        }
        // Asegurar que siempre esté la clase base "fondo-marca" en body
        if (!body.classList.contains("fondo-marca")) {
            body.classList.add("fondo-marca");
        }
        // Asegurar que siempre esté la clase base "principal" en app
        if (!app.classList.contains("principal")) {
            app.classList.add("principal");
        }
    }

    _tituloParaRuta(ruta) {
        const titulos = {
            "/": "Outify - Inicio",
            "/login": "Outify - Iniciar sesión",
            "/registro": "Outify - Registro",
            "/perfil": "Outify - Perfil",
            "/subastas": "Outify - Subastas",
            "/crear": "Outify - Crear",
            "/mensajeria": "Outify - Mensajería",
        };
        return titulos[ruta] || "Outify";
    }

    _marcarEnlaceActivo(ruta) {
        const enlaces = document.querySelectorAll('a[href^="#"]');
        enlaces.forEach((enlace) => {
            const href = enlace.getAttribute("href");
            const hrefSinHash = href.startsWith("#") ? href.slice(1) : href;
            if (hrefSinHash === ruta) {
                enlace.classList.add("activo");
            } else {
                enlace.classList.remove("activo");
            }
        });
    }
}
