import { obtenerTodos, obtenerPorId, crear, actualizar, borrar } from "../almacen.js";
import {
    validarNombre,
    validarEmail,
    validarPassword,
    validarRepetirPassword,
    validarFechaDeNacimiento,
    validarCondiciones,
} from "../validacion.js";
import { haySesion, usuarioActual, renderSesion } from "../sesion.js";

const COLECCION = "usuarios";

/**
 * Vista de registro (protegida). Renderiza el formulario de registro,
 * la lista de usuarios y el diálogo de borrado dentro del contenedor #app.
 * @param {Object} params Parámetros de ruta (vacío en esta vista).
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function registro(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    app.replaceChildren();

    // --- Formulario de registro ---
    const seccionFormulario = document.createElement("section");
    seccionFormulario.className = "principal__bloque--formulario";
    seccionFormulario.setAttribute("aria-labelledby", "tituloFormulario");

    const h2 = document.createElement("h2");
    h2.className = "subtitulo";
    h2.id = "tituloFormulario";
    h2.textContent = "Crear cuenta";

    const estadoGuardando = document.createElement("p");
    estadoGuardando.id = "estadoGuardando";
    estadoGuardando.className = "aviso aviso--cargando";
    estadoGuardando.hidden = true;
    estadoGuardando.textContent = "Guardando cambios…";

    const estadoError = document.createElement("p");
    estadoError.id = "estadoErrorRegistro";
    estadoError.className = "aviso aviso--error";
    estadoError.hidden = true;

    const formulario = document.createElement("form");
    formulario.id = "formRegistro";
    formulario.className = "formulario";
    formulario.setAttribute("novalidate", "");

    const campos = {};

    // Campo nombre
    const campoNombre = crearCampo(
        "nombre",
        "Nombre de usuario",
        "text",
        "username",
        "error-nombre",
        { minlength: "3", maxlength: "20" }
    );
    campos.nombre = campoNombre.control;

    // Campo correo
    const campoCorreo = crearCampo(
        "correo",
        "Correo electrónico",
        "email",
        "email",
        "error-correo",
        {}
    );
    campos.correo = campoCorreo.control;

    // Campo password
    const campoPassword = crearCampo(
        "password",
        "Contraseña",
        "password",
        "new-password",
        "error-password",
        {}
    );
    const ayudaPassword = document.createElement("span");
    ayudaPassword.className = "campo__ayuda";
    ayudaPassword.id = "ayuda-password";
    ayudaPassword.textContent = "Mínimo 8 caracteres, una mayúscula y un número.";
    campoPassword.wrapper.appendChild(ayudaPassword);
    campos.password = campoPassword.control;

    // Campo repetir password
    const campoRepetir = crearCampo(
        "repetirPassword",
        "Repetir contraseña",
        "password",
        "new-password",
        "error-repetirPassword",
        {}
    );
    campos.repetirPassword = campoRepetir.control;

    // Campo fecha nacimiento
    const campoFecha = crearCampo(
        "fechaNacimiento",
        "Fecha de nacimiento",
        "date",
        "",
        "error-fechaNacimiento",
        { "data-edad-minima": "18" }
    );
    campos.fechaNacimiento = campoFecha.control;

    // Campo condiciones
    const campoCondiciones = crearCampoCasilla(
        "condiciones",
        "Acepto las condiciones de uso",
        "error-condiciones"
    );
    campos.condiciones = campoCondiciones.control;

    // Botones
    const acciones = document.createElement("p");
    acciones.className = "formulario__acciones";

    const btnGuardar = document.createElement("button");
    btnGuardar.type = "submit";
    btnGuardar.className = "boton boton--primario";
    btnGuardar.id = "btnGuardar";
    btnGuardar.textContent = "Registrarme";

    const btnCancelar = document.createElement("button");
    btnCancelar.type = "button";
    btnCancelar.className = "boton boton--secundario";
    btnCancelar.id = "btnCancelar";
    btnCancelar.hidden = true;
    btnCancelar.textContent = "Cancelar edición";

    acciones.appendChild(btnGuardar);
    acciones.appendChild(btnCancelar);

    formulario.appendChild(campoNombre.wrapper);
    formulario.appendChild(campoCorreo.wrapper);
    formulario.appendChild(campoPassword.wrapper);
    formulario.appendChild(campoRepetir.wrapper);
    formulario.appendChild(campoFecha.wrapper);
    formulario.appendChild(campoCondiciones.wrapper);
    formulario.appendChild(acciones);

    const mensajeExito = document.createElement("p");
    mensajeExito.id = "mensajeExito";
    mensajeExito.className = "aviso aviso--exito";

    seccionFormulario.appendChild(h2);
    seccionFormulario.appendChild(estadoGuardando);
    seccionFormulario.appendChild(estadoError);
    seccionFormulario.appendChild(formulario);
    seccionFormulario.appendChild(mensajeExito);

    // --- Separador ---
    const separador = document.createElement("hr");
    separador.className = "separador";

    // --- Lista de usuarios ---
    const seccionUsuarios = document.createElement("section");
    seccionUsuarios.className = "principal__bloque--formulario";
    seccionUsuarios.setAttribute("aria-labelledby", "tituloUsuarios");

    const h2Usuarios = document.createElement("h2");
    h2Usuarios.className = "subtitulo";
    h2Usuarios.id = "tituloUsuarios";
    h2Usuarios.textContent = "Usuarios";

    const sinUsuarios = document.createElement("p");
    sinUsuarios.className = "campo__ayuda aviso aviso--vacio";
    sinUsuarios.id = "sinUsuarios";
    sinUsuarios.textContent = "Todavía no hay usuarios registrados.";

    const listaUsuarios = document.createElement("ul");
    listaUsuarios.className = "lista";
    listaUsuarios.id = "listaUsuarios";

    seccionUsuarios.appendChild(h2Usuarios);
    seccionUsuarios.appendChild(sinUsuarios);
    seccionUsuarios.appendChild(listaUsuarios);

    // --- Diálogo borrar ---
    const dialogoBorrar = document.createElement("dialog");
    dialogoBorrar.id = "dialogoBorrar";
    dialogoBorrar.setAttribute("aria-labelledby", "tituloDialogoBorrar");

    const h3Dialogo = document.createElement("h3");
    h3Dialogo.id = "tituloDialogoBorrar";
    h3Dialogo.textContent = "Borrar usuario";

    const textoDialogo = document.createElement("p");
    textoDialogo.id = "textoDialogoBorrar";

    const accionesDialogo = document.createElement("p");
    accionesDialogo.className = "formulario__acciones";

    const btnConfirmarBorrar = document.createElement("button");
    btnConfirmarBorrar.type = "button";
    btnConfirmarBorrar.className = "boton boton--peligro";
    btnConfirmarBorrar.id = "btnConfirmarBorrar";
    btnConfirmarBorrar.textContent = "Borrar";

    const btnCancelarBorrar = document.createElement("button");
    btnCancelarBorrar.type = "button";
    btnCancelarBorrar.className = "boton boton--secundario";
    btnCancelarBorrar.id = "btnCancelarBorrar";
    btnCancelarBorrar.textContent = "Cancelar";

    accionesDialogo.appendChild(btnConfirmarBorrar);
    accionesDialogo.appendChild(btnCancelarBorrar);

    dialogoBorrar.appendChild(h3Dialogo);
    dialogoBorrar.appendChild(textoDialogo);
    dialogoBorrar.appendChild(accionesDialogo);

    // Montar todo en app
    app.appendChild(seccionFormulario);
    if (haySesion()) {
        app.appendChild(separador);
        app.appendChild(seccionUsuarios);
    }
    app.appendChild(dialogoBorrar);

    // --- Estado y lógica ---
    let idEditando = null;
    let idABorrar = null;
    const camposTocados = new Set();

    const reglas = {
        nombre: () =>
            validarNombre(
                campos.nombre.value,
                Number(campos.nombre.minLength),
                Number(campos.nombre.maxLength)
            ),
        correo: () => validarEmail(campos.correo.value),
        password: () =>
            idEditando !== null ? null : validarPassword(campos.password.value),
        repetirPassword: () =>
            idEditando !== null
                ? null
                : validarRepetirPassword(
                    campos.repetirPassword.value,
                    campos.password.value
                ),
        fechaNacimiento: () =>
            validarFechaDeNacimiento(
                campos.fechaNacimiento.value,
                Number(campos.fechaNacimiento.dataset.edadMinima)
            ),
        condiciones: () => validarCondiciones(campos.condiciones.checked),
    };

    function mostrarError(nombreCampo, mensaje) {
        const campo = campos[nombreCampo];
        const zonaError = app.querySelector(`#error-${nombreCampo}`);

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

    Object.keys(campos).forEach((nombreCampo) => {
        const campo = campos[nombreCampo];

        campo.addEventListener("blur", () => {
            camposTocados.add(nombreCampo);
            validarCampo(nombreCampo);
        });

        const evento = campo.type === "checkbox" ? "change" : "input";
        campo.addEventListener(evento, () => {
            if (camposTocados.has(nombreCampo)) {
                validarCampo(nombreCampo);
            }
            if (
                nombreCampo === "password" &&
                camposTocados.has("repetirPassword")
            ) {
                validarCampo("repetirPassword");
            }
        });
    });

    function limpiarFormulario() {
        formulario.reset();
        camposTocados.clear();
        Object.keys(campos).forEach((nombreCampo) =>
            mostrarError(nombreCampo, null)
        );
    }

    function entrarModoCrear() {
        idEditando = null;
        limpiarFormulario();
        campoPassword.control.closest(".campo").hidden = false;
        campoRepetir.control.closest(".campo").hidden = false;
        h2.textContent = "Crear cuenta";
        btnGuardar.textContent = "Registrarme";
        btnCancelar.hidden = true;
    }

    async function entrarModoEditar(usuario) {
        idEditando = usuario.id;
        limpiarFormulario();

        campos.nombre.value = usuario.nombre;
        campos.correo.value = usuario.correo;
        campos.fechaNacimiento.value = usuario.fechaNacimiento;
        campos.condiciones.checked = usuario.condiciones;

        campoPassword.control.closest(".campo").hidden = true;
        campoRepetir.control.closest(".campo").hidden = true;

        h2.textContent = "Editar usuario";
        btnGuardar.textContent = "Guardar cambios";
        btnCancelar.hidden = false;

        formulario.scrollIntoView({ behavior: "smooth" });
        campos.nombre.focus();
    }

    btnCancelar.addEventListener("click", entrarModoCrear);

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        estadoGuardando.hidden = false;
        estadoError.hidden = true;

        Object.keys(campos).forEach((nombreCampo) =>
            camposTocados.add(nombreCampo)
        );

        const primerConError = validarTodo();
        if (primerConError) {
            estadoGuardando.hidden = true;
            primerConError.focus();
            return;
        }

        const usuario = {
            nombre: campos.nombre.value.trim(),
            correo: campos.correo.value.trim(),
            fechaNacimiento: campos.fechaNacimiento.value,
            condiciones: campos.condiciones.checked,
            foto: "assets/img/pfp.jpg",
        };

        try {
            if (idEditando === null) {
                await crear(COLECCION, usuario);
                if (!haySesion()) {
                    alert("Cuenta creada. Ya puedes iniciar sesión");
                    contexto.ir("#/login");
                    return;
                }
            } else {
                await actualizar(COLECCION, idEditando, usuario);
            }

            entrarModoCrear();
            await pintarUsuarios();
        } catch (error) {
            estadoError.hidden = false;
            estadoError.textContent = `No se pudo guardar el usuario: ${error.message}`;
            console.error(error);
        } finally {
            estadoGuardando.hidden = true;
        }
    });

    function crearBoton(texto, accion, id, clase) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = texto;
        boton.className = clase;
        boton.dataset.accion = accion;
        boton.dataset.id = id;
        return boton;
    }

    async function pintarUsuarios() {
        try {
            const usuarios = await obtenerTodos(COLECCION);

            listaUsuarios.replaceChildren();
            sinUsuarios.hidden = usuarios.length > 0;

            usuarios.forEach((usuario) => {
                const fila = document.createElement("li");
                fila.className = "subasta";

                const info = document.createElement("ul");
                info.className = "subasta__info";

                const nombre = document.createElement("li");
                nombre.className = "subasta__nombre subasta__dato";
                nombre.textContent = usuario.nombre;

                const correo = document.createElement("li");
                correo.className = "subasta__dato";
                correo.textContent = usuario.correo;

                info.append(nombre, correo);

                const accionesFila = document.createElement("p");
                accionesFila.className = "subasta__acciones";
                accionesFila.append(
                    crearBoton("Editar", "editar", usuario.id, "boton boton--secundario"),
                    crearBoton("Borrar", "borrar", usuario.id, "boton boton--peligro")
                );

                fila.append(info, accionesFila);
                listaUsuarios.append(fila);
            });
        } catch (error) {
            console.error("Error cargando usuarios:", error);
            listaUsuarios.replaceChildren();
            const errorLi = document.createElement("li");
            errorLi.textContent = `Error al cargar usuarios: ${error.message}`;
            errorLi.style.color = "var(--color-error)";
            listaUsuarios.appendChild(errorLi);
            sinUsuarios.hidden = false;
            sinUsuarios.textContent = "No se pudo cargar la lista de usuarios.";
        }
    }

    listaUsuarios.addEventListener("click", async (evento) => {
        const boton = evento.target.closest("button[data-accion]");
        if (boton === null) {
            return;
        }

        const id = Number(boton.dataset.id);
        let usuario;
        try {
            usuario = await obtenerPorId(COLECCION, id);
        } catch (error) {
            console.error(error);
            return;
        }
        if (usuario === null) {
            return;
        }

        if (boton.dataset.accion === "editar") {
            entrarModoEditar(usuario);
        } else if (boton.dataset.accion === "borrar") {
            idABorrar = id;
            textoDialogo.textContent = `¿Seguro que quieres borrar a ${usuario.nombre}?`;
            dialogoBorrar.showModal();
        }
    });

    btnConfirmarBorrar.addEventListener("click", async () => {
        estadoGuardando.hidden = false;
        estadoError.hidden = true;

        if (!haySesion()) {
            estadoGuardando.hidden = true;
            estadoError.hidden = false;
            estadoError.textContent = "Debes iniciar sesión para borrar usuarios.";
            dialogoBorrar.close();
            return;
        }

        if (idABorrar !== null) {
            try {
                await borrar(COLECCION, idABorrar);

                if (idEditando === idABorrar) {
                    entrarModoCrear();
                }
                idABorrar = null;
            } catch (error) {
                estadoError.hidden = false;
                estadoError.textContent = `No se pudo borrar el usuario: ${error.message}`;
                console.error(error);
            }
        }
        dialogoBorrar.close();
        await pintarUsuarios();
        estadoGuardando.hidden = true;
    });

    btnCancelarBorrar.addEventListener("click", () => {
        idABorrar = null;
        dialogoBorrar.close();
    });

    await pintarUsuarios();
    renderSesion();
}

/**
 * Crea un campo de formulario con etiqueta, input y zona de error.
 * Devuelve el wrapper y el control.
 * @param {string} id ID del campo
 * @param {string} etiqueta Texto de la etiqueta
 * @param {string} type Tipo de input
 * @param {string} autocomplete Valor de autocomplete
 * @param {string} errorId ID de la zona de error
 * @param {Object} attrs Atributos adicionales para el input
 * @returns {Object} { wrapper, control }
 */
