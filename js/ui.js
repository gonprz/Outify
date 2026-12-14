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

/**
 * Pinta la tarjeta de una subasta en un contenedor (modal).
 * @param {Object} subasta - Datos de la subasta
 * @param {HTMLElement} contenedor - Elemento donde pintar
 * @param {Object} [opciones] - Opcional: { onPujar: Function(nuevaPuja, subasta) }
 */
export function pintarTarjeta(subasta, contenedor, opciones = {}) {
    const { onPujar } = opciones;
    contenedor.replaceChildren();

    // Imagen de la prenda (con placeholder si no tiene)
    const imagenSrc = subasta.imagen || "assets/img/camisetaPlaceholder.jpg";

    const imagen = document.createElement("img");
    imagen.className = "tarjeta-subasta__imagen";
    imagen.src = imagenSrc;
    imagen.alt = subasta.nombre || "Prenda en subasta";
    imagen.loading = "lazy";

    // Nombre
    const h3 = document.createElement("h3");
    h3.className = "tarjeta-subasta__nombre";
    h3.textContent = subasta.nombre;

    // Descripción / estado
    const descripcion = document.createElement("p");
    descripcion.className = "tarjeta-subasta__descripcion";
    descripcion.textContent = subasta.descripcion || "Sin descripción";

    // Marca
    const marca = document.createElement("p");
    marca.className = "tarjeta-subasta__marca";
    marca.textContent = subasta.marca ? `Marca: ${subasta.marca}` : "";

    // Precios - Capturar precio inicial FIJO al renderizar (no cambia al pujar)
    const precioInicialFijo = subasta.precioInicial ?? subasta.pujaActual;

    const precios = document.createElement("div");
    precios.className = "tarjeta-subasta__precios";

    const precioInicial = document.createElement("p");
    precioInicial.className = "tarjeta-subasta__precio";
    precioInicial.innerHTML = `<strong>Precio inicial:</strong> ${precioInicialFijo}€`;

    const pujaActualEl = document.createElement("p");
    pujaActualEl.className = "tarjeta-subasta__precio tarjeta-subasta__precio--actual";
    pujaActualEl.innerHTML = `<strong>Puja actual:</strong> <span id="pujaActualValor">${subasta.pujaActual}</span>€`;

    const ventaAuto = document.createElement("p");
    ventaAuto.className = "tarjeta-subasta__precio";
    ventaAuto.innerHTML = `<strong>Venta automática:</strong> ${subasta.ventaAutomatica ? subasta.ventaAutomatica + "€" : "No definida"}`;

    precios.append(precioInicial, pujaActualEl, ventaAuto);

    // --- Formulario de puja (si hay callback onPujar) ---
    let pujarForm = null;
    if (onPujar) {
        pujarForm = document.createElement("form");
        pujarForm.className = "tarjeta-subasta__pujar";
        pujarForm.innerHTML = `
            <label class="tarjeta-subasta__pujar-label" for="inputNuevaPuja">Tu puja (mín. ${subasta.pujaActual + 1}€)</label>
            <div class="tarjeta-subasta__pujar-inputs">
                <input type="number" id="inputNuevaPuja" class="tarjeta-subasta__pujar-input" min="${subasta.pujaActual + 1}" step="1" required placeholder="Ej: ${subasta.pujaActual + 10}">
                <button type="submit" class="boton boton--primario tarjeta-subasta__pujar-btn">Pujar</button>
            </div>
            <p class="tarjeta-subasta__pujar-error oculto" id="pujarError"></p>
        `;

        const inputPuja = pujarForm.querySelector("#inputNuevaPuja");
        const errorEl = pujarForm.querySelector("#pujarError");
        const submitBtn = pujarForm.querySelector(".tarjeta-subasta__pujar-btn");

        pujarForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const nuevaPuja = Number(inputPuja.value);
            const minPuja = subasta.pujaActual + 1;

            if (!nuevaPuja || nuevaPuja < minPuja) {
                errorEl.textContent = `La puja debe ser al menos ${minPuja}€`;
                errorEl.classList.remove("oculto");
                inputPuja.focus();
                return;
            }

            errorEl.classList.add("oculto");
            submitBtn.disabled = true;
            submitBtn.textContent = "Pujando...";

            try {
                await onPujar(nuevaPuja, subasta);
                // Éxito: actualizar UI optimista
                subasta.pujaActual = nuevaPuja;
                pujaActualEl.querySelector("#pujaActualValor").textContent = nuevaPuja;
                inputPuja.min = nuevaPuja + 1;
                inputPuja.placeholder = `Ej: ${nuevaPuja + 10}`;
                inputPuja.value = "";
                pujarForm.querySelector(".tarjeta-subasta__pujar-label").textContent = `Tu puja (mín. ${nuevaPuja + 1}€)`;
            } catch (err) {
                errorEl.textContent = err.message || "Error al pujar";
                errorEl.classList.remove("oculto");
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = "Pujar";
            }
        });
    }

    // Fecha de expiración (con cuenta regresiva)
    const expiracion = document.createElement("p");
    expiracion.className = "tarjeta-subasta__expiracion";
    if (subasta.fechaExpiracion) {
        const expObj = new Date(subasta.fechaExpiracion);
        const ahora = new Date();
        const diffMs = expObj - ahora;
        
        if (diffMs <= 0) {
            expiracion.innerHTML = `<strong style="color: var(--color-error);">⏰ Expirada</strong>`;
            expiracion.classList.add("tarjeta-subasta__expiracion--expirada");
            // Deshabilitar puja si expirada
            if (pujarForm) {
                pujarForm.querySelector("input").disabled = true;
                pujarForm.querySelector("button").disabled = true;
                pujarForm.querySelector("button").textContent = "Subasta finalizada";
            }
        } else {
            const diffDias = Math.floor(diffMs / 86400000);
            const diffHoras = Math.floor((diffMs % 86400000) / 3600000);
            const diffMin = Math.floor((diffMs % 3600000) / 60000);
            
            let tiempoRestante = "";
            if (diffDias > 0) tiempoRestante += `${diffDias}d `;
            if (diffHoras > 0) tiempoRestante += `${diffHoras}h `;
            if (diffMin > 0) tiempoRestante += `${diffMin}min`;
            
            expiracion.innerHTML = `<strong>Expira en:</strong> ${tiempoRestante.trim()} <span class="tarjeta-subasta__expiracion-fecha">(${expObj.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" })} ${expObj.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })})</span>`;
            
            // Colorear según urgencia
            if (diffDias <= 1) {
                expiracion.classList.add("tarjeta-subasta__expiracion--urgente");
            } else if (diffDias <= 3) {
                expiracion.classList.add("tarjeta-subasta__expiracion--proxima");
            }
        }
    }

    // Fecha de creación
    const fecha = document.createElement("p");
    fecha.className = "tarjeta-subasta__fecha";
    if (subasta.fecha) {
        const fechaObj = new Date(subasta.fecha);
        fecha.textContent = `Creada: ${fechaObj.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" })}`;
    }

    // Montar todo
    const elementos = [imagen, h3, descripcion, marca, precios];
    if (pujarForm) elementos.push(pujarForm);
    elementos.push(expiracion, fecha);
    contenedor.append(...elementos);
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
