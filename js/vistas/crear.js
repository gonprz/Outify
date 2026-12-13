import { crear } from "../almacen.js";
import { usuarioActual, haySesion, renderSesion } from "../sesion.js";

const COLECCION = "publicaciones";

/**
 * Vista de crear publicación (protegida). Permite subir foto, escribir descripción,
 * buscar/añadir canción y publicar.
 * @param {Object} params Parámetros de ruta.
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function crearPublicacion(params, contexto) {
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
    titulo.textContent = "Publicación";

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
    imgFoto.src = "assets/img/PantalonesImagen.jpg"; // placeholder
    imgFoto.alt = "Prenda a crear";
    imgFoto.id = "previewFoto";

    const inputFoto = document.createElement("input");
    inputFoto.type = "file";
    inputFoto.id = "inputFoto";
    inputFoto.accept = "image/*";
    inputFoto.hidden = true;

    figuraFoto.append(imgFoto, inputFoto);

    // Click en la foto abre selector de archivo
    figuraFoto.addEventListener("click", () => inputFoto.click());

    // --- Editor descripción ---
    const editor = document.createElement("p");
    editor.className = "editor editor--crear principal__bloque--crear";

    const labelDesc = document.createElement("label");
    labelDesc.className = "editor__etiqueta editor__etiqueta--crear";
    labelDesc.textContent = "Descripción";

    const textareaDesc = document.createElement("textarea");
    textareaDesc.className = "editor__descripcion editor__descripcion--crear";
    textareaDesc.placeholder = "Escribe una descripción de la prenda...";
    textareaDesc.rows = 4;
    textareaDesc.id = "descripcion";

    editor.append(labelDesc, textareaDesc);

    // Montar main
    main.append(cabecera, figuraFoto, editor);
    app.appendChild(main);

    // --- Aside música ---
    const asideMusica = document.createElement("aside");
    asideMusica.className = "musica";
    asideMusica.setAttribute("aria-label", "Música");

    const tituloMusica = document.createElement("h2");
    tituloMusica.className = "solo-escritorio principal__titulo";
    tituloMusica.textContent = "Música";

    const buscadorMusica = document.createElement("p");
    buscadorMusica.className = "editor__buscador editor__buscador--crear";

    const inputBuscarMusica = document.createElement("input");
    inputBuscarMusica.className = "editor__busqueda editor__busqueda--crear";
    inputBuscarMusica.type = "search";
    inputBuscarMusica.placeholder = "Buscar canción...";
    inputBuscarMusica.id = "buscarCancion";

    buscadorMusica.appendChild(inputBuscarMusica);

    const sectionCanciones = document.createElement("section");
    sectionCanciones.className = "canciones canciones--columna";
    sectionCanciones.setAttribute("aria-label", "Canciones");

    const h2Canciones = document.createElement("h2");
    h2Canciones.className = "solo-lectores";
    h2Canciones.textContent = "Canciones";

    const listaCanciones = document.createElement("ul");
    listaCanciones.className = "canciones__lista";
    listaCanciones.id = "listaCanciones";

    sectionCanciones.append(h2Canciones, listaCanciones);
    asideMusica.append(tituloMusica, buscadorMusica, sectionCanciones);
    app.appendChild(asideMusica);

    // --- Estado ---
    let cancionSeleccionada = null;
    let fotoBase64 = null;

    // --- Cargar canciones (mock local, luego se puede conectar a API real) ---
    const cancionesMock = [
        { titulo: "LVL", artista: "A$AP Rocky", portada: "assets/img/LongLiveAsap.png" },
        { titulo: "Pyramids", artista: "Frank Ocean", portada: "assets/img/LongLiveAsap.png" },
        { titulo: "Nights", artista: "Frank Ocean", portada: "assets/img/LongLiveAsap.png" },
        { titulo: "Lost", artista: "Frank Ocean", portada: "assets/img/LongLiveAsap.png" },
        { titulo: "Self Control", artista: "Frank Ocean", portada: "assets/img/LongLiveAsap.png" },
    ];

    function renderCanciones(filtro = "") {
        listaCanciones.innerHTML = "";
        const filtradas = cancionesMock.filter((c) =>
            c.titulo.toLowerCase().includes(filtro.toLowerCase()) ||
            c.artista.toLowerCase().includes(filtro.toLowerCase())
        );

        if (filtradas.length === 0) {
            const vacio = document.createElement("li");
            vacio.className = "aviso aviso--vacio";
            vacio.textContent = "No se encontraron canciones";
            listaCanciones.appendChild(vacio);
            return;
        }

        filtradas.forEach((c) => {
            const li = document.createElement("li");
            li.className = `cancion cancion--fila ${cancionSeleccionada === c ? "seleccionada" : ""}`;
            li.innerHTML = `
                <img class="cancion__portada cancion__portada--fila" src="${c.portada}" alt="${c.titulo}">
                <span class="cancion__titulo cancion__titulo--oculto">${c.titulo} - ${c.artista}</span>
                <span class="cancion__datos solo-escritorio"><span>${c.titulo}</span><span>${c.artista}</span></span>
            `;
            li.addEventListener("click", () => seleccionarCancion(c, li));
            listaCanciones.appendChild(li);
        });
    }

    function seleccionarCancion(cancion, elemento) {
        cancionSeleccionada = cancion;
        document.querySelectorAll(".cancion").forEach((el) => el.classList.remove("seleccionada"));
        elemento.classList.add("seleccionada");
    }

    inputBuscarMusica.addEventListener("input", (e) => {
        renderCanciones(e.target.value);
    });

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

    // --- Enviar publicación ---
    async function enviarPublicacion() {
        const descripcion = textareaDesc.value.trim();

        if (!descripcion) {
            alert("Escribe una descripción");
            textareaDesc.focus();
            return;
        }

        if (!fotoBase64) {
            alert("Selecciona una foto");
            return;
        }

        btnConfirmar.disabled = true;
        btnConfirmar.textContent = "Publicando...";

        try {
            const nuevaPublicacion = {
                imagen: fotoBase64, // guardamos base64 (en producción subirías a storage)
                descripcion,
                cancion: cancionSeleccionada ? `${cancionSeleccionada.titulo} - ${cancionSeleccionada.artista}` : null,
                idAutor: yo.id,
                fecha: new Date().toISOString(),
                likes: 0,
                comentarios: []
            };

            await crear(COLECCION, nuevaPublicacion);

            alert("¡Publicación creada!");
            contexto.ir("#/perfil"); // volver al perfil para verla
        } catch (error) {
            console.error("Error creando publicación:", error);
            alert("Error al crear la publicación");
        } finally {
            btnConfirmar.disabled = false;
            btnConfirmar.textContent = "Confirmar";
        }
    }

    // Botón confirmar en cabecera
    btnConfirmar.addEventListener("click", enviarPublicacion);

    // Inicializar
    renderCanciones();
    renderSesion();
}