function crearCampo(id, etiqueta, type, autocomplete, errorId, attrs) {
    const wrapper = document.createElement("p");
    wrapper.className = "campo";

    const rotulo = document.createElement("label");
    rotulo.className = "campo__rotulo";
    rotulo.htmlFor = id;
    rotulo.textContent = etiqueta;

    const control = document.createElement("input");
    control.className = "campo__control";
    control.type = type;
    control.id = id;
    control.name = id;
    control.required = true;
    control.autocomplete = autocomplete;
    control.setAttribute("aria-describedby", errorId);

    for (const [clave, valor] of Object.entries(attrs)) {
        control.setAttribute(clave, valor);
    }

    const error = document.createElement("span");
    error.className = "aviso aviso--error";
    error.id = errorId;

    wrapper.appendChild(rotulo);
    wrapper.appendChild(control);
    wrapper.appendChild(error);

    return { wrapper, control };
}

/**
 * Crea un campo de casilla (checkbox) con etiqueta y zona de error.
 * @param {string} id ID del campo
 * @param {string} etiqueta Texto de la etiqueta
 * @param {string} errorId ID de la zona de error
 * @returns {Object} { wrapper, control }
 */
function crearCampoCasilla(id, etiqueta, errorId) {
    const wrapper = document.createElement("p");
    wrapper.className = "campo campo--casilla";

    const control = document.createElement("input");
    control.className = "campo__control campo__check";
    control.type = "checkbox";
    control.id = id;
    control.name = id;
    control.required = true;
    control.setAttribute("aria-describedby", errorId);

    const rotulo = document.createElement("label");
    rotulo.className = "campo__rotulo";
    rotulo.htmlFor = id;
    rotulo.textContent = etiqueta;

    const error = document.createElement("span");
    error.className = "aviso aviso--error aviso--casilla";
    error.id = errorId;

    wrapper.appendChild(control);
    wrapper.appendChild(rotulo);
    wrapper.appendChild(error);

    return { wrapper, control };
}
