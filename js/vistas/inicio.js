import { obtenerTodos } from "../almacen.js";
import { renderSesion, usuarioActual } from "../sesion.js";

/**
 * Vista de inicio. Renderiza las historias (solo usuarios con contenido < 24h) 
 * y las últimas 5 publicaciones reales dentro del contenedor #app de la SPA.
 * @param {Object} params Parámetros de ruta (vacío en esta vista).
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function inicio(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    app.replaceChildren();

    // --- Cargar datos para historias ---
    const [todasPublicaciones, usuarios] = await Promise.all([
        obtenerTodos("publicaciones"),
        obtenerTodos("usuarios")
    ]);

    const yo = usuarioActual();
    const ahora = new Date();

    // Función para verificar si un usuario tiene historia activa (< 24h)
    function tieneHistoriaActiva(userId) {
        const pubsUsuario = todasPublicaciones
            .filter((p) => p.idAutor === userId)
            .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
        
        if (pubsUsuario.length === 0) return false;
        
        const ultimaPub = pubsUsuario[0];
        const diffHoras = (ahora - new Date(ultimaPub.fecha)) / 3600000;
        return diffHoras <= 24;
    }

    // --- Lista de historias ---
    const listaHistorias = document.createElement("ul");
    listaHistorias.className = "historias oculto-escritorio";

    // Usuario actual (solo si tiene historia activa)
    const historiasFinales = [];
    
    if (yo && tieneHistoriaActiva(yo.id)) {
        historiasFinales.push({
            nombre: "Tu historia",
            imagen: yo.foto || "assets/img/pfp.jpg",
            alt: "Tu historia",
            username: yo.nombre,
            userId: yo.id
        });
    }

    // Otros usuarios que tienen historia activa
    for (const u of usuarios) {
        if (u.id !== yo?.id && tieneHistoriaActiva(u.id)) {
            historiasFinales.push({
                nombre: u.nombre,
                imagen: u.foto || "assets/img/pfp.jpg",
                alt: u.nombre,
                username: u.nombre,
                userId: u.id
            });
        }
    }

    // Si no hay historias, no mostrar la barra
    if (historiasFinales.length === 0) {
        // No append listaHistorias al app
    } else {
        historiasFinales.forEach((h, index) => {
            const li = document.createElement("li");
            li.className = "historia";

            const figure = document.createElement("figure");
            figure.className = "historia__avatar";

            const img = document.createElement("img");
            img.className = "historia__imagen";
            img.src = h.imagen;
            img.alt = h.alt;

            const span = document.createElement("span");
            span.className = "historia__nombre";
            span.textContent = h.nombre;

            figure.appendChild(img);
            li.appendChild(figure);
            li.appendChild(span);

            li.dataset.username = h.username;
            li.dataset.userimagen = h.imagen;
            li.dataset.userid = h.userId;

            listaHistorias.appendChild(li);
        });

        app.appendChild(listaHistorias);
    }

    // Si no hay historias, seguimos con el resto de la vista (publicaciones)

    // --- Modal historia ---
    const dialogoHistoria = document.createElement("dialog");
    dialogoHistoria.id = "ventanaHistoria";
    dialogoHistoria.className = "dialogo-historia";

    const formCerrarHistoria = document.createElement("form");
    formCerrarHistoria.setAttribute("method", "dialog");

    const btnCerrarHistoria = document.createElement("button");
    btnCerrarHistoria.type = "submit";
    btnCerrarHistoria.className = "boton boton--cerrar";
    btnCerrarHistoria.textContent = "X";
    btnCerrarHistoria.setAttribute("aria-label", "Cerrar historia");

    formCerrarHistoria.appendChild(btnCerrarHistoria);

    const contenedorHistoria = document.createElement("article");
    contenedorHistoria.id = "detalleHistoria";
    contenedorHistoria.className = "historia-detalle";

    dialogoHistoria.appendChild(formCerrarHistoria);
    dialogoHistoria.appendChild(contenedorHistoria);

    // Cerrar al click en backdrop
    dialogoHistoria.addEventListener("click", (e) => {
        if (e.target === dialogoHistoria) dialogoHistoria.close();
    });

    app.appendChild(dialogoHistoria);

    // Función para abrir historia
    async function abrirHistoria(userId, imagenUsuario) {
        try {
            // Encontrar el usuario por ID
            const usuario = usuarios.find((u) => u.id === userId);
            if (!usuario) return;
            const nombreUsuario = usuario.nombre;

            // Filtrar publicaciones de ese usuario y ordenar por fecha
            const pubsUsuario = todasPublicaciones
                .filter((p) => p.idAutor === usuario.id)
                .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

            if (pubsUsuario.length === 0) {
                contenedorHistoria.innerHTML = `
                    <p class="aviso aviso--vacio">Este usuario no tiene publicaciones</p>
                `;
                dialogoHistoria.showModal();
                return;
            }

            const ultimaPub = pubsUsuario[0];
            const ahora = new Date();
            const diffMs = ahora - new Date(ultimaPub.fecha);
            const diffHoras = diffMs / 3600000;

            // Solo disponible si tiene menos de 24 horas
            if (diffHoras > 24) {
                contenedorHistoria.innerHTML = `
                    <p class="aviso aviso--vacio">Esta historia ha expirado (más de 24h)</p>
                `;
                dialogoHistoria.showModal();
                return;
            }

            // Formatear tiempo
            const tiempoTexto = diffHoras < 1 
                ? `Hace ${Math.floor(diffMs / 60000)} min`
                : `Hace ${Math.floor(diffHoras)} h`;

            contenedorHistoria.innerHTML = `
                <header class="historia-detalle__cabecera">
                    <img src="${imagenUsuario}" alt="${nombreUsuario}" class="historia-detalle__avatar" width="56" height="56">
                    <div>
                        <h3 class="historia-detalle__nombre">${nombreUsuario}</h3>
                        <span class="historia-detalle__tiempo">${tiempoTexto}</span>
                    </div>
                </header>
                <img src="${ultimaPub.imagen}" alt="${ultimaPub.descripcion || 'Historia'}" class="historia-detalle__imagen" loading="lazy">
            `;

            dialogoHistoria.showModal();
        } catch (error) {
            console.error("Error abriendo historia:", error);
            contenedorHistoria.innerHTML = `<p class="aviso aviso--error">Error al cargar historia</p>`;
            dialogoHistoria.showModal();
        }
    }

    // Añadir click a cada historia
    listaHistorias.querySelectorAll(".historia").forEach((li) => {
        const userId = Number(li.dataset.userid);
        const imagen = li.dataset.userimagen;
        
        li.style.cursor = "pointer";
        li.tabIndex = 0;
        li.role = "button";
        
        const handler = () => abrirHistoria(userId, imagen);
        li.addEventListener("click", handler);
        li.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handler();
            }
        });
    });

    // --- Últimas 5 publicaciones reales (reutilizar datos ya cargados) ---
    try {
        // Ordenar por fecha (más recientes primero) y limitar a 5
        const ultimasPublicaciones = todasPublicaciones
            .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
            .slice(0, 5);

        if (ultimasPublicaciones.length === 0) {
            const vacio = document.createElement("p");
            vacio.className = "aviso aviso--vacio";
            vacio.textContent = "No hay publicaciones aún";
            app.appendChild(vacio);
        } else {
            // Renderizar cada publicación
            ultimasPublicaciones.forEach((pub) => {
                const autor = usuarios.find((u) => u.id === pub.idAutor);
                const publicacion = crearElementoPublicacion(pub, autor);
                app.appendChild(publicacion);
            });
        }

    } catch (error) {
        console.error("Error cargando publicaciones:", error);
        const errorEl = document.createElement("p");
        errorEl.className = "aviso aviso--error";
        errorEl.textContent = "Error al cargar publicaciones";
        app.appendChild(errorEl);
    }

    renderSesion();
}

/**
 * Crea un elemento <article> con la estructura completa de una publicación
 * (igual que en el feed: avatar, imagen, acciones, descripción, comentarios, fecha).
 */
