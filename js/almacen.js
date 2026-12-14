const URL_API = 'http://localhost:3000';

async function request(coleccion, id, opciones) {
    const url = id !== undefined
        ? `${URL_API}/${coleccion}/${id}`
        : `${URL_API}/${coleccion}`;

    const respuesta = await fetch(url, opciones);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} en ${coleccion}`);
    }

    if (opciones.method === 'DELETE') {
        return true;
    }

    return respuesta.json();
}

export async function obtenerTodos(coleccion, parametros) {
    let url = `${URL_API}/${coleccion}`;

    if (parametros) {
        const qs = new URLSearchParams();
        for (const [clave, valor] of Object.entries(parametros)) {
            if (valor !== undefined && valor !== null && valor !== '') {
                qs.set(clave, valor);
            }
        }
        const query = qs.toString();
        if (query) {
            url += `?${query}`;
        }
    }

    const respuesta = await fetch(url);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al obtener "${coleccion}"`);
    }
    return respuesta.json();
}

export async function obtenerPorId(coleccion, id) {
    return request(coleccion, id, { method: 'GET' });
}

export async function crear(coleccion, dato) {
    const opciones = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dato)
    };
    return request(coleccion, undefined, opciones);
}

export async function actualizar(coleccion, id, dato) {
    const opciones = {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dato)
    };
    return request(coleccion, id, opciones);
}

export async function borrar(coleccion, id) {
    const opciones = {
        method: 'DELETE'
    };
    return request(coleccion, id, opciones);
}

export async function cargarTexto(ruta) {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al cargar ${ruta}`);
    }
    return respuesta.text();
}

/**
 * Elimina las subastas cuya fecha de expiración haya pasado.
 * @returns {Promise<number>} Número de subastas eliminadas.
 */
export async function limpiarSubastasExpiradas() {
    try {
        const subastas = await obtenerTodos("subastas");
        const ahora = new Date();
        const expiradas = subastas.filter((s) => s.fechaExpiracion && new Date(s.fechaExpiracion) <= ahora);

        if (expiradas.length === 0) return 0;

        // Eliminar cada subasta expirada
        await Promise.all(expiradas.map((s) => borrar("subastas", s.id)));

        console.log(`[almacen] Eliminadas ${expiradas.length} subastas expiradas`);
        return expiradas.length;
    } catch (error) {
        console.error("Error limpiando subastas expiradas:", error);
        return 0;
    }
}
