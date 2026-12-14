import { Router } from "./router.js";
import { haySesion, renderSesion } from "./sesion.js";
import { inicio } from "./vistas/inicio.js";

const app = document.getElementById("app");

/**
 * Vista 404: se muestra cuando la ruta no existe.
 */
async function vista404(params, contexto) {
    const contenedor = contexto.contenedor || document.getElementById("app");

    const mensaje = document.createElement("p");
    mensaje.className = "aviso aviso--error";
    mensaje.textContent = "Página no encontrada";

    const btnInicio = document.createElement("button");
    btnInicio.type = "button";
    btnInicio.className = "boton boton--primario";
    btnInicio.textContent = "Volver al inicio";
    btnInicio.addEventListener("click", () => {
        contexto.ir("#/");
    });

    contenedor.appendChild(mensaje);
    contenedor.appendChild(btnInicio);
}

/**
 * Inicializa la SPA: crea el enrutador, registra las rutas y arranca.
 * Las vistas de login, registro, perfil, subastas, crear, mensajería y detalle
 * se irán registrando en trozos siguientes a medida que se migren a la SPA.
 */
function init() {
    const router = new Router(app, {
        haySesion,
        renderSesion,
    });

    // Rutas con vista implementada en este trozo
    router.addRoute("/", inicio, { protected: true });
    router.addRoute("/login", async (params, contexto) => {
        const { login } = await import("./vistas/login.js");
        login(params, contexto);
    });

    // Ruta protegida: requiere sesión. Si no hay sesión, el router redirige a login.
    router.addRoute("/perfil", async (params, contexto) => {
        const { perfil } = await import("./vistas/perfil.js");
        perfil(params, contexto);
    }, { protected: true });

    // Ruta pública: registro de usuarios.
    router.addRoute("/registro", async (params, contexto) => {
        const { registro } = await import("./vistas/registro.js");
        registro(params, contexto);
    });

    // Ruta protegida: subastas.
    router.addRoute("/subastas", async (params, contexto) => {
        const { subastas } = await import("./vistas/subastas.js");
        subastas(params, contexto);
    }, { protected: true });

    // Ruta protegida: mensajería.
    router.addRoute("/mensajeria", async (params, contexto) => {
        const { mensajeria } = await import("./vistas/mensajeria.js");
        mensajeria(params, contexto);
    }, { protected: true });

    // Ruta protegida: crear publicación.
    router.addRoute("/crear", async (params, contexto) => {
        const { crearPublicacion } = await import("./vistas/crear.js");
        crearPublicacion(params, contexto);
    }, { protected: true });

    // Ruta protegida: crear subasta.
    router.addRoute("/crear-subasta", async (params, contexto) => {
        const { crearSubasta } = await import("./vistas/crearSubasta.js");
        crearSubasta(params, contexto);
    }, { protected: true });

    // Ruta protegida: explorar (solo móvil).
    router.addRoute("/explorar", async (params, contexto) => {
        const { explorar } = await import("./vistas/explorar.js");
        explorar(params, contexto);
    }, { protected: true });

    // Ruta protegida: detalle de subasta con parámetro :id
    router.addRoute("/detalle/:id", async (params, contexto) => {
        const { detalle } = await import("./vistas/detalle.js");
        detalle(params, contexto);
    }, { protected: true });

    // Ruta protegida: contacto.
    router.addRoute("/contacto", async (params, contexto) => {
        const { contacto } = await import("./vistas/contacto.js");
        contacto(params, contexto);
    }, { protected: true });

    // Ruta protegida: perfil público de usuario (desde explorar)
    router.addRoute("/usuario/:id", async (params, contexto) => {
        const { usuarioPublico } = await import("./vistas/usuarioPublico.js");
        usuarioPublico(params, contexto);
    }, { protected: true });

    // Vista 404
    router.set404(vista404);

    router.start();
}

init();
