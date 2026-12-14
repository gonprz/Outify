import { obtenerTodos, limpiarSubastasExpiradas } from "../almacen.js";
import { haySesion, usuarioActual, renderSesion } from "../sesion.js";
import { crearFila, pintarTarjeta } from "../ui.js";
import { alternarTema } from "../tema.js";

function crearCabeceraPerfil(contexto) {
    const cabecera = document.createElement("header");
    cabecera.className = "cabecera cabecera--perfil oculto-escritorio";

    // El icono de login SOLO si NO hay sesión
    const loginIcon = haySesion() ? "" : `
        <a class="cabecera__acceso" href="#/login" aria-label="Iniciar sesión">
            <svg class="cabecera__acceso-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5">
                    <path stroke-linejoin="round" d="M2.00098 11.999L16.001 11.999M12.501 14.999L16.001 11.999L12.501 8.99902" />
                    <path d="M9.00195 7C9.01406 4.82497 9.11051 3.64706 9.87889 2.87868C10.7576 2 12.1718 2 15.0002 2L16.0002 2C18.8286 2 20.2429 2 21.1215 2.87868C22.0002 3.75736 22.0002 5.17157 22.0002 8L22.0002 16C22.0002 18.8284 22.0002 20.2426 21.1215 21.1213C20.3531 21.8897 19.1752 21.9862 17 21.9983M9.00195 17C9.01406 19.175 9.11051 20.3529 9.87889 21.1213C10.5202 21.7626 11.4467 21.9359 13 21.9827" />
                </g>
            </svg>
        </a>
    `;

    cabecera.innerHTML = `
        <nav class="cabecera__accesos">
            <a class="cabecera__acceso cabecera__acceso--primero" href="#/" aria-label="Volver al inicio">
                <svg class="cabecera__acceso-svg" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
                    <path d="M0 0h24v24H0z" fill="none" />
                    <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 18L4 12L10 6M4 12H14.5M20 12H17.5" />
                </svg>
            </a>

            <a class="cabecera__acceso" href="#/registro" aria-label="Registro de usuarios">
                <svg class="cabecera__acceso-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
                    <path d="M0 0h24v24H0z" fill="none" />
                    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">
                        <circle cx="10" cy="8" r="3.5" />
                        <path d="M3.5 20C3.9 16.6 6.4 14.5 10 14.5C11.2 14.5 12.3 14.7 13.2 15.1" />
                        <path d="M18 14.5V20.5M15 17.5H21" />
                    </g>
                </svg>
            </a>

            <a class="cabecera__acceso" href="#/contacto" aria-label="Contacto">
                <svg class="cabecera__acceso-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
                    <path d="M0 0h24v24H0z" fill="none" />
                    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">
                        <path d="M2 12C2 8.229 2 6.343 3.172 5.172C4.343 4 6.229 4 10 4H14C17.771 4 19.657 4 20.828 5.172C22 6.343 22 8.229 22 12C22 15.771 22 17.657 20.828 18.828C19.657 20 17.771 20 14 20H10C6.229 20 4.343 20 3.172 18.828C2 17.657 2 15.771 2 12Z" />
                        <path d="M6 8.5L9.2 11.2C10.7 12.5 11.3 12.5 12.8 11.2L18 8" />
                    </g>
                </svg>
            </a>

            ${loginIcon}
        </nav>
        <button class="boton boton--modo boton--modo-plano" type="button" id="btnModoOscuro" aria-label="Cambiar modo oscuro">
            <svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79" />
            </svg>
        </button>
        <p class="sesion sesion--marca" id="zona-sesion-perfil"></p>
    `;

    cabecera.querySelector("#btnModoOscuro").addEventListener("click", alternarTema);
    cabecera.querySelector("#zona-sesion-perfil").addEventListener("click", () => {
        if (!haySesion()) {
            contexto.ir("#/login");
        }
    });

    return cabecera;
}

