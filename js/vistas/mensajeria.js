import { obtenerTodos, obtenerPorId, crear, actualizar } from "../almacen.js";
import { usuarioActual, haySesion, renderSesion } from "../sesion.js";

/**
 * Vista de mensajería (protegida). Panel lateral con lista de chats,
 * panel central con mensajes del chat activo, input para enviar,
 * y modal para crear nuevo chat.
 * Polling cada 2s en el chat activo.
 * @param {Object} params Parámetros de ruta.
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function mensajeria(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    if (!contexto.haySesion()) {
        contexto.ir("#/login");
        return;
    }

    const yo = usuarioActual();
    if (!yo) {
        contexto.ir("#/login");
        return;
    }

    app.replaceChildren();

    // --- Layout principal ---
    const contenedorPrincipal = document.createElement("div");
    contenedorPrincipal.className = "mensajeria-layout";

    // --- Panel lateral: lista de chats ---
    const panelLateral = document.createElement("aside");
    panelLateral.className = "panel-chats";
    panelLateral.setAttribute("aria-label", "Lista de conversaciones");

    const cabeceraChats = document.createElement("header");
    cabeceraChats.className = "panel-chats__cabecera";

    const tituloChats = document.createElement("h2");
    tituloChats.className = "panel-chats__titulo";
    tituloChats.textContent = "Mensajes";

    const btnNuevoChat = document.createElement("button");
    btnNuevoChat.type = "button";
    btnNuevoChat.className = "boton boton--primario panel-chats__nuevo";
    btnNuevoChat.id = "btnNuevoChat";
    btnNuevoChat.setAttribute("aria-label", "Nuevo chat");
    btnNuevoChat.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M15 12H9M12 15V9M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/>
        </svg>
    `;

    cabeceraChats.append(tituloChats, btnNuevoChat);

    const listaChats = document.createElement("ul");
    listaChats.className = "lista-chats";
    listaChats.id = "listaChats";
    listaChats.setAttribute("role", "listbox");

    panelLateral.append(cabeceraChats, listaChats);

    // --- Panel central: chat activo ---
    const panelCentral = document.createElement("section");
    panelCentral.className = "panel-chat";
    panelCentral.setAttribute("aria-label", "Conversación activa");

    const chatVacio = document.createElement("div");
    chatVacio.className = "chat-vacio";
    chatVacio.id = "chatVacio";
    chatVacio.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <h3>Selecciona una conversación</h3>
        <p>O crea una nueva para empezar a chatear</p>
    `;

    const chatActivo = document.createElement("div");
    chatActivo.className = "chat-activo oculto";
    chatActivo.id = "chatActivo";
    chatActivo.innerHTML = `
        <header class="chat__cabecera">
            <button type="button" class="chat__volver boton boton--secundario" aria-label="Volver a conversaciones" hidden>
                <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"/>
                    <polyline points="12 19 5 12 12 5"/>
                </svg>
            </button>
            <div class="chat__info">
                <img class="chat__avatar" src="" alt="" width="40" height="40">
                <div>
                    <h3 class="chat__nombre"></h3>
                    <span class="chat__estado">En línea</span>
                </div>
            </div>
        </header>
        <div class="chat__mensajes" id="chatMensajes" role="log" aria-live="polite"></div>
        <form class="chat__enviar" id="formEnviar">
            <input class="chat__campo" type="text" id="inputMensaje" placeholder="Escribe un mensaje..." autocomplete="off" aria-label="Mensaje">
            <button type="submit" class="boton boton--primario chat__btn-enviar" aria-label="Enviar">
                <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
            </button>
        </form>
    `;

    panelCentral.append(chatVacio, chatActivo);

    contenedorPrincipal.append(panelLateral, panelCentral);
    app.appendChild(contenedorPrincipal);

    // --- Modal nuevo chat ---
    const modalNuevoChat = document.createElement("dialog");
    modalNuevoChat.id = "modalNuevoChat";
    modalNuevoChat.innerHTML = `
        <form method="dialog" class="modal-contenido">
            <header class="modal__cabecera">
                <h3>Nuevo chat</h3>
                <button type="button" class="boton boton--cerrar" value="cancelar" aria-label="Cerrar">×</button>
            </header>
            <div class="modal__cuerpo">
                <label class="buscador modal__buscador">
                    <span class="solo-lectores">Buscar usuario</span>
                    <input type="search" id="buscarUsuarioNuevoChat" placeholder="Buscar usuario..." autocomplete="off">
                </label>
                <ul class="lista-usuarios-modal" id="listaUsuariosModal" role="listbox"></ul>
                <p class="aviso aviso--vacio oculto" id="sinResultadosBusqueda">No se encontraron usuarios</p>
            </div>
        </form>
    `;
    app.appendChild(modalNuevoChat);

    // --- Estado y lógica ---
    let chats = [];
    let usuarios = [];
    let chatActivoId = null;
    let pollingInterval = null;
    let abortController = null;

    // Cargar datos iniciales
    async function cargarDatosIniciales() {
        try {
            [chats, usuarios] = await Promise.all([
                obtenerTodos("chats"),
                obtenerTodos("usuarios")
            ]);
            renderizarListaChats();
        } catch (error) {
            console.error("Error cargando datos iniciales:", error);
            listaChats.innerHTML = `<li class="aviso aviso--error">Error al cargar chats</li>`;
        }
    }

    // Renderizar lista de chats en panel lateral
    function renderizarListaChats() {
        listaChats.innerHTML = "";

        if (chats.length === 0) {
            const vacio = document.createElement("li");
            vacio.className = "aviso aviso--vacio";
            vacio.textContent = "No tienes conversaciones aún";
            listaChats.appendChild(vacio);
            return;
        }

        // Ordenar por fecha último mensaje (más reciente primero)
        const chatsOrdenados = [...chats].sort((a, b) =>
            new Date(b.fechaUltimoMensaje) - new Date(a.fechaUltimoMensaje)
        );

        chatsOrdenados.forEach((chat) => {
            const otroParticipanteId = chat.participantes.find((id) => id !== yo.id);
            const otro = usuarios.find((u) => u.id === otroParticipanteId);
            if (!otro) return;

            const noLeidos = chat.noLeidos?.[yo.id] || 0;
            const esActivo = chat.id === chatActivoId;

            const li = document.createElement("li");
            li.className = `chat-item ${esActivo ? "activo" : ""}`;
            li.dataset.chatId = chat.id;
            li.setAttribute("role", "option");
            li.setAttribute("aria-selected", esActivo);

            const fecha = new Date(chat.fechaUltimoMensaje);
            const hora = fecha.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

            li.innerHTML = `
                <img class="chat-item__avatar" src="${otro.foto || "assets/img/pfp.jpg"}" alt="" width="44" height="44">
                <div class="chat-item__info">
                    <div class="chat-item__cabecera">
                        <span class="chat-item__nombre">${otro.nombre}</span>
                        <time class="chat-item__hora" datetime="${chat.fechaUltimoMensaje}">${hora}</time>
                    </div>
                    <p class="chat-item__ultimo">${chat.ultimoMensaje}</p>
                </div>
                ${noLeidos > 0 ? `<span class="chat-item__badge" aria-label="${noLeidos} no leídos">${noLeidos > 9 ? "9+" : noLeidos}</span>` : ""}
            `;

            li.addEventListener("click", () => abrirChat(chat.id));
            listaChats.appendChild(li);
        });
    }

    // Abrir chat
    async function abrirChat(chatId) {
        const chat = chats.find((c) => c.id === chatId);
        if (!chat) return;

        // Detener polling anterior
        detenerPolling();

        chatActivoId = chatId;

        // Marcar como leídos mis mensajes en este chat
        if (chat.noLeidos?.[yo.id] > 0) {
            chat.noLeidos[yo.id] = 0;
            try {
                await actualizar("chats", chatId, { noLeidos: chat.noLeidos });
            } catch (error) {
                console.error("Error marcando como leído:", error);
            }
        }

        // UI: mostrar chat activo, ocultar vacío
        chatVacio.classList.add("oculto");
        chatActivo.classList.remove("oculto");

        // MÓVIL: cambiar a vista de chat (ocultar lista, mostrar chat)
        contenedorPrincipal.classList.add("vista-chat");

        // Mostrar botón volver en cabecera (solo móvil via CSS)
        const btnVolver = chatActivo.querySelector(".chat__volver");
        if (btnVolver) btnVolver.hidden = false;

        // Actualizar cabecera del chat
        const otroParticipanteId = chat.participantes.find((id) => id !== yo.id);
        const otro = usuarios.find((u) => u.id === otroParticipanteId);
        if (otro) {
            chatActivo.querySelector(".chat__avatar").src = otro.foto || "assets/img/pfp.jpg";
            chatActivo.querySelector(".chat__avatar").alt = otro.nombre;
            chatActivo.querySelector(".chat__nombre").textContent = otro.nombre;
        }

        // Cargar mensajes del chat
        await cargarMensajesChat(chatId);

        // Iniciar polling cada 2s
        iniciarPolling(chatId);

        // Actualizar lista lateral (marcar activo)
        renderizarListaChats();

        // Scroll al final
        scrollAlFinal();
    }

    // Volver a lista de chats (móvil)
    function volverAListaChats() {
        contenedorPrincipal.classList.remove("vista-chat");
        const btnVolver = chatActivo.querySelector(".chat__volver");
        if (btnVolver) btnVolver.hidden = true;
    }

    // Cargar mensajes de un chat
    async function cargarMensajesChat(chatId) {
        const contenedorMensajes = chatActivo.querySelector("#chatMensajes");
        contenedorMensajes.innerHTML = '<div class="aviso aviso--cargando">Cargando mensajes…</div>';

        try {
            const todosMensajes = await obtenerTodos("mensajesChat");
            const mensajesChat = todosMensajes
                .filter((m) => m.chatId === chatId)
                .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

            contenedorMensajes.innerHTML = "";

            if (mensajesChat.length === 0) {
                const vacio = document.createElement("p");
                vacio.className = "aviso aviso--vacio";
                vacio.textContent = "No hay mensajes aún. ¡Empieza la conversación!";
                contenedorMensajes.appendChild(vacio);
                return;
            }

            mensajesChat.forEach((msg) => {
                const esMio = msg.emisorId === yo.id;
                const div = document.createElement("div");
                div.className = `mensaje ${esMio ? "mensaje--mio" : "mensaje--otro"}`;
                div.dataset.mensajeId = msg.id;

                const fecha = new Date(msg.fecha);
                const hora = fecha.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

                div.innerHTML = `
                    ${!esMio ? `<img class="mensaje__avatar" src="${usuarios.find(u => u.id === msg.emisorId)?.foto || "assets/img/pfp.jpg"}" alt="" width="44" height="44">` : ""}
                    <div class="mensaje__contenido">
                        <p class="mensaje__texto">${msg.texto}</p>
                        <span class="mensaje__hora">${hora}${esMio && msg.leido ? ' <span class="mensaje__leido" aria-label="Leído">✓✓</span>' : ""}</span>
                    </div>
                `;
                contenedorMensajes.appendChild(div);
            });

            scrollAlFinal();
        } catch (error) {
            console.error("Error cargando mensajes:", error);
            contenedorMensajes.innerHTML = `<p class="aviso aviso--error">Error al cargar mensajes</p>`;
        }
    }

    // Enviar mensaje
    const formEnviar = chatActivo.querySelector("#formEnviar");
    const inputMensaje = chatActivo.querySelector("#inputMensaje");

    formEnviar.addEventListener("submit", async (e) => {
        e.preventDefault();
        const texto = inputMensaje.value.trim();
        if (!texto || !chatActivoId) return;

        inputMensaje.value = "";
        inputMensaje.disabled = true;

        try {
            const nuevoMensaje = {
                chatId: chatActivoId,
                emisorId: yo.id,
                texto,
                fecha: new Date().toISOString(),
                leido: false
            };

            const mensajeCreado = await crear("mensajesChat", nuevoMensaje);

            // Actualizar chat en lista (último mensaje y fecha)
            const chat = chats.find((c) => c.id === chatActivoId);
            if (chat) {
                chat.ultimoMensaje = texto;
                chat.fechaUltimoMensaje = mensajeCreado.fecha;
                chat.noLeidos = chat.noLeidos || {};
                chat.noLeidos[yo.id] = 0;
                // Incrementar no leídos del otro participante
                const otroId = chat.participantes.find((id) => id !== yo.id);
                if (otroId) {
                    chat.noLeidos[otroId] = (chat.noLeidos[otroId] || 0) + 1;
                }
                await actualizar("chats", chatActivoId, {
                    ultimoMensaje: chat.ultimoMensaje,
                    fechaUltimoMensaje: chat.fechaUltimoMensaje,
                    noLeidos: chat.noLeidos
                });
            }

            // Añadir mensaje a la UI inmediatamente (optimista)
            await cargarMensajesChat(chatActivoId);
        } catch (error) {
            console.error("Error enviando mensaje:", error);
            inputMensaje.value = texto; // Restaurar texto si falla
        } finally {
            inputMensaje.disabled = false;
            inputMensaje.focus();
        }
    });

    // Botón volver (móvil)
    const btnVolver = chatActivo.querySelector(".chat__volver");
    btnVolver?.addEventListener("click", volverAListaChats);

    // Polling cada 2s
    function iniciarPolling(chatId) {
        abortController = new AbortController();
        pollingInterval = setInterval(async () => {
            if (abortController.signal.aborted) return;
            try {
                const todosMensajes = await obtenerTodos("mensajesChat", { signal: abortController.signal });
                const mensajesChat = todosMensajes
                    .filter((m) => m.chatId === chatId)
                    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

                // Solo actualizar si hay mensajes nuevos
                const contenedorMensajes = chatActivo.querySelector("#chatMensajes");
                const ultimoRenderizado = contenedorMensajes.querySelector(".mensaje:last-child");
                const ultimoId = ultimoRenderizado ? Number(ultimoRenderizado.dataset.mensajeId) : 0;
                const nuevos = mensajesChat.filter((m) => m.id > ultimoId);

                if (nuevos.length > 0) {
                    // Hay mensajes nuevos, recargar todo (simple y robusto)
                    await cargarMensajesChat(chatId);

                    // Actualizar badge no leídos en lista lateral
                    const chat = chats.find((c) => c.id === chatId);
                    if (chat) {
                        const noLeidosNuevos = nuevos.filter((m) => m.emisorId !== yo.id && !m.leido).length;
                        if (noLeidosNuevos > 0) {
                            chat.noLeidos = chat.noLeidos || {};
                            chat.noLeidos[yo.id] = (chat.noLeidos[yo.id] || 0) + noLeidosNuevos;
                            renderizarListaChats();
                        }
                    }
                }
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Error en polling:", error);
                }
            }
        }, 2000);
    }

    function detenerPolling() {
        if (pollingInterval) {
            clearInterval(pollingInterval);
            pollingInterval = null;
        }
        if (abortController) {
            abortController.abort();
            abortController = null;
        }
    }

    function scrollAlFinal() {
        const contenedorMensajes = chatActivo.querySelector("#chatMensajes");
        contenedorMensajes.scrollTop = contenedorMensajes.scrollHeight;
    }

    // Modal nuevo chat
    const btnNuevoChatEl = panelLateral.querySelector("#btnNuevoChat");
    const modal = modalNuevoChat;
    const inputBuscar = modal.querySelector("#buscarUsuarioNuevoChat");
    const listaUsuariosModal = modal.querySelector("#listaUsuariosModal");
    const sinResultados = modal.querySelector("#sinResultadosBusqueda");

    let debounceTimer = null;

    btnNuevoChatEl.addEventListener("click", () => {
        modal.showModal();
        inputBuscar.focus();
        listaUsuariosModal.innerHTML = "";
        sinResultados.classList.add("oculto");
    });

    modal.addEventListener("close", () => {
        inputBuscar.value = "";
        listaUsuariosModal.innerHTML = "";
    });

    // Click fuera del formulario cierra modal
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.close();
    });

    // Buscar usuarios para nuevo chat
    inputBuscar.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
            const query = inputBuscar.value.trim().toLowerCase();
            listaUsuariosModal.innerHTML = "";
            sinResultados.classList.add("oculto");

            if (!query) return;

            try {
                const todosUsuarios = await obtenerTodos("usuarios");
                // Filtrar: no yo, y que coincida con query en nombre o correo
                const filtrados = todosUsuarios.filter(
                    (u) => u.id !== yo.id &&
                    (u.nombre.toLowerCase().includes(query) || u.correo.toLowerCase().includes(query))
                );

                if (filtrados.length === 0) {
                    sinResultados.classList.remove("oculto");
                    return;
                }

                filtrados.forEach((u) => {
                    const li = document.createElement("li");
                    li.className = "usuario-modal-item";
                    li.dataset.usuarioId = u.id;
                    li.setAttribute("role", "option");
                    li.innerHTML = `
                        <img src="${u.foto || "assets/img/pfp.jpg"}" alt="" width="36" height="36">
                        <span>${u.nombre}</span>
                    `;
                    li.addEventListener("click", () => crearNuevoChat(u.id));
                    listaUsuariosModal.appendChild(li);
                });
            } catch (error) {
                console.error("Error buscando usuarios:", error);
            }
        }, 200);
    });

    // Crear nuevo chat con usuario seleccionado
    async function crearNuevoChat(otroUsuarioId) {
        modal.close();

        // Verificar si ya existe chat entre yo y el otro usuario
        const chatExistente = chats.find(
            (c) => c.participantes.includes(yo.id) && c.participantes.includes(otroUsuarioId)
        );

        if (chatExistente) {
            await abrirChat(chatExistente.id);
            return;
        }

        // Crear nuevo chat
        try {
            const nuevoChat = {
                participantes: [yo.id, otroUsuarioId],
                ultimoMensaje: "",
                fechaUltimoMensaje: new Date().toISOString(),
                noLeidos: { [yo.id]: 0, [otroUsuarioId]: 0 }
            };

            const chatCreado = await crear("chats", nuevoChat);
            chats.push(chatCreado);

            await abrirChat(chatCreado.id);
        } catch (error) {
            console.error("Error creando chat:", error);
        }
    }

    // Limpiar al salir de la vista (importante para no dejar polling huérfano)
    const originalIr = contexto.ir;
    contexto.ir = function (...args) {
        detenerPolling();
        return originalIr.apply(this, args);
    };

    // Inicializar
    await cargarDatosIniciales();
    renderSesion();
}
