import { obtenerTodos } from "./almacen.js";
import { validarNombre, validarEmail } from "./validacion.js";
import { iniciarSesion, renderSesion } from "./sesion.js";

const formulario = document.getElementById("formLogin");
const campoNombre = document.getElementById("nombreUsuario");
const campoCorreo = document.getElementById("correo");
const zonaError = document.getElementById("error-login");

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
            window.location.href = "perfil.html";
        }, 1200);
    } catch (error) {
        zonaError.textContent = "Error al acceder al servidor. Inténtalo de nuevo.";
        console.error(error);
    }
});
