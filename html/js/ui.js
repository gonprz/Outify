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
    li.classList.add("filaSubasta");
    li.dataset.id = subasta.id;

    const info = document.createElement("section");
    info.classList.add("filaInfo");

    const nombre = document.createElement("p");
    nombre.classList.add("filaNombre");
    nombre.textContent = subasta.nombre;

    const marca = document.createElement("p");
    marca.classList.add("filaMarca");
    marca.textContent = subasta.marca;

    const vendedorTexto = document.createElement("p");
    vendedorTexto.classList.add("filaVendedor");
    vendedorTexto.textContent = nombreVendedor;

    const puja = document.createElement("p");
    puja.classList.add("filaPuja");
    puja.textContent = `${subasta.pujaActual}€`;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.classList.add("btnGestion");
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
    resumen.classList.add("resumen");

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
