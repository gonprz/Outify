# Decisiones

## Paso 1: el buscador de Explorar

Agente usado en este paso: Opencode

### Qué le pedí

> «mira explorar, la barra de busqueda, quiero que solo se puede buscar usuarios»

### Qué hizo el agente

Dejó la búsqueda solo para usuarios y cambió el estilo de la caja de búsqueda.

### Qué le corregí después

> «no, el estilo del buscador no, el de los resultados, el estilo del buscador devuelvelo a como antes, por cierto siguen apareciendo las publicaciones»

> «solo quiero que cuando use el buscador no salga nada de publicaciones»

El agente devolvió la caja a su estilo anterior, rediseñó las tarjetas de usuario de los resultados y ocultó las publicaciones mientras se usa el buscador.

### Qué cambié yo y por qué

Se cambió el estilo del buscador, cosa que no quería y a lo mejor se entiendió mal, asi que se revirtio al estilo original.

## Paso 2: pantallas protegidas sin sesión

Agente usado en este paso: Opencode

### Qué le pedí

> «haz que todas las pantallas al entrar sin sesion redirijan a login»

### Qué hizo el agente

Marcó como protegidas en `js/app.js` las rutas que faltaban, dejó abiertas `#/login` y `#/registro`, e hizo que «Cerrar sesión» lleve al login (`js/sesion.js`).

### Qué cambié yo y por qué

Algunas pantallas seguiían sin redirigir a login, así que la correción fue que lo hicieran.

## Orientación a objetos en la clase `Router`

Elementos que aparecen en `js/router.js`:

- `export class Router`: la clase, exportada como módulo.
- `constructor(contenedor, deps)`: recibe el contenedor y las dependencias (`haySesion`, `renderSesion`).
- Campos de instancia con `this`: `contenedor`, `deps`, `routes`, `view404`, `vistaActual`.
- Métodos públicos: `addRoute`, `set404`, `start`, `ir`, `navegar`.
- Métodos internos con prefijo `_` (`_buscarRuta`, `_pathToRegex`...): es un acuerdo de nombres, no son privados de verdad como los `#`.
- Funciones flecha y `bind(this)` para no perder el `this` en los eventos y en el contexto que reciben las vistas.
- No usa `extends`/`super`, `static`, getters/setters ni campos `#`.

### Lo que he reconocido al escribirla

`Router` agrupa en un solo objeto los datos de la navegación (las rutas, la vista 404, el contenedor) y las funciones que trabajan con ellos. El `constructor` prepara ese estado y cada método se ocupa de una cosa: registrar rutas, navegar o actualizar la cabecera y el título.

Lo que más he notado es `this`: dentro de un evento o de una función que se pasa a otro sitio se puede perder, y por eso se usan funciones flecha y `bind(this)`.

Los métodos con `_` indican que son de uso interno, pero se pueden llamar desde fuera. Para que fueran privados de verdad habría que usar `#`.

---

## Paso 3: Mejoras en Explorar y Perfil Público

Agente usado en este paso: Opencode

### Qué le pedí

1. «mira explorar, en las tarjetas de usuario solo va al perfil al pular el nombre de usuario, haz que vaya cuando pulse a cualquier lado de su tarjeta»
2. «en el perfil público quiero que salga lo de subastas activas, el boton ponga ver, salgan todas sus subastas y pueda clicar en ellas, salga su tarjeta y pueda hasta pujar en ella, como en subastas.js»
3. «necesito que hagas que el contador de publicaciones de perfil se actualice depende del numero de publicaciones que tenga el usuario»
4. «al buscar desde explorar haz que no pueda salir en la lsita el usuario activo, es decir si he iniciado sesion como juanma.pg, que en la lista no pueda salir juanma.pg»

### Qué hizo el agente

