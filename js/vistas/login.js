import { obtenerTodos } from "../almacen.js";
import { validarNombre, validarEmail } from "../validacion.js";
import { iniciarSesion, renderSesion } from "../sesion.js";

/**
 * Vista de login. Renderiza el formulario de acceso dentro del contenedor #app.
 * @param {Object} params Parámetros de ruta (vacío en esta vista).
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export function login(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    app.innerHTML = `
        <section class="principal__bloque--formulario" aria-labelledby="tituloFormulario">
            <h2 class="subtitulo" id="tituloFormulario">Acceso</h2>
            <p id="error-login" class="aviso aviso--error" role="alert"></p>
            <form id="formLogin" class="formulario" novalidate>
                <p class="campo">
                    <label class="campo__rotulo" for="nombreUsuario">Nombre de usuario</label>
                    <input class="campo__control" type="text" id="nombreUsuario" name="nombreUsuario" required minlength="3" maxlength="20" autocomplete="username" aria-describedby="error-nombreUsuario">
                    <span class="aviso aviso--error" id="error-nombreUsuario"></span>
                </p>
                <p class="campo">
                    <label class="campo__rotulo" for="correo">Correo electrónico</label>
                    <input class="campo__control" type="email" id="correo" name="correo" required autocomplete="email" aria-describedby="error-correo">
                    <span class="aviso aviso--error" id="error-correo"></span>
                </p>
                <p class="formulario__acciones">
                    <button type="submit" class="boton boton--primario" id="btnAcceder">Acceder</button>
                    <button type="button" class="boton boton--secundario" id="btnRegistro">Registrarse</button>
                </p>
            </form>
            <p id="mensajeExito" class="aviso aviso--exito"></p>
        </section>
    `;

    const formulario = app.querySelector("#formLogin");
    const campoNombre = app.querySelector("#nombreUsuario");
    const campoCorreo = app.querySelector("#correo");
    const zonaError = app.querySelector("#error-login");
    const btnRegistro = app.querySelector("#btnRegistro");

    btnRegistro.addEventListener("click", () => {
        contexto.ir("#/registro");
    });

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        zonaError.textContent = "";
        zonaError.className = "aviso aviso--error";

        let hayError = false;

        if (!campoNombre.value.trim()) {
            zonaError.textContent = "Introduce tu nombre de usuario";
            campoNombre.focus();
            hayError = true;
        }

        if (!hayError && !campoCorreo.value.trim()) {
            zonaError.textContent = "Introduce tu correo electrónico";
            campoCorreo.focus();
            hayError = true;
        }

        if (hayError) {
            return;
        }

        const errorNombre = validarNombre(campoNombre.value, 3, 20);
        if (errorNombre) {
            zonaError.textContent = errorNombre;
            campoNombre.focus();
            return;
        }

        const errorCorreo = validarEmail(campoCorreo.value);
        if (errorCorreo) {
            zonaError.textContent = errorCorreo;
            campoCorreo.focus();
            return;
        }

        try {
            const usuarios = await obtenerTodos("usuarios", {
                nombre: campoNombre.value.trim(),
                correo: campoCorreo.value.trim()
            });

            if (usuarios.length === 0) {
                zonaError.textContent = "Usuario o correo incorrectos";
                campoNombre.focus();
                return;
            }

            const usuario = usuarios[0];
            iniciarSesion(usuario);
            renderSesion();

            zonaError.className = "aviso aviso--exito";
            zonaError.textContent = `Acceso correcto. Bienvenido/a, ${usuario.nombre}.`;

            setTimeout(() => {
                contexto.ir("#/perfil");
            }, 1200);
        } catch (error) {
            zonaError.textContent = "Error al acceder al servidor. Inténtalo de nuevo.";
            console.error(error);
        }
    });
}
