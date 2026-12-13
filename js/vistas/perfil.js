import { obtenerTodos } from "../almacen.js";
import { haySesion, usuarioActual, renderSesion } from "../sesion.js";
import { crearFila, pintarTarjeta } from "../ui.js";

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

    const h3Galeria = document.createElement("h3");
    h3Galeria.className = "solo-lectores";
    h3Galeria.textContent = "Publicaciones";

    const imagenes = [
        "camisetaPlaceholder.jpg",
        "PantalonesImagen.jpg",
        "LongLiveAsap.png",
        "pfpJuanma.jpg",
        "pfp.jpg",
        "pfpMaurice.jpg",
        "pfp.jpg",
        "LongLiveAsap.png",
        "camisetaPlaceholder.jpg",
        "pfpMaurice.jpg",
        "PantalonesImagen.jpg",
        "pfpJuanma.jpg",
        "PantalonesImagen.jpg",
        "pfpMaurice.jpg",
        "pfpJuanma.jpg",
        "LongLiveAsap.png",
        "camisetaPlaceholder.jpg",
        "pfp.jpg",
    ];

    imagenes.forEach((src, i) => {
        const figura = document.createElement("figure");
        figura.className = "galeria-perfil__item galeria-perfil__item--recto";

        const img = document.createElement("img");
        img.className = "galeria-perfil__imagen";
        img.src = `assets/img/${src}`;
        img.alt = `Publicación ${i + 1}`;

        figura.appendChild(img);
        galeria.appendChild(figura);
    });

    seccionPublicaciones.appendChild(tituloPublicaciones);
    seccionPublicaciones.appendChild(galeria);

    // --- Montar todo en app ---
    app.appendChild(seccionPerfil);
    app.appendChild(seccionActivas);
    app.appendChild(dialogoLista);
    app.appendChild(dialogoTarjeta);
    app.appendChild(separador);
    app.appendChild(seccionPublicaciones);

    // --- Eventos: botón Gestión ---
    btnGestion.addEventListener("click", async () => {
        try {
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