**Petición 1 - Tarjetas clicables enteras:**
- Añadió un wrapper `<span class="explorar-usuario__area-click">` que cubre toda la tarjeta (posición absoluta, `inset: 0`) y movió el event listener de click ahí.
- CSS: `.explorar-usuario__tarjeta` con `position: relative` y nuevo `.explorar-usuario__area-click` con `:hover`/`:focus` para feedback visual.

**Petición 2 - Subastas activas en perfil público (`usuarioPublico.js`):**
- Importó `limpiarSubastasExpiradas`, `actualizar` de `almacen.js` y `pintarSubastas`, `pintarTarjeta` de `ui.js`.
- Carga subastas en `Promise.all` inicial y filtra activas (no expiradas, sin comprador, del usuario).
- Añadió sección "Subastas Activas" con botón "Ver" (estilo `boton--gestion`), igual que en perfil propio.
- Creó dos diálogos: lista de subastas (`ventanaListaSubastas`) y tarjeta detalle (`ventanaTarjetaSubasta`).
- Al clicar "Ver": limpia expiradas, recarga, filtra activas, pinta con `pintarSubastas()` y cambia botones a "Ver".
- Al clicar fila: abre tarjeta con `pintarTarjeta()` y handler `onPujar` completo (valida sesión, no propia subasta, venta automática, actualiza backend y UI optimista).

**Petición 3 - Contador de publicaciones dinámico (`perfil.js`):**
- Guardó referencia al `<p class="perfil__numero">` de "Publicaciones" en variable `contadorPublicaciones`.
- Tras cargar publicaciones, actualiza `contadorPublicaciones.textContent = String(misPublicaciones.length).padStart(2, "0")`.
- También actualiza a "00" en el early return cuando no hay publicaciones.

**Petición 4 - Filtrar usuario activo en búsqueda Explorar:**
- Importó `usuarioActual` de `sesion.js`.
- En `renderizarUsuarios`: `const yo = usuarioActual(); if (yo && user.id === yo.id) return;`

### Qué cambié yo y por qué

Después de probar lo que hizo el agente corregí:

- **Tarjetas del buscador:** al hacerlas clicables enteras se veían más finas, así que recuperaron su altura.
- **Subastas del perfil público:** les quité los bordes para que se vieran igual que en el perfil propio.
- **Espacio y centrado:** se separó el bloque de subastas activas de las publicaciones y se centraron las imágenes de las tarjetas, que quedaban hacia la izquierda.

### Orientación a objetos en las clases modificadas

En `js/vistas/usuarioPublico.js` y `js/vistas/perfil.js` (funciones exportadas, no clases, pero usan patrones OO):

- **Encapsulación / estado interno**: Variables locales `usuarios`, `misPublicaciones`, `misSubastasActivas`, `contadorPublicaciones` que no escapan del scope de la función vista.
- **Closures**: Los event handlers (`btnVer.addEventListener`, `listaSubastas.addEventListener`, `handlePujar`) capturan variables del ámbito léxico (`usuario`, `userId`, `tarjetaSubasta`, `dialogoTarjeta`, `actualizar`, `usuarioActual`).
- **Inyección de dependencias**: La vista recibe `contexto` con `ir`, `haySesion`, `contenedor` (patrón contexto/strategy).
- **Composición sobre herencia**: Reutiliza `pintarSubastas`, `pintarTarjeta`, `crearResumen` de `ui.js` y `limpiarSubastasExpiradas`, `actualizar`, `obtenerTodos` de `almacen.js` en lugar de extender clases.
- **Módulos ES**: `import`/`export` para organizar código en unidades cohesivas (`almacen.js`, `sesion.js`, `ui.js`, `router.js`).
- **Programación asíncrona declarativa**: `async/await`, `Promise.all` para cargas paralelas, `try/catch` para manejo de errores.

En estas vistas no he creado clases: son funciones. Lo que comparten con la orientación a objetos es que cada una guarda su propio estado y no lo deja accesible desde fuera, pero con closures en lugar de campos de una clase.