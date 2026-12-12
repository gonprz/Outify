import { obtenerTodos, obtenerPorId, crear, borrar } from "./almacen.js";
import { validarNombre, validarEmail, validarTelefono, validarMotivo, validarMensaje } from "./validacion.js";
import { leerCookie, escribirCookie } from "./cookies.js";
import { renderSesion, haySesion } from "./sesion.js";

const COLECCION = "mensajes";

const COOKIE_CONTACTO = "outify_ultimoContacto";
const DIAS_COOKIE = 30;

const formularios = document.getElementById("formContacto");
const estadoEnvio = document.getElementById("estadoEnvio");
const contador = document.getElementById("contador-mensaje");
const listaMensajes = document.getElementById("listaMensajes");
const sinMensajes = document.getElementById("sinMensajes");
const dialogoBorrar = document.getElementById("dialogoBorrar");
const textoDialogoBorrar = document.getElementById("textoDialogoBorrar");
const btnConfirmarBorrar = document.getElementById("btnConfirmarBorrar");
const btnCancelarBorrar = document.getElementById("btnCancelarBorrar");

const campos = {
    nombre: document.getElementById("nombre"),
    correo: document.getElementById("correo"),
    telefono: document.getElementById("telefono"),
    prefieroLlamada: document.getElementById("prefieroLlamada"),
    motivo: document.getElementById("motivo"),
    mensaje: document.getElementById("mensaje")
};

let idABorrar = null;
const tocados = new Set();

const reglas = {
    nombre: () => validarNombre(
        campos.nombre.value,
        Number(campos.nombre.minLength),
        Number(campos.nombre.maxLength)
    ),

    correo: () => validarEmail(campos.correo.value),

    telefono: () => validarTelefono(campos.telefono.value, campos.prefieroLlamada.checked),

    motivo: () => validarMotivo(campos.motivo.value),

    mensaje: () => validarMensaje(
        campos.mensaje.value,
        Number(campos.mensaje.minLength),
        Number(campos.mensaje.maxLength)
    )
};

const estadoEnviando = document.createElement("p");
estadoEnviando.id = "estadoEnviando";
estadoEnviando.className = "aviso aviso--cargando";
estadoEnviando.hidden = true;
estadoEnviando.textContent = "Enviando mensaje…";

const estadoError = document.createElement("p");
estadoError.id = "estadoErrorContacto";
estadoError.className = "aviso aviso--error";
estadoError.hidden = true;

const formPadre = formularios.closest("section") || formularios.parentElement;
formPadre.append(estadoEnviando, estadoError);

function mostrarError(nombreCampo, mensaje) {
    const campo = campos[nombreCampo];
    const zonaError = document.getElementById(`error-${nombreCampo}`);

    zonaError.textContent = mensaje ?? "";
    if (mensaje) {
        campo.setAttribute("aria-invalid", "true");
    } else {
        campo.removeAttribute("aria-invalid");
    }
}

function validarCampo(nombreCampo) {
    const error = reglas[nombreCampo]();
    mostrarError(nombreCampo, error);
    return error;
}

function validarTodo() {
    let primerConError = null;

    Object.keys(reglas).forEach((nombreCampo) => {
        const error = validarCampo(nombreCampo);
        if (error && primerConError === null) {
            primerConError = campos[nombreCampo];
        }
    });
    return primerConError;
}

Object.keys(reglas).forEach((nombreCampo) => {
    const campo = campos[nombreCampo];

    campo.addEventListener("blur", () => {
        tocados.add(nombreCampo);
        validarCampo(nombreCampo);
    });

    campo.addEventListener("input", () => {
        if (tocados.has(nombreCampo)) {
            validarCampo(nombreCampo);
        }
    });
});

campos.prefieroLlamada.addEventListener("change", () => {
    if (tocados.has("telefono")) {
        validarCampo("telefono");
    }
});

function actualizarContador() {
    const longitud = campos.mensaje.value.length;
    const maximo = campos.mensaje.maxLength;
    const minimo = campos.mensaje.minLength;

    contador.textContent = `${longitud} / ${maximo} caracteres (el mínimo es ${minimo})`;
}

campos.mensaje.addEventListener("input", actualizarContador);

function limpiarFormulario() {
    formularios.reset();
    tocados.clear();
    Object.keys(reglas).forEach((nombreCampo) => mostrarError(nombreCampo, null));
    actualizarContador();
}

