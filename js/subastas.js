import { obtenerTodos } from "./almacen.js";
import { pintarSubastas, crearResumen } from "./ui.js";
import { renderSesion } from "./sesion.js";

const listaPrincipal = document.getElementById("listaPrincipal");
const buscador = document.getElementById("buscador");
const filtro = document.getElementById("filtro");
const ordenacion = document.getElementById("ordenacion");

const estadoCargando = document.createElement("p");
estadoCargando.id = "estadoCargando";
estadoCargando.textContent = "Cargando subastas…";

const estadoError = document.createElement("p");
estadoError.id = "estadoError";
estadoError.className = "aviso aviso--error oculto-escritorio";
estadoError.hidden = true;

const estadoVacio = document.createElement("p");
estadoVacio.id = "estadoVacio";
estadoVacio.className = "aviso aviso--vacio oculto-escritorio";
estadoVacio.hidden = true;

listaPrincipal.before(estadoCargando, estadoError, estadoVacio);

let usuarios = [];

function actualizarOpcionesOrdenacion() {
    const filtroSeleccionado = filtro.value;
    const opciones = ordenacion.querySelectorAll("option");
    let hayOpcionSeleccionable = false;

    opciones.forEach((opcion) => {
        if (opcion.value === "") {
            opcion.hidden = false;
            opcion.disabled = false;
            hayOpcionSeleccionable = true;
            return;
        }

        const filtroOpcion = opcion.dataset.filtro;

        if (filtroSeleccionado === "" || filtroOpcion === filtroSeleccionado) {
            opcion.hidden = false;
            opcion.disabled = false;
            hayOpcionSeleccionable = true;
        } else {
            opcion.hidden = true;
            opcion.disabled = true;
        }
    });

    const opcionSeleccionada = ordenacion.options[ordenacion.selectedIndex];
    if (opcionSeleccionada && opcionSeleccionada.hidden) {
        ordenacion.value = "";
    }

    ordenacion.disabled = filtroSeleccionado === "";
}

function obtenerParametros() {
    const parametros = {};

    const texto = buscador.value.trim();
    if (texto !== "") {
        parametros.q = texto;
    }

    const filtroSeleccionado = filtro.value;
    const ordenSeleccionado = ordenacion.value;

    if (filtroSeleccionado === "marca" && ordenSeleccionado) {
        parametros._sort = "marca";
        parametros._order = ordenSeleccionado === "marcaAscendente" ? "asc" : "desc";
    } else if (filtroSeleccionado === "puja" && ordenSeleccionado) {
        parametros._sort = "pujaActual";
        parametros._order = ordenSeleccionado === "pujaAscendente" ? "asc" : "desc";
    }

    return parametros;
}

async function cargarSubastas() {
    try {
        estadoCargando.hidden = false;
        estadoError.hidden = true;
        estadoVacio.hidden = true;
        listaPrincipal.replaceChildren();

        const parametros = obtenerParametros();

        const [usuariosCargados, subastas] = await Promise.all([
            obtenerTodos("usuarios"),
            obtenerTodos("subastas", parametros)
        ]);

        usuarios = usuariosCargados;

        estadoCargando.hidden = true;

        if (subastas.length === 0) {
            estadoVacio.hidden = false;
            estadoVacio.textContent = "No hay subastas que coincidan con los criterios.";
        } else {
            estadoVacio.hidden = true;
            pintarSubastas(subastas, usuarios, listaPrincipal);
            listaPrincipal.before(crearResumen(subastas, subastas));
        }
    } catch (error) {
        estadoCargando.hidden = true;
        estadoError.hidden = false;
        estadoError.textContent = `No se pudieron cargar las subastas: ${error.message}`;
        console.error(error);
    }
}

buscador.addEventListener("input", cargarSubastas);

filtro.addEventListener("change", () => {
    actualizarOpcionesOrdenacion();
    cargarSubastas();
});

ordenacion.addEventListener("change", cargarSubastas);

actualizarOpcionesOrdenacion();

cargarSubastas();
renderSesion();
