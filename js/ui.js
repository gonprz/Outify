// Funciones para pintar la lista y las tarjetas

export function pintarLista(subastas, contenedor) {
    contenedor.replaceChildren();

    subastas.forEach((subasta) => {
        const li = document.createElement("li");
        li.dataset.id = subasta.id;
        li.textContent = subasta.nombre;
        contenedor.appendChild(li);
    });
}

export function pintarTarjeta(subasta, contenedor) {
    contenedor.replaceChildren();

    const h3 = document.createElement("h3");
    const descripcion = document.createElement("p");
    const puja = document.createElement("p");

    h3.textContent = subasta.nombre;
    descripcion.textContent = subasta.descripcion;
    puja.textContent = `${subasta.pujaActual}€`;

    contenedor.appendChild(h3);
    contenedor.appendChild(descripcion);
    contenedor.appendChild(puja);
};

export function crearFila(subasta, nombreVendedor){

    const li = document.createElement("li");
    li.classList.add("subasta");
    li.dataset.id = subasta.id;

    const info = document.createElement("ul");
    info.classList.add("subasta__info");

    const nombre = document.createElement("li");
    nombre.classList.add("subasta__nombre", "subasta__dato");
    nombre.textContent = subasta.nombre;

    const marca = document.createElement("li");
    marca.classList.add("subasta__marca", "subasta__dato");
    marca.textContent = subasta.marca;

    const vendedorTexto = document.createElement("li");
    vendedorTexto.classList.add("subasta__vendedor", "subasta__dato");
    vendedorTexto.textContent = nombreVendedor;

    const puja = document.createElement("li");
    puja.classList.add("subasta__puja", "subasta__dato");
    puja.textContent = `${subasta.pujaActual}€`;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.classList.add("boton", "boton--gestion");
    boton.textContent = "Pujar";

    info.append(nombre, marca, vendedorTexto, puja);
    li.append(info, boton);
    
    return li;
}

export function pintarSubastas(subastas, usuarios, contenedor) {
    contenedor.replaceChildren();

    subastas.forEach((subasta) => {
        const vendedor = usuarios.find((usuario) => usuario.id === subasta.idVendedor);
        const nombreVendedor = vendedor ? vendedor.nombre : "Vendedor Desconocido";

        contenedor.appendChild(crearFila(subasta, nombreVendedor));
    })
    
}

export function crearResumen(subconjunto, total) {
    const resumen = document.createElement("p");
    resumen.classList.add("resumen", "oculto-escritorio");

    return resumen;
}

export function actualizarResumen(resumen, subconjunto, todas) {
    if(subconjunto.length === 0) {
        resumen.textContent = "No hay subastas que coincidad :P"
        return;
    }

    const pujaMasAlta = Math.max(...subconjunto.map((s) => s.pujaActual));
    resumen.textContent = `Mostrando ${subconjunto.length} de ${todas.length} subastas - Puja más alta: ${pujaMasAlta}`
}
