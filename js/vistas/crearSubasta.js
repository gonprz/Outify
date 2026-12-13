import { crear } from "../almacen.js";
import { usuarioActual, haySesion, renderSesion } from "../sesion.js";

const COLECCION = "subastas";

/**
 * Vista de crear subasta (protegida). Permite subir foto, nombre, estado,
 * precio inicial y venta automática, y publicar la subasta.
 * @param {Object} params Parámetros de ruta.
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function crearSubasta(params, contexto) {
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
    const main = document.createElement("main");
    main.className = "principal principal--crear";

    // --- Cabecera (escritorio) ---
    const cabecera = document.createElement("header");
    cabecera.className = "editor__cabecera solo-escritorio principal__bloque--crear";

    const titulo = document.createElement("h2");
    titulo.className = "principal__titulo";
    titulo.textContent = "Crear Subasta";

    const btnConfirmar = document.createElement("button");
    btnConfirmar.type = "button";
    btnConfirmar.className = "boton boton--confirmar";
    btnConfirmar.textContent = "Confirmar";

    cabecera.append(titulo, btnConfirmar);

    // --- Foto prenda ---
    const figuraFoto = document.createElement("figure");
    figuraFoto.className = "foto-prenda foto-prenda--crear principal__bloque--crear";

    const imgFoto = document.createElement("img");
    imgFoto.className = "foto-prenda__imagen";
    imgFoto.src = "assets/img/camisetaPlaceholder.jpg"; // placeholder
    imgFoto.alt = "Prenda en subasta";
    imgFoto.id = "previewFotoSubasta";

    const inputFoto = document.createElement("input");
    inputFoto.type = "file";
    inputFoto.id = "inputFotoSubasta";
    inputFoto.accept = "image/*";
    inputFoto.hidden = true;

    figuraFoto.append(imgFoto, inputFoto);

    // Click en la foto abre selector de archivo
    figuraFoto.addEventListener("click", () => inputFoto.click());

    // --- Formulario datos subasta ---
    const fieldset = document.createElement("fieldset");
    fieldset.className = "editor editor--crear editor--subasta principal__bloque--crear";
    fieldset.setAttribute("aria-label", "Datos de la subasta");

    // Nombre de prenda
    const campoNombre = document.createElement("p");
    campoNombre.className = "campo campo--subrayado campo--compacto";

    const labelNombre = document.createElement("label");
    labelNombre.className = "campo__etiqueta campo__rotulo campo__etiqueta--oculta";
    labelNombre.textContent = "Nombre de prenda";

    const inputNombre = document.createElement("input");
    inputNombre.className = "campo__control campo__linea campo__linea--subasta";
    inputNombre.type = "text";
    inputNombre.name = "nombrePrenda";
    inputNombre.placeholder = "Nombre de la prenda";
    inputNombre.required = true;
    inputNombre.id = "nombrePrenda";

    campoNombre.append(labelNombre, inputNombre);

    // Estado de la prenda
    const campoEstado = document.createElement("p");
    campoEstado.className = "campo campo--subrayado campo--compacto";

    const labelEstado = document.createElement("label");
    labelEstado.className = "campo__etiqueta campo__rotulo campo__etiqueta--oculta";
    labelEstado.textContent = "Estado de la prenda";

    const inputEstado = document.createElement("input");
    inputEstado.className = "campo__control campo__linea campo__linea--subasta";
    inputEstado.type = "text";
    inputEstado.name = "estadoPrenda";
    inputEstado.placeholder = "Estado de la prenda";
    inputEstado.required = true;
    inputEstado.id = "estadoPrenda";

    campoEstado.append(labelEstado, inputEstado);

    // Precios (precio inicial y venta automática)
    const precios = document.createElement("fieldset");
    precios.className = "precios precios--subasta";
    precios.setAttribute("aria-label", "Precios");

    // Precio inicial
    const campoPrecioInicial = document.createElement("p");
    campoPrecioInicial.className = "campo campo--subrayado campo--medio campo--compacto campo--medio-subasta";

    const labelPrecioInicial = document.createElement("label");
    labelPrecioInicial.className = "campo__etiqueta campo__rotulo campo__etiqueta--precio";
    labelPrecioInicial.textContent = "Precio Inicial";

    const inputPrecioInicial = document.createElement("input");
    inputPrecioInicial.className = "campo__control campo__linea campo__linea--precio";
    inputPrecioInicial.type = "number";
    inputPrecioInicial.name = "precioInicial";
    inputPrecioInicial.placeholder = "Añade precio inicial...";
    inputPrecioInicial.required = true;
    inputPrecioInicial.min = "1";
    inputPrecioInicial.step = "1";
    inputPrecioInicial.id = "precioInicial";

    campoPrecioInicial.append(labelPrecioInicial, inputPrecioInicial);

    // Venta automática
    const campoVentaAuto = document.createElement("p");
    campoVentaAuto.className = "campo campo--subrayado campo--medio campo--compacto campo--medio-subasta";

    const labelVentaAuto = document.createElement("label");
    labelVentaAuto.className = "campo__etiqueta campo__rotulo campo__etiqueta--precio";
    labelVentaAuto.textContent = "Venta Automática";

    const inputVentaAuto = document.createElement("input");
    inputVentaAuto.className = "campo__control campo__linea campo__linea--precio";
    inputVentaAuto.type = "number";
    inputVentaAuto.name = "ventaAutomatica";
    inputVentaAuto.placeholder = "Añade precio final...";
    inputVentaAuto.min = "1";
    inputVentaAuto.step = "1";
    inputVentaAuto.id = "ventaAutomatica";

    campoVentaAuto.append(labelVentaAuto, inputVentaAuto);

    precios.append(campoPrecioInicial, campoVentaAuto);

    fieldset.append(campoNombre, campoEstado, precios);

    // Montar main
    main.append(cabecera, figuraFoto, fieldset);
    app.appendChild(main);

    // --- Aside subastas destacadas ---
    const asideDestacadas = document.createElement("aside");
    asideDestacadas.className = "destacadas";
    asideDestacadas.setAttribute("aria-labelledby", "tituloDestacadas");

    const tituloDestacadas = document.createElement("h2");
    tituloDestacadas.className = "destacadas__titulo principal__titulo";
    tituloDestacadas.id = "tituloDestacadas";
    tituloDestacadas.textContent = "Subastas Destacadas";

    const listaDestacadas = document.createElement("ul");
    listaDestacadas.className = "lista lista--destacadas";
    listaDestacadas.id = "listaDestacadas";

    asideDestacadas.append(tituloDestacadas, listaDestacadas);
    app.appendChild(asideDestacadas);

    // --- Estado ---
    let fotoBase64 = null;

    // --- Manejo de foto ---
    inputFoto.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("El archivo debe ser una imagen");
            return;
        }

        const reader = new FileReader();
        reader.onload = (evt) => {
            fotoBase64 = evt.target.result;
            imgFoto.src = fotoBase64;
        };
        reader.readAsDataURL(file);
    });

    // --- Enviar subasta ---
    async function enviarSubasta() {
        const nombre = inputNombre.value.trim();
        const estado = inputEstado.value.trim();
        const precioInicial = inputPrecioInicial.value;
        const ventaAutomatica = inputVentaAuto.value;

        if (!nombre) {
            alert("Escribe el nombre de la prenda");
            inputNombre.focus();
            return;
        }

        if (!estado) {
            alert("Escribe el estado de la prenda");
            inputEstado.focus();
            return;
        }

        if (!precioInicial || Number(precioInicial) < 1) {
            alert("Introduce un precio inicial válido");
            inputPrecioInicial.focus();
            return;
        }

        if (!fotoBase64) {
            alert("Selecciona una foto para la subasta");
            return;
        }

        btnConfirmar.disabled = true;
        btnConfirmar.textContent = "Publicando...";

        try {
            const nuevaSubasta = {
                nombre,
                descripcion: estado, // usamos estado como descripción
                marca: "Usuario", // marca genérica para subastas de usuario
                pujaActual: Number(precioInicial),
                precioInicial: Number(precioInicial),
                ventaAutomatica: ventaAutomatica ? Number(ventaAutomatica) : null,
                imagen: fotoBase64, // base64 (en producción subirías a storage)
                idVendedor: yo.id,
                fecha: new Date().toISOString()
            };

            await crear(COLECCION, nuevaSubasta);

            alert("¡Subasta creada!");
            contexto.ir("#/subastas"); // volver a subastas para verla
        } catch (error) {
            console.error("Error creando subasta:", error);
            alert("Error al crear la subasta");
        } finally {
            btnConfirmar.disabled = false;
            btnConfirmar.textContent = "Confirmar";
        }
    }

    // Botón confirmar en cabecera
    btnConfirmar.addEventListener("click", enviarSubasta);

    // Inicializar (cargar subastas destacadas en el aside)
    try {
        const { pintarSubastas } = await import("../ui.js");
        const subastas = await (await import("../almacen.js")).obtenerTodos("subastas");
        const usuarios = await (await import("../almacen.js")).obtenerTodos("usuarios");
        pintarSubastas(subastas, usuarios, listaDestacadas);
        listaDestacadas.querySelectorAll(".subasta").forEach(li => li.classList.add("subasta--destacada"));
    } catch (error) {
        console.error("Error cargando subastas destacadas:", error);
    }

    renderSesion();
}
