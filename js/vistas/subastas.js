import { obtenerTodos, limpiarSubastasExpiradas, actualizar } from "../almacen.js";
import { pintarSubastas, crearResumen, pintarTarjeta } from "../ui.js";
import { renderSesion, usuarioActual } from "../sesion.js";

/**
 * Vista de subastas (protegida). Renderiza buscador, filtros, ordenación
 * y lista de subastas dentro del contenedor #app.
 * @param {Object} params Parámetros de ruta (vacío en esta vista).
 * @param {Object} contexto Contexto de navegación (ir, haySesion, contenedor).
 */
export async function subastas(params, contexto) {
    const app = contexto.contenedor || document.getElementById("app");

    if (!contexto.haySesion()) {
        contexto.ir("#/login");
        return;
    }

    app.replaceChildren();

    // --- Título ---
    const h2 = document.createElement("h2");
    h2.className = "subtitulo principal__bloque--subastas subtitulo--subastas";
    h2.textContent = "Subastas ";

    const spanMovil = document.createElement("span");
    spanMovil.className = "solo-movil oculto-escritorio";
    spanMovil.textContent = "Activas";
    h2.appendChild(spanMovil);

    // --- Buscador ---
    const buscadorWrapper = document.createElement("label");
    buscadorWrapper.className = "buscador buscador--subastas principal__bloque--subastas";

    const buscadorLabel = document.createElement("span");
    buscadorLabel.className = "solo-lectores";
    buscadorLabel.textContent = "Buscar Subastas...";

    const buscador = document.createElement("input");
    buscador.className = "buscador__campo";
    buscador.type = "search";
    buscador.id = "buscador";
    buscador.placeholder = "Buscar Subastas...";

    buscadorWrapper.appendChild(buscadorLabel);
    buscadorWrapper.appendChild(buscador);

    // --- Filtros ---
    const filtrosSection = document.createElement("section");
    filtrosSection.className = "filtros principal__bloque--subastas";
    filtrosSection.setAttribute("aria-label", "Filtros");

    const filtrosLabel = document.createElement("h2");
    filtrosLabel.className = "solo-lectores";
    filtrosLabel.textContent = "Filtros";

    const selectFiltro = document.createElement("select");
    selectFiltro.className = "selector";
    selectFiltro.id = "filtro";
    selectFiltro.name = "filtro";

    const optFiltroDefault = document.createElement("option");
    optFiltroDefault.value = "";
    optFiltroDefault.disabled = true;
    optFiltroDefault.selected = true;
    optFiltroDefault.textContent = "Selecciona un filtro";

    const optMarca = document.createElement("option");
    optMarca.value = "marca";
    optMarca.textContent = "Marca";

    const optPuja = document.createElement("option");
    optPuja.value = "puja";
    optPuja.textContent = "Rango de puja";

    selectFiltro.append(optFiltroDefault, optMarca, optPuja);

    const selectOrdenacion = document.createElement("select");
    selectOrdenacion.className = "selector";
    selectOrdenacion.id = "ordenacion";
    selectOrdenacion.name = "ordenacion";

    const optOrdenDefault = document.createElement("option");
    optOrdenDefault.value = "";
    optOrdenDefault.disabled = true;
    optOrdenDefault.selected = true;
    optOrdenDefault.textContent = "Selecciona una ordenacion";

    const optPujaAsc = document.createElement("option");
    optPujaAsc.value = "pujaAscendente";
    optPujaAsc.dataset.filtro = "puja";
    optPujaAsc.textContent = "Puja Ascendente";

    const optPujaDesc = document.createElement("option");
    optPujaDesc.value = "pujaDescendente";
    optPujaDesc.dataset.filtro = "puja";
    optPujaDesc.textContent = "Puja Descendente";

    const optMarcaAsc = document.createElement("option");
    optMarcaAsc.value = "marcaAscendente";
    optMarcaAsc.dataset.filtro = "marca";
    optMarcaAsc.textContent = "Marca A-Z";

    const optMarcaDesc = document.createElement("option");
    optMarcaDesc.value = "marcaDescendente";
    optMarcaDesc.dataset.filtro = "marca";
    optMarcaDesc.textContent = "Marca Z-A";

    selectOrdenacion.append(
        optOrdenDefault,
        optPujaAsc,
        optPujaDesc,
        optMarcaAsc,
        optMarcaDesc
    );

    filtrosSection.append(filtrosLabel, selectFiltro, selectOrdenacion);

    // --- Lista principal (funciona en móvil y desktop vía CSS) ---
    const listaPrincipal = document.createElement("ul");
    listaPrincipal.className = "lista lista--fila principal__bloque--subastas";
    listaPrincipal.id = "listaPrincipal";

    // --- Estados de carga, error y vacío ---
    const estadoCargando = document.createElement("p");
    estadoCargando.id = "estadoCargando";
    estadoCargando.className = "aviso aviso--cargando principal__bloque--subastas";
    estadoCargando.textContent = "Cargando subastas…";

    const estadoError = document.createElement("p");
    estadoError.id = "estadoError";
    estadoError.className = "aviso aviso--error principal__bloque--subastas";
    estadoError.hidden = true;

    const estadoVacio = document.createElement("p");
    estadoVacio.id = "estadoVacio";
    estadoVacio.className = "aviso aviso--vacio principal__bloque--subastas";
    estadoVacio.hidden = true;

    // Insertar estados antes de la lista
    listaPrincipal.before(estadoCargando, estadoError, estadoVacio);

    // --- Modal tarjeta de subasta ---
    const dialogoTarjeta = document.createElement("dialog");
    dialogoTarjeta.id = "ventanaTarjetaSubastas";

    const formCerrarTarjeta = document.createElement("form");
    formCerrarTarjeta.setAttribute("method", "dialog");

    const btnCerrarTarjeta = document.createElement("button");
    btnCerrarTarjeta.type = "submit";
    btnCerrarTarjeta.className = "boton boton--cerrar";
    btnCerrarTarjeta.textContent = "X";
    btnCerrarTarjeta.setAttribute("aria-label", "Cerrar detalle");

    formCerrarTarjeta.appendChild(btnCerrarTarjeta);

    const tarjetaSubasta = document.createElement("article");
    tarjetaSubasta.id = "tarjetaSubastaSubastas";

    dialogoTarjeta.appendChild(formCerrarTarjeta);
    dialogoTarjeta.appendChild(tarjetaSubasta);

    // Cerrar al click en backdrop
    dialogoTarjeta.addEventListener("click", (e) => {
        if (e.target === dialogoTarjeta) dialogoTarjeta.close();
    });

    // --- Montar todo en app ---
    app.append(
        h2,
        buscadorWrapper,
        filtrosSection,
        listaPrincipal
    );
    app.appendChild(dialogoTarjeta);

    // --- Lógica de filtros y ordenación ---
    let usuarios = [];

    function actualizarOpcionesOrdenacion() {
        const filtroSeleccionado = selectFiltro.value;
        const opciones = selectOrdenacion.querySelectorAll("option");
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

        const opcionSeleccionada = selectOrdenacion.options[selectOrdenacion.selectedIndex];
        if (opcionSeleccionada && opcionSeleccionada.hidden) {
            selectOrdenacion.value = "";
        }

        selectOrdenacion.disabled = filtroSeleccionado === "";
    }

    function obtenerParametros() {
        const parametros = {};

        const texto = buscador.value.trim();
        if (texto !== "") {
            parametros.q = texto;
        }

        const filtroSeleccionado = selectFiltro.value;
        const ordenSeleccionado = selectOrdenacion.value;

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
            // Limpiar subastas expiradas antes de cargar
            await limpiarSubastasExpiradas();

            estadoCargando.hidden = false;
            estadoError.hidden = true;
            estadoVacio.hidden = true;
            listaPrincipal.replaceChildren();

            const parametros = obtenerParametros();

            // Obtener usuario actual para filtrar sus propias subastas
            const yo = usuarioActual();

            const [usuariosCargados, subastas] = await Promise.all([
                obtenerTodos("usuarios"),
                obtenerTodos("subastas", parametros)
            ]);

            usuarios = usuariosCargados;

            // Filtrar: solo subastas de OTROS usuarios
            const subastasOtros = yo 
                ? subastas.filter((s) => s.idVendedor !== yo.id)
                : subastas;

            estadoCargando.hidden = true;

            if (subastasOtros.length === 0) {
                estadoVacio.hidden = false;
                estadoVacio.textContent = "No hay subastas de otros usuarios.";
            } else {
                estadoVacio.hidden = true;
                pintarSubastas(subastasOtros, usuarios, listaPrincipal);
                
                // Añadir event listeners a botones "Pujar"
                const botones = listaPrincipal.querySelectorAll(".boton--gestion");
                console.log("[subastas] Botones Pujar encontrados:", botones.length);
                botones.forEach((boton) => {
                    boton.addEventListener("click", async (e) => {
                        console.log("[subastas] Click en Pujar");
                        e.stopPropagation();
                        const fila = boton.closest("[data-id]");
                        if (!fila) {
                            console.log("[subastas] No se encontró fila con data-id");
                            return;
                        }
                        const idBuscado = Number(fila.dataset.id);
                        console.log("[subastas] ID subasta:", idBuscado);
                        
                        try {
                            // Limpiar subastas expiradas antes de buscar
                            await limpiarSubastasExpiradas();
                            
                            const subastasActualizadas = await obtenerTodos("subastas");
                            const subasta = subastasActualizadas.find((x) => x.id === idBuscado);
                            if (!subasta) {
                                console.log("[subastas] Subasta no encontrada");
                                return;
                            }
                            console.log("[subastas] Subasta encontrada:", subasta.nombre);
                            
                            // Handler para pujar: actualiza en backend y UI
                            const handlePujar = async (nuevaPuja, subastaActual) => {
                                const yo = usuarioActual();
                                if (!yo) throw new Error("Debes iniciar sesión para pujar");

                                // Validar que no sea tu propia subasta (por si acaso)
                                if (subastaActual.idVendedor === yo.id) {
                                    throw new Error("No puedes pujar en tu propia subasta");
                                }

                                // Validar venta automática
                                if (subastaActual.ventaAutomatica && nuevaPuja >= subastaActual.ventaAutomatica) {
                                    // Si iguala o supera venta automática, cerrar subasta
                                    await actualizar("subastas", subastaActual.id, {
                                        pujaActual: nuevaPuja,
                                        precioInicial: subastaActual.precioInicial ?? subastaActual.pujaActual,
                                        idComprador: yo.id,
                                        fechaCierre: new Date().toISOString()
                                    });
                                    return;
                                }

                                // Actualizar puja normal
                                await actualizar("subastas", subastaActual.id, {
                                    pujaActual: nuevaPuja,
                                    precioInicial: subastaActual.precioInicial ?? subastaActual.pujaActual,
                                    idUltimoPujador: yo.id
                                });
                            };

                            pintarTarjeta(subasta, tarjetaSubasta, { onPujar: handlePujar });
                            dialogoTarjeta.showModal();
                            console.log("[subastas] Modal abierto");
                        } catch (error) {
                            console.error("[subastas] Error:", error);
                        }
                    });
                });
                
                // Añadir resumen antes de la lista
                const resumen = crearResumen(subastasOtros, subastasOtros);
                listaPrincipal.before(resumen);
            }
        } catch (error) {
            estadoCargando.hidden = true;
            estadoError.hidden = false;
            estadoError.textContent = `No se pudieron cargar las subastas: ${error.message}`;
            console.error(error);
        }
    }

    // Eventos
    buscador.addEventListener("input", cargarSubastas);

    selectFiltro.addEventListener("change", () => {
        actualizarOpcionesOrdenacion();
        cargarSubastas();
    });

    selectOrdenacion.addEventListener("change", cargarSubastas);

    // Inicializar
    actualizarOpcionesOrdenacion();
    await cargarSubastas();
    renderSesion();
}