/**
 * Vista de perfil (protegida). Renderiza los datos del usuario logueado,
 * su galería de publicaciones y el diálogo de gestión de subastas.
 * @param {Object} params Parámetros de ruta (vacío en esta vista).
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function perfil(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    if (!haySesion()) {
        contexto.ir("#/login");
        return;
    }

    const usuario = usuarioActual();

    app.replaceChildren();

    // --- Cabecera de perfil ---
    const seccionPerfil = document.createElement("section");
    seccionPerfil.className = "perfil perfil--escritorio principal__bloque--perfil";

    const foto = document.createElement("img");
    foto.src = usuario.foto || "assets/img/pfp.jpg";
    foto.alt = "fotoDePerfil";
    foto.width = 80;
    foto.height = 80;
    foto.className = "perfil__foto perfil__foto--escritorio";

    const nombre = document.createElement("h1");
    nombre.className = "perfil__nombre perfil__nombre--escritorio";
    nombre.textContent = usuario.nombre;

    const estadisticas = document.createElement("ul");
    estadisticas.className = "perfil__estadisticas perfil__estadisticas--escritorio";

    const datos = [
        { numero: "00", etiqueta: "Seguidores" },
        { numero: "00", etiqueta: "Seguidos" },
        { numero: "00", etiqueta: "Publicaciones" },
    ];

    let contadorPublicaciones = null;

    datos.forEach((d) => {
        const li = document.createElement("li");
        li.className = "perfil__dato";

        const pNumero = document.createElement("p");
        pNumero.className = "perfil__numero";
        pNumero.textContent = d.numero;

        // Guardar referencia al contador de publicaciones para actualizarlo después
        if (d.etiqueta === "Publicaciones") {
            contadorPublicaciones = pNumero;
        }

        const pEtiqueta = document.createElement("p");
        pEtiqueta.className = "perfil__etiqueta";
        pEtiqueta.textContent = d.etiqueta;

        li.appendChild(pNumero);
        li.appendChild(pEtiqueta);
        estadisticas.appendChild(li);
    });

    seccionPerfil.appendChild(foto);
    seccionPerfil.appendChild(nombre);
    seccionPerfil.appendChild(estadisticas);

    // --- Sección de subastas activas + botón Gestión ---
    const seccionActivas = document.createElement("section");
    seccionActivas.className = "activas activas--escritorio principal__bloque--perfil";

    const tituloActivas = document.createElement("h2");
    tituloActivas.className = "titulo-bloque titulo-bloque--activas";
    tituloActivas.textContent = "Subastas Activas";

    const btnGestion = document.createElement("button");
    btnGestion.type = "button";
    btnGestion.className = "boton boton--gestion";
    btnGestion.id = "btnGestion";
    btnGestion.textContent = "Gestión";

    seccionActivas.appendChild(tituloActivas);
    seccionActivas.appendChild(btnGestion);

    // --- Diálogo Mis Subastas ---
    const dialogoLista = document.createElement("dialog");
    dialogoLista.id = "ventanaLista";

    const cabeceraDialogo = document.createElement("header");
    cabeceraDialogo.className = "dialogo__cabecera";

    const h2Dialogo = document.createElement("h2");
    h2Dialogo.textContent = "Mis Subastas";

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
    listaSubastas.id = "listaSubastas";

    dialogoLista.appendChild(cabeceraDialogo);
    dialogoLista.appendChild(listaSubastas);

    // --- Diálogo tarjeta de subasta ---
    const dialogoTarjeta = document.createElement("dialog");
    dialogoTarjeta.id = "ventanaTarjeta";

    const formCerrarTarjeta = document.createElement("form");
    formCerrarTarjeta.setAttribute("method", "dialog");

    const btnCerrarTarjeta = document.createElement("button");
    btnCerrarTarjeta.type = "submit";
    btnCerrarTarjeta.className = "boton boton--cerrar";
    btnCerrarTarjeta.textContent = "X";

    formCerrarTarjeta.appendChild(btnCerrarTarjeta);

    const tarjetaSubasta = document.createElement("article");
    tarjetaSubasta.id = "tarjetaSubasta";

    const h3Tarjeta = document.createElement("h3");
    h3Tarjeta.textContent = "Subasta";

    tarjetaSubasta.appendChild(h3Tarjeta);
    dialogoTarjeta.appendChild(formCerrarTarjeta);
    dialogoTarjeta.appendChild(tarjetaSubasta);

    // --- Diálogo detalle de publicación ---
    const dialogoPublicacion = document.createElement("dialog");
    dialogoPublicacion.id = "ventanaPublicacion";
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
    contenedorPublicacion.id = "detallePublicacion";
    contenedorPublicacion.className = "publicacion publicacion--inicio";

    dialogoPublicacion.appendChild(formCerrarPublicacion);
    dialogoPublicacion.appendChild(contenedorPublicacion);

    // Cerrar al click en backdrop
    dialogoPublicacion.addEventListener("click", (e) => {
        if (e.target === dialogoPublicacion) dialogoPublicacion.close();
    });

    // --- Separador ---
    const separador = document.createElement("hr");
    separador.className = "separador oculto-escritorio";

    // --- Galería de publicaciones ---
    const seccionPublicaciones = document.createElement("section");
    seccionPublicaciones.className = "publicaciones-perfil principal__bloque--perfil";

    const tituloPublicaciones = document.createElement("h2");
    tituloPublicaciones.className = "titulo-bloque titulo-bloque--perfil";
    tituloPublicaciones.textContent = "Publicaciones";

    const galeria = document.createElement("section");
    galeria.className = "galeria-perfil galeria-perfil--tres";
    galeria.setAttribute("aria-label", "Publicaciones");

    // Usuarios para resolver autores (carga una vez)
    let usuarios = [];

    // Cargar publicaciones del usuario actual
    async function cargarPublicacionesUsuario() {
        try {
            const [todasPublicaciones, usuariosData] = await Promise.all([
                obtenerTodos("publicaciones"),
                obtenerTodos("usuarios")
            ]);
            usuarios = usuariosData;

            const misPublicaciones = todasPublicaciones
                .filter((pub) => pub.idAutor === usuario.id)
                .sort((a, b) => new Date(b.fecha) - new Date(a.fecha)); // más recientes primero

            galeria.innerHTML = "";

            if (misPublicaciones.length === 0) {
                const vacio = document.createElement("p");
                vacio.className = "aviso aviso--vacio";
                vacio.textContent = "No has publicado nada aún";
                galeria.appendChild(vacio);

                // Actualizar contador a 00
                if (contadorPublicaciones) {
                    contadorPublicaciones.textContent = "00";
                }
                return;
            }

            misPublicaciones.forEach((pub) => {
                const figura = document.createElement("figure");
                figura.className = "galeria-perfil__item galeria-perfil__item--recto";
                figura.tabIndex = 0;
                figura.role = "button";
                figura.dataset.pubId = pub.id;
                figura.style.cursor = "pointer";

                const img = document.createElement("img");
                img.className = "galeria-perfil__imagen";
                img.src = pub.imagen;
                img.alt = pub.descripcion || `Publicación de ${usuario.nombre}`;
                img.loading = "lazy";

                figura.appendChild(img);
                galeria.appendChild(figura);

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

            // Actualizar contador de publicaciones
            if (contadorPublicaciones) {
                contadorPublicaciones.textContent = String(misPublicaciones.length).padStart(2, "0");
            }
        } catch (error) {
            console.error("Error cargando publicaciones:", error);
            galeria.innerHTML = `<p class="aviso aviso--error">Error al cargar publicaciones</p>`;
        }
    }

    // Función para abrir detalle de publicación
    async function abrirDetallePublicacion(pub) {
        const contenedor = dialogoPublicacion.querySelector("#detallePublicacion");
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
        const fechaStr = fecha.toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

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

    // Cargar al montar
    await cargarPublicacionesUsuario();

    seccionPublicaciones.appendChild(tituloPublicaciones);
    seccionPublicaciones.appendChild(galeria);

    // --- Montar todo en app ---
    app.appendChild(crearCabeceraPerfil(contexto));
    renderSesion("zona-sesion-perfil");
    app.appendChild(seccionPerfil);
    app.appendChild(seccionActivas);
    app.appendChild(dialogoLista);
    app.appendChild(dialogoTarjeta);
    app.appendChild(dialogoPublicacion);
    app.appendChild(separador);
    app.appendChild(seccionPublicaciones);

    // --- Eventos: botón Gestión ---
    btnGestion.addEventListener("click", async () => {
        try {
            // Limpiar subastas expiradas antes de mostrar las del usuario
            await limpiarSubastasExpiradas();

            const [usuarios, subastas] = await Promise.all([
                obtenerTodos("usuarios"),
                obtenerTodos("subastas"),
            ]);

            const misSubastas = subastas.filter((s) => s.idVendedor === usuario.id);

            listaSubastas.replaceChildren();

            if (misSubastas.length === 0) {
                const vacio = document.createElement("li");
                vacio.textContent = "No tienes subastas activas.";
                listaSubastas.appendChild(vacio);
            } else {
                misSubastas.forEach((subasta) => {
                    const fila = crearFila(subasta, usuario.nombre);
                    fila.querySelector(".boton--gestion").textContent = "Gestión";
                    listaSubastas.appendChild(fila);
                });
            }

            dialogoLista.showModal();
        } catch (error) {
            console.error(error);
            listaSubastas.replaceChildren();
            const errorLi = document.createElement("li");
            errorLi.textContent = "Error al cargar mis subastas.";
            listaSubastas.appendChild(errorLi);
            dialogoLista.showModal();
        }
    });

    // --- Eventos: clic en fila de subasta para ver tarjeta ---
    listaSubastas.addEventListener("click", async (evento) => {
        const fila = evento.target.closest("[data-id]");
        if (!fila) return;

        const idBuscado = Number(fila.dataset.id);

        try {
            // Limpiar subastas expiradas antes de buscar
            await limpiarSubastasExpiradas();

            const subastas = await obtenerTodos("subastas");
            const subasta = subastas.find((x) => x.id === idBuscado);
            if (!subasta) return;
            pintarTarjeta(subasta, tarjetaSubasta);
            dialogoTarjeta.showModal();
        } catch (error) {
            console.error(error);
        }
    });

    renderSesion();
}
