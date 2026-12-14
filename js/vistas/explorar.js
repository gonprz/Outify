import { obtenerTodos } from "../almacen.js";
import { renderSesion, usuarioActual } from "../sesion.js";

/**
 * Vista de explorar (pública, solo móvil). Grid de publicaciones reales.
 * Buscador de usuarios. Al clicar usuario -> su perfil público.
 * @param {Object} params Parámetros de ruta.
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function explorar(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    app.replaceChildren();
    app.classList.add("vista--explorar");

    // --- Header móvil ---
    const header = document.createElement("header");
    header.className = "cabecera";

    const nav = document.createElement("nav");
    nav.className = "cabecera__nav";
    nav.setAttribute("aria-label", "Cabecera");

    // Botón volver
    const btnVolver = document.createElement("a");
    btnVolver.className = "cabecera__enlace";
    btnVolver.href = "#/";
    btnVolver.setAttribute("aria-label", "Volver");
    btnVolver.innerHTML = `
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
            <path d="M0 0h24v24H0z" fill="none" />
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 18L4 12L10 6M4 12H14.5M20 12H17.5" />
        </svg>
    `;

    // Buscador
    const buscador = document.createElement("p");
    buscador.className = "cabecera__buscador";

    const inputBuscar = document.createElement("input");
    inputBuscar.className = "cabecera__campo";
    inputBuscar.type = "search";
    inputBuscar.placeholder = "Buscar usuarios...";
    inputBuscar.id = "buscarExplorar";

    buscador.appendChild(inputBuscar);

    // Zona sesión
    const zonaSesion = document.createElement("p");
    zonaSesion.className = "sesion";
    zonaSesion.id = "zona-sesion";

    nav.append(btnVolver, buscador, zonaSesion);
    header.appendChild(nav);

    // --- Main ---
    const main = document.createElement("main");

    const h1 = document.createElement("h1");
    h1.className = "solo-lectores";
    h1.textContent = "Explorar";

    const h2 = document.createElement("h2");
    h2.className = "subtitulo";
    h2.textContent = "Explorar";

    // --- Contenedor resultados de usuarios (aparece al buscar) ---
    const sectionUsuarios = document.createElement("section");
    sectionUsuarios.className = "explorar-usuarios oculto";
    sectionUsuarios.setAttribute("aria-label", "Usuarios encontrados");

    const h2Usuarios = document.createElement("h2");
    h2Usuarios.className = "subtitulo";
    h2Usuarios.textContent = "Usuarios";

    const gridUsuarios = document.createElement("div");
    gridUsuarios.className = "explorar-usuarios__grid";

    sectionUsuarios.append(h2Usuarios, gridUsuarios);

    // Galería de publicaciones (3 columnas)
    const sectionGaleria = document.createElement("section");
    sectionGaleria.className = "galeria-perfil galeria-perfil--tres";
    sectionGaleria.setAttribute("aria-label", "Publicaciones");

    const h2Galeria = document.createElement("h2");
    h2Galeria.className = "solo-lectores";
    h2Galeria.textContent = "Publicaciones";

    // Estado
    let todasPublicaciones = [];
    let usuarios = [];

    // --- Diálogo detalle de publicación ---
    const dialogoPublicacion = document.createElement("dialog");
    dialogoPublicacion.id = "ventanaPublicacionExplorar";
    dialogoPublicacion.className = "dialogo-publicacion";

    const formCerrarPublicacion = document.createElement("form");
    formCerrarPublicacion.setAttribute("method", "dialog");

    const btnCerrarPublicacion = document.createElement("button");
    btnCerrarPublicacion.type = "submit";
    btnCerrarPublicacion.className = "boton boton--cerrar";
    btnCerrarPublicacion.textContent = "X";
    btnCerrarPublicacion.setAttribute("aria-label", "Cerrar detalle");

    formCerrarPublicacion.appendChild(btnCerrarPublicacion);

    const contenedorPublicacion = document.createElement("article");
    contenedorPublicacion.id = "detallePublicacionExplorar";
    contenedorPublicacion.className = "publicacion publicacion--inicio";

    dialogoPublicacion.appendChild(formCerrarPublicacion);
    dialogoPublicacion.appendChild(contenedorPublicacion);

    // Cerrar al click en backdrop
    dialogoPublicacion.addEventListener("click", (e) => {
        if (e.target === dialogoPublicacion) dialogoPublicacion.close();
    });

    // Cargar publicaciones y usuarios
    async function cargarPublicaciones() {
        try {
            [todasPublicaciones, usuarios] = await Promise.all([
                obtenerTodos("publicaciones"),
                obtenerTodos("usuarios")
            ]);

            // Ordenar por fecha (más reciente primero)
            todasPublicaciones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

            renderizarGaleria(todasPublicaciones);
        } catch (error) {
            console.error("Error cargando publicaciones:", error);
            sectionGaleria.innerHTML = `<p class="aviso aviso--error">Error al cargar publicaciones</p>`;
        }
    }

    // Renderizar galería de publicaciones
    function renderizarGaleria(publicaciones) {
        sectionGaleria.innerHTML = "";

        if (publicaciones.length === 0) {
            const vacio = document.createElement("p");
            vacio.className = "aviso aviso--vacio";
            vacio.textContent = "No hay publicaciones aún";
            sectionGaleria.appendChild(vacio);
            return;
        }

        publicaciones.forEach((pub) => {
            const autor = usuarios.find((u) => u.id === pub.idAutor);
            const figura = document.createElement("figure");
            figura.className = "galeria-perfil__item galeria-perfil__item--recto";
            figura.tabIndex = 0;
            figura.role = "button";
            figura.dataset.pubId = pub.id;
            figura.style.cursor = "pointer";

            const img = document.createElement("img");
            img.className = "galeria-perfil__imagen";
            img.src = pub.imagen;
            img.alt = pub.descripcion || `Publicación de ${autor?.nombre || "usuario"}`;
            img.loading = "lazy";

            figura.appendChild(img);
            sectionGaleria.appendChild(figura);

            // Click / Enter para abrir detalle
            const abrirDetalle = () => abrirDetallePublicacion(pub);
            figura.addEventListener("click", abrirDetalle);
            figura.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    abrirDetalle();
                }
            });
        });
    }

    // Renderizar resultados de usuarios
    function renderizarUsuarios(usuariosFiltrados) {
        gridUsuarios.innerHTML = "";

        sectionUsuarios.classList.remove("oculto");

        if (usuariosFiltrados.length === 0) {
            const vacio = document.createElement("p");
            vacio.className = "aviso aviso--vacio";
            vacio.textContent = "No se encontraron usuarios";
            gridUsuarios.appendChild(vacio);
            return;
        }

        usuariosFiltrados.forEach((user) => {
            // No mostrar al usuario actual en resultados
            const yo = usuarioActual();
            if (yo && user.id === yo.id) return;

            const tarjeta = document.createElement("article");
            tarjeta.className = "explorar-usuario__tarjeta";
            tarjeta.tabIndex = 0;
            tarjeta.role = "button";
            tarjeta.style.cursor = "pointer";

            // Wrapper clicable que cubre toda la tarjeta (semántica neutra, no es div)
            const areaClick = document.createElement("span");
            areaClick.className = "explorar-usuario__area-click";
            areaClick.setAttribute("aria-hidden", "true");

            areaClick.innerHTML = `
                <img class="explorar-usuario__avatar" src="${user.foto || "assets/img/pfp.jpg"}" alt="${user.nombre}" width="64" height="64">
                <span class="explorar-usuario__nombre">${user.nombre}</span>
            `;

            tarjeta.appendChild(areaClick);

            // Click -> navegar a perfil público del usuario
            const irPerfil = () => contexto.ir(`#/usuario/${user.id}`);
            areaClick.addEventListener("click", irPerfil);
            tarjeta.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    irPerfil();
                }
            });

            gridUsuarios.appendChild(tarjeta);
        });
    }

    // Función para abrir detalle de publicación
    async function abrirDetallePublicacion(pub) {
        const contenedor = dialogoPublicacion.querySelector("#detallePublicacionExplorar");
        const autor = usuarios.find((u) => u.id === pub.idAutor);

        // Cargar comentarios si existen (usar usuarios ya cargados)
        let comentariosHTML = "";
        if (pub.comentarios && pub.comentarios.length > 0) {
            comentariosHTML = pub.comentarios.map((comentario) => {
                const autorComentario = usuarios.find((u) => u.id === comentario.idAutor);
                return `
                    <p class="publicacion__comentario">
                        <span class="publicacion__comentarista">${autorComentario?.nombre || "Usuario"}:</span>
                        <span class="publicacion__respuesta">${comentario.texto}</span>
                    </p>
                `;
            }).join("");
        }

        // Formatear fecha
        const fecha = new Date(pub.fecha);
        const fechaStr = formatearFecha(pub.fecha);

        contenedor.innerHTML = `
            <header class="publicacion__cabecera">
                <img class="publicacion__avatar" src="${autor?.foto || "assets/img/pfp.jpg"}" alt="Foto de perfil de ${autor?.nombre || "usuario"}" width="40" height="40">
                <div class="publicacion__usuario">
                    <span class="publicacion__nombre">${autor?.nombre || "Usuario"}</span>
                    <span class="publicacion__musica">${pub.cancion || ""}</span>
                </div>
            </header>
            <img class="publicacion__imagen" src="${pub.imagen}" alt="${pub.descripcion || "Publicación"}" loading="lazy">
            <footer class="publicacion__acciones">
                <p class="publicacion__iconos">
                    <svg class="publicacion__icono" width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M0 0h24v24H0z" fill="none"/>
                        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6.52401 17C7.34949 17.6794 8.19243 18.3044 8.96173 18.9109C10 19.7294 11 20.5 12 20.5C13 20.5 14 19.7294 15.0383 18.9109C17.9806 16.5914 22 14 22 9.1371C22 4.27416 16.4998 0.825464 12 5.50063C7.50016 0.825464 2 4.27416 2 9.1371C2 10.639 2.38338 11.9242 3 13.0516"/>
                    </svg>
                    <span class="publicacion__cifra">${pub.likes || 0}</span>
                    <svg class="publicacion__icono" width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M0 0h24v24H0z" fill="none"/>
                        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 3.33782C15.5291 2.48697 13.8214 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88836 21.6244 10.4003 22 12 22C17.5228 22 22 17.5228 22 12C22 10.1786 21.513 8.47087 20.6622 7"/>
                    </svg>
                    <span class="publicacion__cifra">${pub.comentarios?.length || 0}</span>
                </p>
            </footer>
            <p class="publicacion__descripcion">
                <span class="publicacion__autor">${autor?.nombre || "Usuario"}:</span>
                <span class="publicacion__texto">${pub.descripcion || ""}</span>
            </p>
            ${comentariosHTML}
            <p class="publicacion__fecha">
                <time datetime="${pub.fecha}">${fechaStr}</time>
            </p>
        `;

        dialogoPublicacion.showModal();
    }

    // Formatea fecha ISO a string legible en español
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

    // Filtrado en buscador (solo usuarios)
    const actualizarBusqueda = () => {
        const query = inputBuscar.value.trim().toLowerCase();
        const buscando = query !== "" || document.activeElement === inputBuscar;
        h2.style.display = buscando ? "none" : "";
        sectionGaleria.style.display = buscando ? "none" : "";

        if (!query) {
            sectionUsuarios.classList.add("oculto");
            return;
        }

        renderizarUsuarios(usuarios.filter((u) => u.nombre.toLowerCase().includes(query)));
    };

    inputBuscar.addEventListener("input", actualizarBusqueda);
    inputBuscar.addEventListener("focus", actualizarBusqueda);
    inputBuscar.addEventListener("blur", actualizarBusqueda);

    main.append(h1, h2, sectionUsuarios, sectionGaleria);

    // --- Menú inferior (móvil) ---
    const menu = document.createElement("nav");
    menu.className = "menu";
    menu.setAttribute("aria-label", "Menú principal");

    const ul = document.createElement("ul");
    ul.className = "menu__lista";

    const itemsMenu = [
        { href: "#/crear", ariaLabel: "Publicar", icono: "M15 12L12 12M12 12L9 12M12 12L12 9M12 12L12 15M7 3.33782C8.47087 2.48697 10.1786 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 10.1786 2.48697 8.47087 3.33782 7" },
        { href: "#/mensajeria", ariaLabel: "Mensajes", icono: "M17 3.33782C15.5291 2.48697 13.8214 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88836 21.6244 10.4003 22 12 22C17.5228 22 22 17.5228 22 12C22 10.1786 21.513 8.47087 20.6622 7" },
        { href: "#/subastas", ariaLabel: "Subastas", icono: "M20.232 10.5257C19.6468 7.40452 19.3542 5.84393 18.2433 4.92196C17.1324 4 15.5446 4 12.369 4H11.6479C8.47228 4 6.8845 4 5.7736 4.92196C4.66271 5.84393 4.37009 7.40452 3.78487 10.5257C2.96195 14.9146 2.55049 17.1091 3.75011 18.5545C4.94973 20 7.18244 20 11.6478 20H12.369C16.8344 20 19.0672 20 20.2668 18.5545C20.9628 17.7159 21.1165 16.6252 20.9621 15M9.1709 8C9.58273 9.16519 10.694 10 12.0002 10C13.3064 10 14.4177 9.16519 14.8295 8" },
        { href: "#/perfil", ariaLabel: "Perfil", icono: "M0 0h24v24H0zM17.9696 20C17.8105 17.1085 16.9252 15 12.0004 15C7.0757 15 6.1904 17.1085 6.03125 20M7 3.33782C8.47087 2.48697 10.1786 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 10.1786 2.48697 8.47087 3.33782 7" },
    ];

    itemsMenu.forEach((item) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.className = "menu__enlace";
        a.href = item.href;
        a.setAttribute("aria-label", item.ariaLabel);
        a.innerHTML = `
            <svg class="menu__icono" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="${item.icono}" />
            </svg>
        `;
        li.appendChild(a);
        ul.appendChild(li);
    });

    menu.appendChild(ul);

    // Montar todo
    app.append(header, main, menu);
    app.appendChild(dialogoPublicacion);

    // Inicializar
    await cargarPublicaciones();
    renderSesion();
}
