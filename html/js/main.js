import { obtenerTodos, obtenerPorId } from "./almacen.js";
import { pintarLista, pintarTarjeta } from "./ui.js";

const ID_USUARIO_PERFIL = 1;

const btnGestion = document.getElementById("btnGestion");
const ventanaLista = document.getElementById("ventanaLista");
const listaSubastas = document.getElementById("listaSubastas");
const ventanaTarjeta = document.getElementById("ventanaTarjeta");
const tarjetaSubasta = document.getElementById("tarjetaSubasta");

let subastas = [];

async function cargarSubastas() {
    try {
        subastas = await obtenerTodos("subastas");
    } catch (error) {
        console.error(error);
    }
}

cargarSubastas();

btnGestion.addEventListener("click", () => {
    const misSubastas = subastas.filter((subasta) => subasta.idVendedor === ID_USUARIO_PERFIL);
    pintarLista(misSubastas, listaSubastas);
    ventanaLista.showModal();
});

listaSubastas.addEventListener("click", async (evento) => {
    const fila = evento.target.closest("[data-id]");
    if (fila === null) {
        return;
    }
    const idBuscado = Number(fila.dataset.id);

    try {
        const subasta = await obtenerPorId("subastas", idBuscado);
        if (subasta === null) {
            return;
        }
        pintarTarjeta(subasta, tarjetaSubasta);
        ventanaTarjeta.showModal();
    } catch (error) {
        console.error(error);
    }
});
