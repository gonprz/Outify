import { obtenerTodos, cargarTexto } from "./almacen.js";
import { pintarSubastas, crearResumen } from "./ui.js";

const PUJA_MAX = 100;
const PUJA_MIN = 0;

const listaPrincipal = document.getElementById("listaPrincipal");

// Elementos de estado creados dinámicamente
const estadoCargando = document.createElement("p");
estadoCargando.id = "estadoCargando";
estadoCargando.textContent = "Cargando subastas…";

const estadoError = document.createElement("p");
estadoError.id = "estadoError";
estadoError.className = "mensajeError";
estadoError.hidden = true;

const estadoVacio = document.createElement("p");
estadoVacio.id = "estadoVacio";
estadoVacio.className = "textoVacio";
estadoVacio.hidden = true;

// Contenedor del texto de ayuda cargado desde fichero
const contenedorAyuda = document.createElement("div");
contenedorAyuda.id = "contenedorAyuda";
contenedorAyuda.className = "ayudaTexto";

listaPrincipal.before(estadoCargando, estadoError, estadoVacio, contenedorAyuda);

async function inicializar() {
    try {
        const [usuarios, subastas, textoAyuda] = await Promise.all([
            obtenerTodos("usuarios"),
            obtenerTodos("subastas"),
            cargarTexto("ayuda.txt")
        ]);

        estadoCargando.hidden = true;
        contenedorAyuda.textContent = textoAyuda;

        const filtradas = subastas.filter((s) => s.pujaActual >= PUJA_MIN && s.pujaActual <= PUJA_MAX);

        if (filtradas.length === 0) {
            estadoVacio.hidden = false;
            estadoVacio.textContent = "No hay subastas que coincidan con los criterios.";
            listaPrincipal.replaceChildren();
        } else {
            estadoVacio.hidden = true;
            pintarSubastas(filtradas, usuarios, listaPrincipal);
            listaPrincipal.before(crearResumen(filtradas, subastas));
        }
    } catch (error) {
        estadoCargando.hidden = true;
        estadoError.hidden = false;
        estadoError.textContent = `No se pudieron cargar las subastas: ${error.message}`;
        console.error(error);
    }
}

inicializar();
