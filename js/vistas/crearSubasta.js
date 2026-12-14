import { crear } from "../almacen.js";
import { usuarioActual, haySesion, renderSesion } from "../sesion.js";
import { reducirImagen } from "../imagen.js";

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
    imgFoto.alt = "Prenda en subasta";
    imgFoto.id = "previewFotoSubasta";
    imgFoto.style.display = "none";

    const placeholder = document.createElement("span");
    placeholder.className = "foto-prenda__placeholder";
    placeholder.style.cssText = `
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: var(--color-background-buttonText);
        border: var(--border-width-2) dashed var(--color-varios);
        border-radius: var(--radius-16);
        color: var(--color-varios);
        gap: var(--space-8);
        padding: var(--space-24);
        text-align: center;
    `;
    placeholder.innerHTML = `
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:48px;height:48px;">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <span style="font-size:var(--font-body-secondary);">Añadir foto</span>
    `;

    const inputFoto = document.createElement("input");
    inputFoto.type = "file";
    inputFoto.id = "inputFotoSubasta";
    inputFoto.accept = "image/*";
    inputFoto.hidden = true;

    figuraFoto.append(placeholder, imgFoto, inputFoto);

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

    // Marca de la prenda
    const campoMarca = document.createElement("p");
    campoMarca.className = "campo campo--subrayado campo--compacto";

    const labelMarca = document.createElement("label");
    labelMarca.className = "campo__etiqueta campo__rotulo campo__etiqueta--oculta";
    labelMarca.textContent = "Marca";

    const inputMarca = document.createElement("input");
    inputMarca.className = "campo__control campo__linea campo__linea--subasta";
    inputMarca.type = "text";
    inputMarca.name = "marca";
    inputMarca.placeholder = "Marca (ej: Nike, Adidas, Zara...)";
    inputMarca.required = true;
    inputMarca.id = "marcaPrenda";

    campoMarca.append(labelMarca, inputMarca);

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

    // --- Fecha de expiración ---
    const campoExpiracion = document.createElement("p");
    campoExpiracion.className = "campo campo--subrayado campo--compacto";

    const labelExpiracion = document.createElement("label");
    labelExpiracion.className = "campo__etiqueta campo__rotulo";
    labelExpiracion.textContent = "Fecha de expiración";

    const inputExpiracion = document.createElement("input");
    inputExpiracion.className = "campo__control campo__linea";
    inputExpiracion.type = "datetime-local";
    inputExpiracion.name = "fechaExpiracion";
    inputExpiracion.required = true;
    inputExpiracion.id = "fechaExpiracion";

    // Valor por defecto: 7 días desde ahora
    const defaultExpiracion = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    inputExpiracion.value = defaultExpiracion.toISOString().slice(0, 16);

    campoExpiracion.append(labelExpiracion, inputExpiracion);

    fieldset.append(campoNombre, campoEstado, campoMarca, precios, campoExpiracion);

    const btnConfirmarMovil = document.createElement("button");
    btnConfirmarMovil.type = "button";
    btnConfirmarMovil.className = "boton boton--confirmar oculto-escritorio btn-confirmar-movil";
    btnConfirmarMovil.textContent = "Confirmar";

    // Montar main
    main.append(cabecera, btnConfirmarMovil, figuraFoto, fieldset);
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

        reducirImagen(file).then((foto) => {
            fotoBase64 = foto;
            imgFoto.src = fotoBase64;
            imgFoto.style.display = "block";
            placeholder.style.display = "none";
        }).catch(() => alert("No se pudo leer la imagen"));
    });

    // --- Enviar subasta ---
    async function enviarSubasta() {
        const nombre = inputNombre.value.trim();
        const estado = inputEstado.value.trim();
        const marca = inputMarca.value.trim(); // nuevo campo
        const precioInicial = inputPrecioInicial.value;
        const ventaAutomatica = inputVentaAuto.value;
        const fechaExpiracion = inputExpiracion.value; // nuevo campo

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

        if (!marca) {
            alert("Escribe la marca de la prenda");
            inputMarca.focus();
            return;
        }

        if (!precioInicial || Number(precioInicial) < 1) {
            alert("Introduce un precio inicial válido");
            inputPrecioInicial.focus();
            return;
        }

        if (!fechaExpiracion) {
            alert("Selecciona una fecha de expiración");
            inputExpiracion.focus();
            return;
        }

        if (!fotoBase64) {
            alert("Selecciona una foto para la subasta");
            return;
        }

        // Validar que la fecha de expiración sea futura
        const expiracion = new Date(fechaExpiracion);
        if (expiracion <= new Date()) {
            alert("La fecha de expiración debe ser futura");
            inputExpiracion.focus();
            return;
        }

        btnConfirmar.disabled = true;
        btnConfirmar.textContent = "Publicando...";
        btnConfirmarMovil.disabled = true;
        btnConfirmarMovil.textContent = "Publicando...";

        try {
            const nuevaSubasta = {
                nombre,
                descripcion: estado, // usamos estado como descripción
                marca, // marca introducida por el usuario
                pujaActual: Number(precioInicial),
                precioInicial: Number(precioInicial),
                ventaAutomatica: ventaAutomatica ? Number(ventaAutomatica) : null,
                imagen: fotoBase64, // base64 (en producción subirías a storage)
                idVendedor: yo.id,
                fecha: new Date().toISOString(),
                fechaExpiracion: expiracion.toISOString() // nuevo campo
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
            btnConfirmarMovil.disabled = false;
            btnConfirmarMovil.textContent = "Confirmar";
        }
    }

    // Botón confirmar en cabecera
    btnConfirmar.addEventListener("click", enviarSubasta);
    btnConfirmarMovil.addEventListener("click", enviarSubasta);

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
