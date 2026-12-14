import { obtenerTodos, limpiarSubastasExpiradas, actualizar } from "../almacen.js";
import { renderSesion, usuarioActual, haySesion } from "../sesion.js";
import { pintarSubastas, crearResumen, pintarTarjeta } from "../ui.js";

/**
 * Vista de perfil público de un usuario (accesible para todos).
 * Muestra avatar, nombre, estadísticas y sus publicaciones.
 * @param {Object} params Parámetros de ruta (id del usuario).
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function usuarioPublico(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    app.replaceChildren();

    const userId = Number(params.id);
    if (!userId) {
        contexto.ir("#/explorar");
        return;
    }

    try {
        const [usuarios, todasPublicaciones, todasSubastas] = await Promise.all([
            obtenerTodos("usuarios"),
            obtenerTodos("publicaciones"),
            obtenerTodos("subastas")
        ]);

        const usuario = usuarios.find((u) => u.id === userId);
        if (!usuario) {
            app.innerHTML = `
                <main class="principal">
                    <p class="aviso aviso--error" style="padding: var(--space-24); text-align: center;">
                        Usuario no encontrado
                    </p>
                    <button class="boton boton--primario" onclick="window.history.back()" style="display:block;margin:var(--space-16) auto;">
                        Volver a explorar
                    </button>
                </main>
            `;
            renderSesion();
            return;
        }

        // Filtrar publicaciones de este usuario (más recientes primero)
        const misPublicaciones = todasPublicaciones
            .filter((p) => p.idAutor === userId)
            .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        // Filtrar subastas activas de este usuario (no expiradas, sin comprador)
        const ahora = new Date();
        const misSubastasActivas = todasSubastas
            .filter((s) => s.idVendedor === userId)
            .filter((s) => !s.fechaExpiracion || new Date(s.fechaExpiracion) > ahora)
            .filter((s) => !s.idComprador)
            .sort((a, b) => new Date(b.fechaExpiracion || 0) - new Date(a.fechaExpiracion || 0));

        // --- Header móvil ---
        const header = document.createElement("header");
        header.className = "cabecera cabecera--perfil oculto-escritorio";

        const nav = document.createElement("nav");
        nav.className = "cabecera__accesos";

        // Botón volver
        const btnVolver = document.createElement("a");
        btnVolver.className = "cabecera__acceso cabecera__acceso--primero";
        btnVolver.href = "#/explorar";
        btnVolver.setAttribute("aria-label", "Volver a explorar");
        btnVolver.innerHTML = `
            <svg class="cabecera__acceso-svg" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 18L4 12L10 6M4 12H14.5M20 12H17.5" />
            </svg>
        `;

        // Zona sesión
        const zonaSesion = document.createElement("p");
        zonaSesion.className = "sesion sesion--marca";
        zonaSesion.id = "zona-sesion-perfil";

        nav.append(btnVolver, zonaSesion);
        header.appendChild(nav);

        // --- Main ---
        const main = document.createElement("main");
        main.className = "principal principal--perfil";

        // Perfil de usuario
        const seccionPerfil = document.createElement("section");
        seccionPerfil.className = "perfil perfil--escritorio principal__bloque--perfil";

        const foto = document.createElement("img");
        foto.src = usuario.foto || "assets/img/pfp.jpg";
        foto.alt = `Foto de perfil de ${usuario.nombre}`;
        foto.width = 80;
        foto.height = 80;
        foto.className = "perfil__foto perfil__foto--escritorio";

        const nombre = document.createElement("h1");
        nombre.className = "perfil__nombre perfil__nombre--escritorio";
        nombre.textContent = usuario.nombre;

        const estadisticas = document.createElement("ul");
        estadisticas.className = "perfil__estadisticas perfil__estadisticas--escritorio";

        // Contar publicaciones
        const numPublicaciones = misPublicaciones.length;

        const datos = [
            { numero: "00", etiqueta: "Seguidores" },
            { numero: "00", etiqueta: "Seguidos" },
            { numero: String(numPublicaciones).padStart(2, "0"), etiqueta: "Publicaciones" },
        ];

        datos.forEach((d) => {
            const li = document.createElement("li");
            li.className = "perfil__dato";

            const pNumero = document.createElement("p");
            pNumero.className = "perfil__numero";
            pNumero.textContent = d.numero;

            const pEtiqueta = document.createElement("p");
            pEtiqueta.className = "perfil__etiqueta";
            pEtiqueta.textContent = d.etiqueta;

            li.appendChild(pNumero);
            li.appendChild(pEtiqueta);
            estadisticas.appendChild(li);
        });

        seccionPerfil.append(foto, nombre, estadisticas);

        // --- Sección Subastas Activas (como en perfil propio) ---
        const seccionActivas = document.createElement("section");
        seccionActivas.className = "activas activas--escritorio principal__bloque--perfil";

        const tituloActivas = document.createElement("h2");
        tituloActivas.className = "titulo-bloque titulo-bloque--activas";
        tituloActivas.textContent = "Subastas Activas";

        const btnVer = document.createElement("button");
        btnVer.type = "button";
        btnVer.className = "boton boton--gestion";
        btnVer.id = "btnVerSubastas";
        btnVer.textContent = "Ver";

        seccionActivas.appendChild(tituloActivas);
        seccionActivas.appendChild(btnVer);

        // --- Diálogo lista de subastas del usuario ---
        const dialogoLista = document.createElement("dialog");
        dialogoLista.id = "ventanaListaSubastas";

        const cabeceraDialogo = document.createElement("header");
        cabeceraDialogo.className = "dialogo__cabecera";

        const h2Dialogo = document.createElement("h2");
        h2Dialogo.textContent = `Subastas de ${usuario.nombre}`;

        const formCerrar = document.createElement("form");
        formCerrar.setAttribute("method", "dialog");

        const btnCerrarLista = document.createElement("button");
        btnCerrarLista.type = "submit";
        btnCerrarLista.className = "boton boton--cerrar";
        btnCerrarLista.textContent = "X";

        formCerrar.appendChild(btnCerrarLista);
        cabeceraDialogo.appendChild(h2Dialogo);
        cabeceraDialogo.appendChild(formCerrar);

        const listaSubastas = document.createElement("ul");
        listaSubastas.id = "listaSubastasUsuario";

        dialogoLista.appendChild(cabeceraDialogo);
        dialogoLista.appendChild(listaSubastas);

        // --- Diálogo tarjeta de subasta (con puja) ---
        const dialogoTarjeta = document.createElement("dialog");
        dialogoTarjeta.id = "ventanaTarjetaSubasta";

        const formCerrarTarjeta = document.createElement("form");
        formCerrarTarjeta.setAttribute("method", "dialog");

        const btnCerrarTarjeta = document.createElement("button");
        btnCerrarTarjeta.type = "submit";
        btnCerrarTarjeta.className = "boton boton--cerrar";
        btnCerrarTarjeta.textContent = "X";
        btnCerrarTarjeta.setAttribute("aria-label", "Cerrar detalle");

        formCerrarTarjeta.appendChild(btnCerrarTarjeta);

        const tarjetaSubasta = document.createElement("article");
        tarjetaSubasta.id = "tarjetaSubastaUsuario";

        dialogoTarjeta.appendChild(formCerrarTarjeta);
        dialogoTarjeta.appendChild(tarjetaSubasta);

        // Cerrar al click en backdrop
        dialogoTarjeta.addEventListener("click", (e) => {
            if (e.target === dialogoTarjeta) dialogoTarjeta.close();
        });

        // --- Galería de publicaciones ---
        const seccionPublicaciones = document.createElement("section");
        seccionPublicaciones.className = "publicaciones-perfil principal__bloque--perfil";

        const tituloPublicaciones = document.createElement("h2");
        tituloPublicaciones.className = "titulo-bloque titulo-bloque--perfil";
        tituloPublicaciones.textContent = "Publicaciones";

        const galeria = document.createElement("section");
        galeria.className = "galeria-perfil galeria-perfil--tres";
        galeria.setAttribute("aria-label", "Publicaciones");

        const h3Galeria = document.createElement("h3");
        h3Galeria.className = "solo-lectores";
        h3Galeria.textContent = "Publicaciones";

        galeria.appendChild(h3Galeria);

        if (misPublicaciones.length === 0) {
            const vacio = document.createElement("p");
            vacio.className = "aviso aviso--vacio";
            vacio.textContent = "Este usuario no tiene publicaciones aún";
            galeria.appendChild(vacio);
        } else {
            misPublicaciones.forEach((pub) => {
                const figura = document.createElement("figure");
                figura.className = "galeria-perfil__item galeria-perfil__item--recto";
                figura.tabIndex = 0;
                figura.role = "button";
                figura.style.cursor = "pointer";

                const img = document.createElement("img");
                img.className = "galeria-perfil__imagen";
                img.src = pub.imagen;
                img.alt = pub.descripcion || `Publicación de ${usuario.nombre}`;
                img.loading = "lazy";

                figura.appendChild(img);
                galeria.appendChild(figura);

                // Click -> abrir detalle de publicación (modal)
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

        seccionPublicaciones.append(tituloPublicaciones, galeria);

        // --- Montar todo ---
        app.appendChild(header);
        renderSesion("zona-sesion-perfil");
        app.appendChild(main);
        main.append(seccionPerfil, seccionActivas, seccionPublicaciones);
        app.appendChild(dialogoLista);
        app.appendChild(dialogoTarjeta);

        // --- Modal detalle de publicación ---
        const dialogoPublicacion = document.createElement("dialog");
        dialogoPublicacion.id = "ventanaPublicacionUsuario";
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
        contenedorPublicacion.id = "detallePublicacionUsuario";
        contenedorPublicacion.className = "publicacion publicacion--inicio";

        dialogoPublicacion.appendChild(formCerrarPublicacion);
        dialogoPublicacion.appendChild(contenedorPublicacion);

        // Cerrar al click en backdrop
        dialogoPublicacion.addEventListener("click", (e) => {
            if (e.target === dialogoPublicacion) dialogoPublicacion.close();
        });

        app.appendChild(dialogoPublicacion);

        // --- Eventos: botón Ver subastas ---
        btnVer.addEventListener("click", async () => {
            try {
                // Limpiar subastas expiradas antes de mostrar
                await limpiarSubastasExpiradas();

                const [usuariosActualizados, subastasActualizadas] = await Promise.all([
                    obtenerTodos("usuarios"),
                    obtenerTodos("subastas"),
                ]);

                const ahora = new Date();
                const subastasUsuario = subastasActualizadas
                    .filter((s) => s.idVendedor === userId)
                    .filter((s) => !s.fechaExpiracion || new Date(s.fechaExpiracion) > ahora)
                    .filter((s) => !s.idComprador)
                    .sort((a, b) => new Date(b.fechaExpiracion || 0) - new Date(a.fechaExpiracion || 0));

                listaSubastas.replaceChildren();

                if (subastasUsuario.length === 0) {
                    const vacio = document.createElement("li");
                    vacio.className = "aviso aviso--vacio";
                    vacio.textContent = "Este usuario no tiene subastas activas.";
                    listaSubastas.appendChild(vacio);
                } else {
                    // Usar pintarSubastas de ui.js para renderizar la lista
                    pintarSubastas(subastasUsuario, usuariosActualizados, listaSubastas);

                    // Cambiar texto de botones a "Ver" en lugar de "Pujar"
                    const botones = listaSubastas.querySelectorAll(".boton--gestion");
                    botones.forEach((boton) => {
                        boton.textContent = "Ver";
                    });
                }

                dialogoLista.showModal();
            } catch (error) {
                console.error("Error cargando subastas:", error);
                listaSubastas.replaceChildren();
                const errorLi = document.createElement("li");
                errorLi.className = "aviso aviso--error";
                errorLi.textContent = "Error al cargar las subastas.";
                listaSubastas.appendChild(errorLi);
                dialogoLista.showModal();
            }
        });

        // --- Eventos: clic en fila de subasta para ver tarjeta con puja ---
        listaSubastas.addEventListener("click", async (evento) => {
            // Solo actuar si el clic es en el botón "Ver" o en la fila (no en otros elementos)
            const boton = evento.target.closest(".boton--gestion");
            const fila = evento.target.closest("[data-id]");

            if (!fila) return;

            const idBuscado = Number(fila.dataset.id);

            try {
                // Limpiar subastas expiradas antes de buscar
                await limpiarSubastasExpiradas();

                const subastas = await obtenerTodos("subastas");
                const subasta = subastas.find((x) => x.id === idBuscado);
                if (!subasta) return;

                // Handler para pujar desde la tarjeta
                const handlePujar = async (nuevaPuja, subastaActual) => {
                    const yo = usuarioActual();
                    if (!yo) throw new Error("Debes iniciar sesión para pujar");

                    // Validar que no sea tu propia subasta
                    if (subastaActual.idVendedor === yo.id) {
                        throw new Error("No puedes pujar en tu propia subasta");
                    }

                    // Validar venta automática
                    if (subastaActual.ventaAutomatica && nuevaPuja >= subastaActual.ventaAutomatica) {
                        await actualizar("subastas", subastaActual.id, {
                            pujaActual: nuevaPuja,
                            precioInicial: subastaActual.precioInicial ?? subastaActual.pujaActual,
                            idComprador: yo.id,
                            fechaCierre: new Date().toISOString()
                        });
                        return;
                    }

                    // Actualizar puja normal
                    await actualizar("subastas", subastaActual.id, {
                        pujaActual: nuevaPuja,
                        precioInicial: subastaActual.precioInicial ?? subastaActual.pujaActual,
                        idUltimoPujador: yo.id
                    });
                };

                // Pintar tarjeta con handler de puja
                pintarTarjeta(subasta, tarjetaSubasta, { onPujar: handlePujar });
                dialogoTarjeta.showModal();
            } catch (error) {
                console.error("Error abriendo tarjeta de subasta:", error);
            }
        });

        // Función para abrir detalle de publicación
        async function abrirDetallePublicacion(pub) {
            const contenedor = dialogoPublicacion.querySelector("#detallePublicacionUsuario");
            const autor = usuarios.find((u) => u.id === pub.idAutor);

            // Cargar comentarios si existen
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

    } catch (error) {
        console.error("Error cargando perfil público:", error);
        app.innerHTML = `
            <main class="principal">
                <p class="aviso aviso--error" style="padding: var(--space-24); text-align: center;">
                    Error al cargar el perfil
                </p>
            </main>
        `;
    }

    renderSesion();
}