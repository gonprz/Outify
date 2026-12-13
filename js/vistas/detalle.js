import { obtenerPorId, obtenerTodos } from "../almacen.js";
import { pintarTarjeta } from "../ui.js";
import { renderSesion } from "../sesion.js";

/**
 * Vista de detalle de subasta (pública). Muestra información completa de una subasta por ID.
 * @param {Object} params Parámetros de ruta { id }.
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function detalle(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    const subastaId = params.id ? Number(params.id) : null;

    if (!subastaId || isNaN(subastaId)) {
        // ID inválido, redirigir a subastas
        contexto.ir("#/subastas");
        return;
    }

    app.replaceChildren();

    // --- Estado de carga ---
    const estadoCargando = document.createElement("p");
    estadoCargando.className = "aviso aviso--cargando";
    estadoCargando.textContent = "Cargando subasta…";
    app.appendChild(estadoCargando);

    try {
        // Cargar subasta y usuarios
        const [subasta, usuarios] = await Promise.all([
            obtenerPorId("subastas", subastaId),
            obtenerTodos("usuarios")
        ]);

        if (!subasta) {
            throw new Error("Subasta no encontrada");
        }

        const vendedor = usuarios.find((u) => u.id === subasta.idVendedor);

        app.replaceChildren();

        // --- Header móvil con botón volver ---
        const header = document.createElement("header");
        header.className = "cabecera cabecera--subasta";

        const btnVolver = document.createElement("a");
        btnVolver.className = "cabecera__enlace";
        btnVolver.href = "#/subastas";
        btnVolver.setAttribute("aria-label", "Volver");
        btnVolver.innerHTML = `
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 18L4 12L10 6M4 12H14.5M20 12H17.5" />
            </svg>
        `;

        const tituloHeader = document.createElement("h1");
        tituloHeader.className = "cabecera__titulo cabecera__titulo--subasta";
        tituloHeader.textContent = subasta.nombre;

        header.append(btnVolver, tituloHeader);
        app.appendChild(header);

        // --- Main ---
        const main = document.createElement("main");
        main.className = "principal principal--detalle";

        // Imagen principal
        const figura = document.createElement("figure");
        figura.className = "foto-prenda foto-prenda--detalle";

        const img = document.createElement("img");
        img.className = "foto-prenda__imagen";
        img.src = subasta.imagen || "assets/img/camisetaPlaceholder.jpg";
        img.alt = subasta.nombre;
        img.width = "100%";
        img.height = "auto";

        figura.appendChild(img);
        main.appendChild(figura);

        // Info de la subasta
        const info = document.createElement("section");
        info.className = "detalle-info";

        const nombre = document.createElement("h2");
        nombre.className = "detalle__nombre";
        nombre.textContent = subasta.nombre;

        const descripcion = document.createElement("p");
        descripcion.className = "detalle__descripcion";
        descripcion.textContent = subasta.descripcion || "Sin descripción";

        const meta = document.createElement("div");
        meta.className = "detalle__meta";

        const marca = document.createElement("p");
        marca.className = "detalle__marca";
        marca.textContent = `Marca: ${subasta.marca || "—"}`;

        const puja = document.createElement("p");
        puja.className = "detalle__puja";
        puja.innerHTML = `<strong>Puja actual:</strong> ${subasta.pujaActual || 0}€`;

        const vendedorInfo = document.createElement("p");
        vendedorInfo.className = "detalle__vendedor";
        vendedorInfo.innerHTML = `<strong>Vendedor:</strong> ${vendedor ? vendedor.nombre : "Desconocido"}`;

        meta.append(marca, puja, vendedorInfo);

        // Botón pujar (si hay sesión)
        const btnPujar = document.createElement("button");
        btnPujar.type = "button";
        btnPujar.className = "boton boton--confirmar detalle__btn-pujar";
        btnPujar.textContent = "Pujar";
        btnPujar.hidden = true;

        info.append(nombre, descripcion, meta, btnPujar);
        main.appendChild(info);

        app.appendChild(main);

        // Mostrar botón pujar si hay sesión
        if (contexto.haySesion()) {
            btnPujar.hidden = false;
            btnPujar.addEventListener("click", () => {
                alert("Funcionalidad de puja pendiente de implementar");
            });
        }

        renderSesion();
    } catch (error) {
        console.error("Error cargando detalle:", error);
        app.replaceChildren();

        const errorMsg = document.createElement("p");
        errorMsg.className = "aviso aviso--error";
        errorMsg.textContent = "No se pudo cargar la subasta";

        const btnVolver = document.createElement("button");
        btnVolver.type = "button";
        btnVolver.className = "boton boton--primario";
        btnPujar.textContent = "Volver a subastas";
        btnVolver.addEventListener("click", () => contexto.ir("#/subastas"));

        app.append(errorMsg, btnVolver);
    }
}
