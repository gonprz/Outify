import { obtenerTodos } from "./almacen.js";
import { pintarSubastas } from "./ui.js";

const listaDestacadas = document.getElementById("listaDestacadas");

async function cargarDestacadas() {
    try {
        const [usuarios, subastas] = await Promise.all([
            obtenerTodos("usuarios"),
            obtenerTodos("subastas")
        ]);

        pintarSubastas(subastas, usuarios, listaDestacadas);
        listaDestacadas.querySelectorAll(".subasta").forEach(li => li.classList.add("subasta--destacada"));
    } catch (error) {
        const mensaje = document.createElement("li");
        mensaje.className = "aviso aviso--error";
        mensaje.textContent = `No se pudieron cargar las subastas: ${error.message}`;
        listaDestacadas.replaceChildren(mensaje);
        console.error(error);
    }
}

if (listaDestacadas) {
    cargarDestacadas();
}
