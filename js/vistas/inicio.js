/**
 * Vista de inicio. Renderiza las historias y la publicación destacada
 * dentro del contenedor #app de la SPA.
 * @param {Object} params Parámetros de ruta (vacío en esta vista).
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export function inicio(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    // Lista de historias
    const listaHistorias = document.createElement("ul");
    listaHistorias.className = "historias oculto-escritorio";

    const historias = [
        { nombre: "Tu historia", imagen: "assets/img/pfp.jpg", alt: "Tu historia" },
        { nombre: "_juanma.pg", imagen: "assets/img/pfpMaurice.jpg", alt: "_juanma.pg" },
        { nombre: "mauriceX11", imagen: "assets/img/pfpJuanma.jpg", alt: "mauriceX11" },
        { nombre: "trakatral7", imagen: "assets/img/pfpMaurice.jpg", alt: "trakatral7" },
    ];

    historias.forEach((h) => {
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
        listaHistorias.appendChild(li);
    });

    // Publicación destacada
    const publicacion = document.createElement("article");
    publicacion.className = "publicacion publicacion--inicio";

    const h2 = document.createElement("h2");
    h2.className = "solo-lectores";
    h2.textContent = "Publicación de link_fann2006";

    const cabecera = document.createElement("header");
    cabecera.className = "publicacion__cabecera";

    const avatar = document.createElement("img");
    avatar.src = "assets/img/pfpMaurice.jpg";
    avatar.alt = "Foto de perfil de link_fann2006";
    avatar.className = "publicacion__avatar";

    const usuario = document.createElement("p");
    usuario.className = "publicacion__usuario";

    const nombre = document.createElement("span");
    nombre.className = "publicacion__nombre";
    nombre.textContent = "link_fann2006";

    const musica = document.createElement("span");
    musica.className = "publicacion__musica";
    musica.textContent = "Frank Ocean - Pyramids";

    usuario.appendChild(nombre);
    usuario.appendChild(musica);
    cabecera.appendChild(avatar);
    cabecera.appendChild(usuario);

    const imagen = document.createElement("img");
    imagen.src = "assets/img/camisetaPlaceholder.jpg";
    imagen.alt = "Camiseta publicada por link_fann2006";
    imagen.className = "publicacion__imagen";

    const acciones = document.createElement("footer");
    acciones.className = "publicacion__acciones";

    const iconos = document.createElement("p");
    iconos.className = "publicacion__iconos";

    // SVG like (simplificado, sin innerHTML externo)
    const svgLike = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgLike.setAttribute("class", "publicacion__icono");
    svgLike.setAttribute("width", "1em");
    svgLike.setAttribute("height", "1em");
    svgLike.setAttribute("viewBox", "0 0 24 24");
    const path1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path1.setAttribute("d", "M0 0h24v24H0z");
    path1.setAttribute("fill", "none");
    const path2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path2.setAttribute("fill", "none");
    path2.setAttribute("stroke", "currentColor");
    path2.setAttribute("stroke-linecap", "round");
    path2.setAttribute("stroke-linejoin", "round");
    path2.setAttribute("stroke-width", "1.5");
    path2.setAttribute("d", "M6.52401 17C7.34949 17.6794 8.19243 18.3044 8.96173 18.9109C10 19.7294 11 20.5 12 20.5C13 20.5 14 19.7294 15.0383 18.9109C17.9806 16.5914 22 14 22 9.1371C22 4.27416 16.4998 0.825464 12 5.50063C7.50016 0.825464 2 4.27416 2 9.1371C2 10.639 2.38338 11.9242 3 13.0516");
    svgLike.appendChild(path1);
    svgLike.appendChild(path2);

    const likes = document.createElement("span");
    likes.className = "publicacion__likes publicacion__cifra";
    likes.textContent = "147";

    const svgComentario = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgComentario.setAttribute("class", "publicacion__icono");
    svgComentario.setAttribute("width", "1em");
    svgComentario.setAttribute("height", "1em");
    svgComentario.setAttribute("viewBox", "0 0 24 24");
    const cPath1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    cPath1.setAttribute("d", "M0 0h24v24H0z");
    cPath1.setAttribute("fill", "none");
    const cPath2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    cPath2.setAttribute("fill", "none");
    cPath2.setAttribute("stroke", "currentColor");
    cPath2.setAttribute("stroke-linecap", "round");
    cPath2.setAttribute("stroke-linejoin", "round");
    cPath2.setAttribute("stroke-width", "1.5");
    cPath2.setAttribute("d", "M17 3.33782C15.5291 2.48697 13.8214 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88836 21.6244 10.4003 22 12 22C17.5228 22 22 17.5228 22 12C22 10.1786 21.513 8.47087 20.6622 7");
    const cPath3 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    cPath3.setAttribute("stroke-linejoin", "round");
    cPath3.setAttribute("d", "M10.4989 15.0016L7.49609 11.9989L10.4989 8.99609M7.49609 11.9989L13.5016 11.9989C14.5026 11.9989 16.5044 12.5994 16.5044 15.0016");
    svgComentario.appendChild(cPath1);
    svgComentario.appendChild(cPath2);
    svgComentario.appendChild(cPath3);

    const comentarios = document.createElement("span");
    comentarios.className = "publicacion__comentarios publicacion__cifra";
    comentarios.textContent = "42";

    iconos.appendChild(svgLike);
    iconos.appendChild(likes);
    iconos.appendChild(svgComentario);
    iconos.appendChild(comentarios);
    acciones.appendChild(iconos);

    const descripcion = document.createElement("p");
    descripcion.className = "publicacion__descripcion";

    const autor = document.createElement("span");
    autor.className = "publicacion__autor";
    autor.textContent = "link_fann2006:";

    const texto = document.createElement("span");
    texto.className = "publicacion__texto";
    texto.textContent = "foto de ayer en casa de juanma";

    descripcion.appendChild(autor);
    descripcion.appendChild(texto);

    const comentario = document.createElement("p");
    comentario.className = "publicacion__comentario";

    const comentarista = document.createElement("span");
    comentarista.className = "publicacion__comentarista";
    comentarista.textContent = "_gon.prz_:";

    const respuesta = document.createElement("span");
    respuesta.className = "publicacion__respuesta";
    respuesta.textContent = "el hueso!";

    comentario.appendChild(comentarista);
    comentario.appendChild(respuesta);

    const fecha = document.createElement("p");
    fecha.className = "publicacion__fecha";
    const time = document.createElement("time");
    time.setAttribute("datetime", "PT3H");
    time.textContent = "Hace 3 horas";
    fecha.appendChild(time);

    publicacion.appendChild(h2);
    publicacion.appendChild(cabecera);
    publicacion.appendChild(imagen);
    publicacion.appendChild(acciones);
    publicacion.appendChild(descripcion);
    publicacion.appendChild(comentario);
    publicacion.appendChild(fecha);

    app.appendChild(listaHistorias);
    app.appendChild(publicacion);
}
