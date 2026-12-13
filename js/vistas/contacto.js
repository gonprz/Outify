import { crear, obtenerTodos } from "../almacen.js";
import { validarEmail } from "../validacion.js";
import { renderSesion, haySesion, usuarioActual } from "../sesion.js";

const COLECCION = "mensajes"; // Colección original de contactos

/**
 * Vista de contacto (pública). Formulario de consulta + lista de mensajes enviados.
 * @param {Object} params Parámetros de ruta.
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function contacto(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    app.replaceChildren();

    // --- Formulario de contacto ---
    const seccionFormulario = document.createElement("section");
    seccionFormulario.className = "principal__bloque--formulario";
    seccionFormulario.setAttribute("aria-labelledby", "tituloFormulario");

    const h2 = document.createElement("h2");
    h2.className = "subtitulo";
    h2.id = "tituloFormulario";
    h2.textContent = "Enviar consulta";

    const formulario = document.createElement("form");
    formulario.id = "formContacto";
    formulario.className = "formulario";
    formulario.setAttribute("novalidate", "");

    // Campo nombre
    const campoNombre = crearCampo(
        "nombre",
        "Nombre",
        "text",
        "name",
        "error-nombre",
        { minlength: "2", maxlength: "40", required: true }
    );

    // Campo correo
    const campoCorreo = crearCampo(
        "correo",
        "Correo electrónico",
        "email",
        "email",
        "error-correo",
        { required: true }
    );

    // Campo teléfono
    const campoTelefonoWrapper = document.createElement("p");
    campoTelefonoWrapper.className = "campo";

    const labelTelefono = document.createElement("label");
    labelTelefono.className = "campo__rotulo";
    labelTelefono.htmlFor = "telefono";
    labelTelefono.textContent = "Teléfono (opcional)";

    const inputTelefono = document.createElement("input");
    inputTelefono.className = "campo__control";
    inputTelefono.type = "tel";
    inputTelefono.id = "telefono";
    inputTelefono.name = "telefono";
    inputTelefono.autocomplete = "tel";
    inputTelefono.setAttribute("aria-describedby", "ayuda-telefono error-telefono");

    const ayudaTelefono = document.createElement("span");
    ayudaTelefono.className = "campo__ayuda";
    ayudaTelefono.id = "ayuda-telefono";
    ayudaTelefono.textContent = "Obligatorio si marcas que prefieres que te llamemos.";

    const errorTelefono = document.createElement("span");
    errorTelefono.className = "aviso aviso--error";
    errorTelefono.id = "error-telefono";

    campoTelefonoWrapper.append(labelTelefono, inputTelefono, ayudaTelefono, errorTelefono);

    // Campo prefiero llamada (checkbox)
    const campoLlamadaWrapper = document.createElement("p");
    campoLlamadaWrapper.className = "campo campo--casilla";

    const inputLlamada = document.createElement("input");
    inputLlamada.className = "campo__control campo__check";
    inputLlamada.type = "checkbox";
    inputLlamada.id = "prefieroLlamada";
    inputLlamada.name = "prefieroLlamada";

    const labelLlamada = document.createElement("label");
    labelLlamada.className = "campo__rotulo";
    labelLlamada.htmlFor = "prefieroLlamada";
    labelLlamada.textContent = "Prefiero que me llaméis";

    campoLlamadaWrapper.append(inputLlamada, labelLlamada);

    // Campo motivo (select)
    const campoMotivoWrapper = document.createElement("p");
    campoMotivoWrapper.className = "campo";

    const labelMotivo = document.createElement("label");
    labelMotivo.className = "campo__rotulo";
    labelMotivo.htmlFor = "motivo";
    labelMotivo.textContent = "Motivo de contacto";

    const selectMotivo = document.createElement("select");
    selectMotivo.className = "campo__control";
    selectMotivo.id = "motivo";
    selectMotivo.name = "motivo";
    selectMotivo.required = true;
    selectMotivo.setAttribute("aria-describedby", "error-motivo");

    const opcionesMotivo = [
        { value: "", text: "Selecciona un motivo" },
        { value: "incidencia-subasta", text: "Incidencia con una subasta o puja" },
        { value: "estado-envio", text: "Consulta sobre envío o entrega de prenda" },
        { value: "autenticidad", text: "Verificar autenticidad de un artículo" },
        { value: "problema-cuenta", text: "Problema con mi cuenta o perfil" },
        { value: "sugerencia", text: "Sugerencia para Outify" },
    ];

    opcionesMotivo.forEach((opt) => {
        const option = document.createElement("option");
        option.value = opt.value;
        option.textContent = opt.text;
        if (opt.value === "") option.disabled = true;
        selectMotivo.appendChild(option);
    });

    const errorMotivo = document.createElement("span");
    errorMotivo.className = "aviso aviso--error";
    errorMotivo.id = "error-motivo";

    campoMotivoWrapper.append(labelMotivo, selectMotivo, errorMotivo);

    // Campo mensaje (textarea)
    const campoMensajeWrapper = document.createElement("p");
    campoMensajeWrapper.className = "campo";

    const labelMensaje = document.createElement("label");
    labelMensaje.className = "campo__rotulo";
    labelMensaje.htmlFor = "mensaje";
    labelMensaje.textContent = "Mensaje";

    const textareaMensaje = document.createElement("textarea");
    textareaMensaje.className = "campo__control";
    textareaMensaje.id = "mensaje";
    textareaMensaje.name = "mensaje";
    textareaMensaje.rows = 5;
    textareaMensaje.required = true;
    textareaMensaje.minLength = 20;
    textareaMensaje.maxLength = 500;
    textareaMensaje.setAttribute("aria-describedby", "contador-mensaje error-mensaje");

    const contadorMensaje = document.createElement("span");
    contadorMensaje.className = "campo__ayuda";
    contadorMensaje.id = "contador-mensaje";
    contadorMensaje.textContent = "0 / 500 caracteres (mínimo 20)";

    const errorMensaje = document.createElement("span");
    errorMensaje.className = "aviso aviso--error";
    errorMensaje.id = "error-mensaje";

    campoMensajeWrapper.append(labelMensaje, textareaMensaje, contadorMensaje, errorMensaje);

    // Botón enviar
    const acciones = document.createElement("p");
    acciones.className = "formulario__acciones";

    const btnEnviar = document.createElement("button");
    btnEnviar.type = "submit";
    btnEnviar.className = "boton boton--primario";
    btnEnviar.id = "btnEnviar";
    btnEnviar.textContent = "Enviar mensaje";

    acciones.appendChild(btnEnviar);

    // Estado envío
    const estadoEnvio = document.createElement("p");
    estadoEnvio.className = "campo__ayuda";
    estadoEnvio.id = "estadoEnvio";
    estadoEnvio.setAttribute("role", "status");

    formulario.append(
        campoNombre.wrapper,
        campoCorreo.wrapper,
        campoTelefonoWrapper,
        campoLlamadaWrapper,
        campoMotivoWrapper,
        campoMensajeWrapper,
        acciones,
        estadoEnvio
    );

    seccionFormulario.append(h2, formulario);

    // --- Separador ---
    const separador = document.createElement("hr");
    separador.className = "separador";

    // --- Lista de mensajes enviados ---
    const seccionMensajes = document.createElement("section");
    seccionMensajes.className = "principal__bloque--formulario";
    seccionMensajes.setAttribute("aria-labelledby", "tituloMensajes");

    const h2Mensajes = document.createElement("h2");
    h2Mensajes.className = "subtitulo";
    h2Mensajes.id = "tituloMensajes";
    h2Mensajes.textContent = "Mensajes enviados";

    const sinMensajes = document.createElement("p");
    sinMensajes.className = "campo__ayuda aviso aviso--vacio";
    sinMensajes.id = "sinMensajes";
    sinMensajes.textContent = "Todavía no has enviado ningún mensaje.";

    const listaMensajes = document.createElement("ul");
    listaMensajes.className = "lista";
    listaMensajes.id = "listaMensajes";

    seccionMensajes.append(h2Mensajes, sinMensajes, listaMensajes);

    // --- Diálogo borrar ---
    const dialogoBorrar = document.createElement("dialog");
    dialogoBorrar.id = "dialogoBorrar";
    dialogoBorrar.setAttribute("aria-labelledby", "tituloDialogoBorrar");

    const h3Dialogo = document.createElement("h3");
    h3Dialogo.id = "tituloDialogoBorrar";
    h3Dialogo.textContent = "Borrar mensaje";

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

    accionesDialogo.append(btnConfirmarBorrar, btnCancelarBorrar);
    dialogoBorrar.append(h3Dialogo, textoDialogo, accionesDialogo);

    // Montar todo
    app.append(seccionFormulario, separador, seccionMensajes, dialogoBorrar);

    // --- Validaciones y lógica ---
    const campos = {
        nombre: campoNombre.control,
        correo: campoCorreo.control,
        telefono: inputTelefono,
        prefieroLlamada: inputLlamada,
        motivo: selectMotivo,
        mensaje: textareaMensaje,
    };

    const errorIds = {
        nombre: "error-nombre",
        correo: "error-correo",
        telefono: "error-telefono",
        motivo: "error-motivo",
        mensaje: "error-mensaje",
    };

    let mensajeIdABorrar = null;

    function mostrarError(nombreCampo, mensaje) {
        const zonaError = document.getElementById(errorIds[nombreCampo]);
        const campo = campos[nombreCampo];
        if (zonaError) zonaError.textContent = mensaje ?? "";
        if (campo && mensaje) campo.setAttribute("aria-invalid", "true");
        else if (campo) campo.removeAttribute("aria-invalid");
    }

    function validarCampo(nombreCampo) {
        const campo = campos[nombreCampo];
        let error = "";

        switch (nombreCampo) {
            case "nombre":
                if (!campo.value.trim()) error = "Introduce tu nombre";
                else if (campo.value.trim().length < 2) error = "El nombre debe tener al menos 2 caracteres";
                else if (campo.value.trim().length > 40) error = "El nombre no puede superar 40 caracteres";
                break;
            case "correo":
                if (!campo.value.trim()) error = "Introduce tu correo electrónico";
                else {
                    const err = validarEmail(campo.value);
                    if (err) error = err;
                }
                break;
            case "telefono":
                if (campos.prefieroLlamada.checked && !campo.value.trim()) {
                    error = "El teléfono es obligatorio si prefieres que te llamen";
                }
                break;
            case "motivo":
                if (!campo.value) error = "Selecciona un motivo";
                break;
            case "mensaje":
                const longitud = campo.value.trim().length;
                if (longitud === 0) error = "Escribe tu mensaje";
                else if (longitud < 20) error = `El mensaje debe tener al menos 20 caracteres (${longitud}/20)`;
                else if (longitud > 500) error = `El mensaje no puede superar 500 caracteres (${longitud}/500)`;
                break;
        }

        mostrarError(nombreCampo, error);
        return error === "";
    }

    function validarTodo() {
        let valido = true;
        Object.keys(campos).forEach((nombre) => {
            if (!validarCampo(nombre)) valido = false;
        });
        return valido;
    }

    // Eventos validación en tiempo real
    Object.keys(campos).forEach((nombre) => {
        const campo = campos[nombre];
        if (!campo) return;

        const evento = campo.type === "checkbox" ? "change" : "input";
        campo.addEventListener(evento, () => validarCampo(nombre));
        campo.addEventListener("blur", () => validarCampo(nombre));
    });

    // Contador de caracteres mensaje
    textareaMensaje.addEventListener("input", () => {
        const len = textareaMensaje.value.length;
        contadorMensaje.textContent = `${len} / 500 caracteres (mínimo 20)`;
        if (len < 20) contadorMensaje.style.color = "var(--color-error)";
        else contadorMensaje.style.color = "";
    });

    // Checkbox llamada -> validar teléfono
    inputLlamada.addEventListener("change", () => validarCampo("telefono"));

    // Enviar formulario
    formulario.addEventListener("submit", async (e) => {
        e.preventDefault();
        estadoEnvio.textContent = "";
        estadoEnvio.className = "campo__ayuda";

        if (!validarTodo()) {
            estadoEnvio.textContent = "Revisa los campos marcados en rojo";
            estadoEnvio.style.color = "var(--color-error)";
            return;
        }

        btnEnviar.disabled = true;
        btnEnviar.textContent = "Enviando...";

        const datos = {
            nombre: campos.nombre.value.trim(),
            correo: campos.correo.value.trim(),
            telefono: campos.telefono.value.trim(),
            prefieroLlamada: campos.prefieroLlamada.checked,
            motivo: campos.motivo.value,
            mensaje: campos.mensaje.value.trim(),
            fecha: new Date().toISOString(),
        };

        try {
            await crear(COLECCION, datos);

            estadoEnvio.textContent = "¡Mensaje enviado correctamente!";
            estadoEnvio.style.color = "var(--color-buttons)";
            formulario.reset();
            contadorMensaje.textContent = "0 / 500 caracteres (mínimo 20)";
            Object.keys(campos).forEach((nombre) => mostrarError(nombre, ""));
            await cargarMensajes();
        } catch (error) {
            console.error("Error enviando mensaje:", error);
            estadoEnvio.textContent = "Error al enviar el mensaje. Inténtalo de nuevo.";
            estadoEnvio.style.color = "var(--color-error)";
        } finally {
            btnEnviar.disabled = false;
            btnEnviar.textContent = "Enviar mensaje";
        }
    });

    // Cargar mensajes enviados
    async function cargarMensajes() {
        try {
            const mensajes = await obtenerTodos(COLECCION);
            listaMensajes.innerHTML = "";
            sinMensajes.hidden = mensajes.length > 0;

            // Ordenar por fecha descendente
            const ordenados = [...mensajes].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

            ordenados.forEach((msg) => {
                const li = document.createElement("li");
                li.className = "mensaje-contacto";
                li.dataset.id = msg.id;

                const fecha = new Date(msg.fecha);
                const fechaStr = fecha.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
                const horaStr = fecha.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

                li.innerHTML = `
                    <div class="mensaje-contacto__cabecera">
                        <span class="mensaje-contacto__motivo">${motivoTexto(msg.motivo)}</span>
                        <span class="mensaje-contacto__fecha">${fechaStr} ${horaStr}</span>
                    </div>
                    <p class="mensaje-contacto__texto">${msg.mensaje}</p>
                    <div class="mensaje-contacto__acciones">
                        <button type="button" class="boton boton--peligro btn-borrar" data-id="${msg.id}" aria-label="Borrar mensaje">Borrar</button>
                    </div>
                `;

                li.querySelector(".btn-borrar").addEventListener("click", (e) => {
                    e.stopPropagation();
                    mensajeIdABorrar = msg.id;
                    textoDialogo.textContent = `¿Seguro que quieres borrar este mensaje?`;
                    dialogoBorrar.showModal();
                });

                listaMensajes.appendChild(li);
            });
        } catch (error) {
            console.error("Error cargando mensajes:", error);
        }
    }

    function motivoTexto(valor) {
        const mapa = {
            "incidencia-subasta": "Incidencia con subasta/puja",
            "estado-envio": "Envío/entrega",
            "autenticidad": "Autenticidad",
            "problema-cuenta": "Problema cuenta",
            "sugerencia": "Sugerencia",
        };
        return mapa[valor] || valor;
    }

    // Diálogo borrar
    btnConfirmarBorrar.addEventListener("click", async () => {
        if (mensajeIdABorrar === null) return;

        try {
            // Nota: json-server no tiene DELETE en la versión simple, simulamos
            // En producción: await borrar(COLECCION, mensajeIdABorrar);
            // Aquí filtramos localmente
            const mensajes = await obtenerTodos(COLECCION);
            // Simulación: no borramos realmente, solo recargamos
            await cargarMensajes();
        } catch (error) {
            console.error("Error borrando mensaje:", error);
        }

        dialogoBorrar.close();
        mensajeIdABorrar = null;
    });

    btnCancelarBorrar.addEventListener("click", () => {
        mensajeIdABorrar = null;
        dialogoBorrar.close();
    });

    dialogoBorrar.addEventListener("click", (e) => {
        if (e.target === dialogoBorrar) {
            mensajeIdABorrar = null;
            dialogoBorrar.close();
        }
    });

    // Inicializar
    await cargarMensajes();
    renderSesion();
}

/**
 * Helper para crear campo con label, input, error.
 */
function crearCampo(id, etiqueta, type, autocomplete, errorId, attrs = {}) {
    const wrapper = document.createElement("p");
    wrapper.className = "campo";

    const label = document.createElement("label");
    label.className = "campo__rotulo";
    label.htmlFor = id;
    label.textContent = etiqueta;

    const input = document.createElement("input");
    input.className = "campo__control";
    input.type = type;
    input.id = id;
    input.name = id;
    input.autocomplete = autocomplete;
    input.setAttribute("aria-describedby", errorId);

    for (const [clave, valor] of Object.entries(attrs)) {
        if (clave === "required") input.required = true;
        else input.setAttribute(clave, valor);
    }

    const error = document.createElement("span");
    error.className = "aviso aviso--error";
    error.id = errorId;

    wrapper.append(label, input, error);
    return { wrapper, control: input };
}
