import { obtenerTodos } from "../almacen.js";
import { renderSesion } from "../sesion.js";

/**
 * Vista de explorar (pública, solo móvil). Grid de imágenes tipo galería.
 * @param {Object} params Parámetros de ruta.
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function explorar(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    app.replaceChildren();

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
    inputBuscar.placeholder = "Buscar...";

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

    // Galería de imágenes
    const sectionGaleria = document.createElement("section");
    sectionGaleria.className = "galeria-perfil";
    sectionGaleria.setAttribute("aria-label", "Publicaciones");

    const h2Galeria = document.createElement("h2");
    h2Galeria.className = "solo-lectores";
    h2Galeria.textContent = "Publicaciones";

    // Imágenes mock (las mismas que en el HTML original)
    const imagenes = [
        "assets/img/pfpMaurice.jpg",
        "assets/img/LongLiveAsap.png",
        "assets/img/camisetaPlaceholder.jpg",
        "assets/img/PantalonesImagen.jpg",
        "assets/img/pfpJuanma.jpg",
        "assets/img/pfp.jpg",
        "assets/img/LongLiveAsap.png",
        "assets/img/PantalonesImagen.jpg",
        "assets/img/camisetaPlaceholder.jpg",
        "assets/img/pfpMaurice.jpg",
        "assets/img/pfpJuanma.jpg",
        "assets/img/pfp.jpg",
        "assets/img/PantalonesImagen.jpg",
        "assets/img/camisetaPlaceholder.jpg",
        "assets/img/LongLiveAsap.png",
        "assets/img/pfpMaurice.jpg",
        "assets/img/pfpJuanma.jpg",
        "assets/img/pfp.jpg",
    ];

    imagenes.forEach((src, i) => {
        const figura = document.createElement("figure");
        figura.className = "galeria-perfil__item";

        const img = document.createElement("img");
        img.className = "galeria-perfil__imagen";
        img.src = src;
        img.alt = `Prenda recomendada ${i + 1}`;

        figura.appendChild(img);
        sectionGaleria.appendChild(figura);
    });

    main.append(h1, h2, sectionGaleria);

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

    renderSesion();
}