function crearElementoPublicacion(pub, autor) {
    const article = document.createElement("article");
    article.className = "publicacion publicacion--inicio";

    // Header con avatar + nombre + canción
    const cabecera = document.createElement("header");
    cabecera.className = "publicacion__cabecera";

    const avatar = document.createElement("img");
    avatar.className = "publicacion__avatar";
    avatar.src = autor?.foto || "assets/img/pfp.jpg";
    avatar.alt = `Foto de perfil de ${autor?.nombre || "usuario"}`;
    avatar.width = 40;
    avatar.height = 40;

    const usuarioDiv = document.createElement("div");
    usuarioDiv.className = "publicacion__usuario";

    const nombre = document.createElement("span");
    nombre.className = "publicacion__nombre";
    nombre.textContent = autor?.nombre || "Usuario";

    const musica = document.createElement("span");
    musica.className = "publicacion__musica";
    musica.textContent = pub.cancion || "";

    usuarioDiv.append(nombre, musica);
    cabecera.append(avatar, usuarioDiv);

    // Imagen principal
    const imagen = document.createElement("img");
    imagen.className = "publicacion__imagen";
    imagen.src = pub.imagen;
    imagen.alt = pub.descripcion || "Publicación";
    imagen.loading = "lazy";

    // Acciones (likes, comentarios)
    const acciones = document.createElement("footer");
    acciones.className = "publicacion__acciones";

    const iconos = document.createElement("p");
    iconos.className = "publicacion__iconos";

    // Like SVG
    const svgLike = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgLike.setAttribute("class", "publicacion__icono");
    svgLike.setAttribute("width", "1em");
    svgLike.setAttribute("height", "1em");
    svgLike.setAttribute("viewBox", "0 0 24 24");
    svgLike.setAttribute("aria-hidden", "true");
    svgLike.innerHTML = `
        <path d="M0 0h24v24H0z" fill="none"/>
        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6.52401 17C7.34949 17.6794 8.19243 18.3044 8.96173 18.9109C10 19.7294 11 20.5 12 20.5C13 20.5 14 19.7294 15.0383 18.9109C17.9806 16.5914 22 14 22 9.1371C22 4.27416 16.4998 0.825464 12 5.50063C7.50016 0.825464 2 4.27416 2 9.1371C2 10.639 2.38338 11.9242 3 13.0516"/>
    `;

    const likes = document.createElement("span");
    likes.className = "publicacion__cifra";
    likes.textContent = pub.likes || 0;

    // Comentario SVG
    const svgComentario = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgComentario.setAttribute("class", "publicacion__icono");
    svgComentario.setAttribute("width", "1em");
    svgComentario.setAttribute("height", "1em");
    svgComentario.setAttribute("viewBox", "0 0 24 24");
    svgComentario.setAttribute("aria-hidden", "true");
    svgComentario.innerHTML = `
        <path d="M0 0h24v24H0z" fill="none"/>
        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 3.33782C15.5291 2.48697 13.8214 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88836 21.6244 10.4003 22 12 22C17.5228 22 22 17.5228 22 12C22 10.1786 21.513 8.47087 20.6622 7"/>
    `;

    const comentarios = document.createElement("span");
    comentarios.className = "publicacion__cifra";
    comentarios.textContent = pub.comentarios?.length || 0;

    iconos.append(svgLike, likes, svgComentario, comentarios);
    acciones.appendChild(iconos);

    // Descripción
    const descripcion = document.createElement("p");
    descripcion.className = "publicacion__descripcion";

    const autorSpan = document.createElement("span");
    autorSpan.className = "publicacion__autor";
    autorSpan.textContent = `${autor?.nombre || "Usuario"}:`;

    const texto = document.createElement("span");
    texto.className = "publicacion__texto";
    texto.textContent = pub.descripcion || "";

    descripcion.append(autorSpan, texto);

    // Comentarios (si existen, máx 3)
    if (pub.comentarios && pub.comentarios.length > 0) {
        pub.comentarios.slice(0, 3).forEach((comentario) => {
            const autorComentario = usuarios.find((u) => u.id === comentario.idAutor);
            const pComentario = document.createElement("p");
            pComentario.className = "publicacion__comentario";

            const comentarista = document.createElement("span");
            comentarista.className = "publicacion__comentarista";
            comentarista.textContent = `${autorComentario?.nombre || "Usuario"}:`;

            const respuesta = document.createElement("span");
            respuesta.className = "publicacion__respuesta";
            respuesta.textContent = comentario.texto;

            pComentario.append(comentarista, respuesta);
            article.appendChild(pComentario);
        });
    }

    // Fecha
    const fecha = document.createElement("p");
    fecha.className = "publicacion__fecha";
    const time = document.createElement("time");
    time.setAttribute("datetime", pub.fecha);
    time.textContent = formatearFecha(pub.fecha);
    fecha.appendChild(time);

    // Montar todo
    article.append(cabecera, imagen, acciones, descripcion, fecha);

    return article;
}

/**
 * Formatea fecha ISO a string legible en español
 */
function formatearFecha(fechaISO) {
    const fecha = new Date(fechaISO);
    const ahora = new Date();
    const diffMs = ahora - fecha;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHoras = Math.floor(diffMs / 3600000);
    const diffDias = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return "Ahora mismo";
    if (diffMin < 60) return `Hace ${diffMin} min`;
    if (diffHoras < 24) return `Hace ${diffHoras} h`;
    if (diffDias < 7) return `Hace ${diffDias} d`;

    return fecha.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}