formularios.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!haySesion()) {
        estadoEnviando.hidden = true;
        estadoError.hidden = false;
        estadoError.textContent = "Debes iniciar sesión para enviar mensajes.";
        return;
    }

    estadoEnviando.hidden = false;
    estadoError.hidden = true;
    estadoEnvio.textContent = "";

    Object.keys(reglas).forEach((nombreCampo) => tocados.add(nombreCampo));

    const primerConError = validarTodo();
    if (primerConError) {
        estadoEnviando.hidden = true;
        primerConError.focus();
        return;
    }

    const mensaje = {
        nombre: campos.nombre.value.trim(),
        correo: campos.correo.value.trim(),
        telefono: campos.telefono.value.trim(),
        prefieroLlamada: campos.prefieroLlamada.checked,
        motivo: campos.motivo.value,
        mensaje: campos.mensaje.value.trim(),
        fecha: new Date().toISOString()
    };

    try {
        await crear(COLECCION, mensaje);

        escribirCookie(
            COOKIE_CONTACTO,
            JSON.stringify({nombre: mensaje.nombre, correo: mensaje.correo}),
            DIAS_COOKIE
        );

        limpiarFormulario();
        await pintarMensaje();
        estadoEnvio.textContent = "Mensaje enviado, ya le responderemos";
    } catch (error) {
        estadoError.hidden = false;
        estadoError.textContent = `No se pudo enviar el mensaje: ${error.message}`;
        console.error(error);
    } finally {
        estadoEnviando.hidden = true;
    }
});

function textoMotivo(valor) {
    const opcion = campos.motivo.querySelector(`option[value="${valor}"]`);
    return opcion ? opcion.textContent : valor;
}

async function pintarMensaje() {
    const mensajes = await obtenerTodos(COLECCION);

    listaMensajes.replaceChildren();
    sinMensajes.hidden = mensajes.length > 0;

    [...mensajes].reverse().forEach((mensaje) => {
        const fila = document.createElement("li");
        fila.className = "subasta";

        const info = document.createElement("ul");
        info.className = "subasta__info";

        const motivo = document.createElement("li");
        motivo.className = "subasta__nombre subasta__dato";
        motivo.textContent = textoMotivo(mensaje.motivo);

        const texto = document.createElement("li");
        texto.className = "subasta__dato";
        texto.textContent = mensaje.mensaje;

        const fecha = new Date(mensaje.fecha).toLocaleString("es-ES", {
            dateStyle: "short", timeStyle: "short"
        });

        const datos = document.createElement("li");
        datos.className = "subasta__dato";
        datos.textContent = `${mensaje.nombre} - ${mensaje.correo} - ${fecha}`;

        info.append(motivo, texto, datos);

        if (mensaje.prefieroLlamada) {
            const llamada = document.createElement("li");
            llamada.className = "subasta__dato";
            llamada.textContent = "Prefiere que le llamen";
            info.append(llamada);
        }

        const acciones = document.createElement("p");
        acciones.className = "subasta__acciones";

        const btnBorrar = document.createElement("button");
        btnBorrar.type = "button";
        btnBorrar.className = "boton boton--peligro";
        btnBorrar.textContent = "Borrar";
        btnBorrar.dataset.accion = "borrar";
        btnBorrar.dataset.id = mensaje.id;

        acciones.append(btnBorrar);
        fila.append(info, acciones);
        listaMensajes.append(fila);
    });
}

listaMensajes.addEventListener("click", async (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (boton === null) {
        return;
    }

    const id = Number(boton.dataset.id);
    let existe;
    try {
        existe = await obtenerPorId(COLECCION, id);
    } catch (error) {
        console.error(error);
        return;
    }
    if (existe === null) {
        return;
    }

    if (boton.dataset.accion === "borrar") {
        idABorrar = id;
        textoDialogoBorrar.textContent = "¿Seguro que quieres borrar este mensaje?";
        dialogoBorrar.showModal();
    }
});

btnConfirmarBorrar.addEventListener("click", async () => {
    estadoEnviando.hidden = false;
    estadoError.hidden = true;

    if (!haySesion()) {
        estadoEnviando.hidden = true;
        estadoError.hidden = false;
        estadoError.textContent = "Debes iniciar sesión para borrar mensajes.";
        dialogoBorrar.close();
        return;
    }

    if (idABorrar !== null) {
        try {
            await borrar(COLECCION, idABorrar);
            idABorrar = null;
        } catch (error) {
            estadoError.hidden = false;
            estadoError.textContent = `No se pudo borrar el mensaje: ${error.message}`;
            console.error(error);
        }
    }
    dialogoBorrar.close();
    await pintarMensaje();
    estadoEnviando.hidden = true;
});

btnCancelarBorrar.addEventListener("click", () => {
    idABorrar = null;
    dialogoBorrar.close();
});

function rellenarDesdeCookie() {
    const texto = leerCookie(COOKIE_CONTACTO);
    if (texto === null) {
        return;
    }
    
    try {
        const datos = JSON.parse(texto);
        campos.nombre.value = datos.nombre ?? "";
        campos.correo.value = datos.correo ?? "";
    } catch (error) {
        console.error("La cookie esta bien corrupta", error);
    }
}

rellenarDesdeCookie();
actualizarContador();
pintarMensaje();
renderSesion();
