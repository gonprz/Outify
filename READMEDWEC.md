# OUTIFY

Este proyecto usa módulos de JavaScript, así que para que todo funcione como debería debe abrirse usando live server.

## Backlog

| Prioridad | Pieza | Descripción | Estado |
| --- | --- | --- | --- |
| 1 | Lista de subastas del perfil | El botón de Gestión abre una ventana con todas las subastas del usuario, filtradas usando "idVendedor" | Hecho |
| 2 | Tarjeta de detalle | Al pulsar una subasta de la lista, esta abre su ficha con nombre, descripción y puja actual | Hecho |
| 3 | Menú de navegación | Footer con enlaces a todas las secciones | Hecho |
| 4 | Listado principal de subastas | Pantalla de subastas generada desde JS a partir de "datos.js", con vendedor y puja | Hecho |    
| 5 | Capa de datos | Módulo "almacen.js" con obtenerTodos, obtenerPorId, crear, actualizar y borrar sobre localStorage. El resto de la app solo accede a los datos a través de él | Hecho |
| 6 | Funciones de validación | Módulo "validacion.js": cada función recibe un valor y devuelve el mensaje de error o null | Hecho |
| 7 | Formulario de registro | Alta de usuarios con validación, que sirve también para editar. No guarda la contraseña | Hecho |
| 8 | Vista de usuarios | Lista de usuarios registrados con botones de editar y borrar (con confirmación) | Hecho |
| 9 | Formulario de contacto | Consulta con motivo propio de Outify, teléfono opcional, validación entre campos y contador de caracteres | Hecho |
| 10 | Mensajes enviados | Lista de mensajes de contacto guardados, con botón de borrar | A medias (se listan, pero en la SPA borrar no elimina el mensaje) |
| 11 | Cookie del contacto | Recordar nombre y correo del último envío con fecha de caducidad | Pendiente (la vista de la SPA no la usa) |
| 12 | Datos asíncronos con json-server | Sustituir datos.js y localStorage por db.json y almacen.js con fetch contra json-server | Hecho |
| 13 | Búsqueda, filtro y ordenación | Buscador de texto, filtro y ordenación en el servidor mediante parámetros URL en obtenerTodos | Hecho |
| 14 | Inicio de sesión simulado | Formulario de acceso con sessionStorage, zona de sesión en cabeceras y bloqueo de acciones sin sesión | Hecho |
| 15 | Enrutador de la SPA | Enrutador propio por hash, con parámetros y vista 404, sin recargar la página | Hecho |
| 16 | Vistas en un único index.html | Todas las pantallas se pintan con JavaScript dentro de "main#app" | Hecho |
| 17 | Rutas protegidas | Sin sesión, todo lleva al login salvo el propio login y el registro | Hecho |

## Mapa de pantallas

### Inicio ("index.html")

- Datos: logo de la aplicación y acceso a la página de buscador y notificaciones
- Entidades: no cuenta con ninguna por ahora
- Acciones: navegar a otras secciones con el menú y poder visualizar contenido subido por los demás usuarios
- Estado: maquetada, sin contenido dinámica

### Crear Subasta ("crearSubasta.html")

- Datos: formulario con nombre de la prenda, descripción, marca y dos campos para incluir el precio inicial y el precio de venta automática
- Entidades: "subastas"
- Acciones: publicar subastas subastas nuevas con todos sus detalles
- Estado: creada con HTML puro, falta de estilos

### Mensajes ("mensajeria.html")

- Datos: lista de conversaciones entre los usuarios
- Entidades: por definir
- Acciones: abrir conversaciones
- Estado: pendiente, solo menú de navegación

### Perfil ("perfil.html")

- Datos: nombre y foto del usuario, estadísticas y subastas activas
- Entidades: "usuarios" y "subastas"
- Acciones: Gestión abre la lista de subastas que tiene el usuario, al pulsar se abre una tarjeta con todos los detalles de la subasta, desde esta pantalla se puede acceder al regsitro de usuarios y a la pantalla de contacto
- Estado: todo hecho menos las publicaciones

### Crear

- Datos: formulario con descripción de la publicación, una barra de búsqueda para poder añadir música a la publicación
- Entidades: por definir
- Acciones: crear publicaciones con todos sus detalles 
- Estado: pendiente, solo menú de navegación

### Subastas

- Datos: lista de las subastas publicadas por los demás usuarios de la aplicación
- Entidades: "usuarios" y "subastas"
- Acciones: ver detalle de las subastas creadas por los demás usuarios y pujar por las prendas
- Estado: maquetada, sin contenido dinámico

### Registro ("registro.html")

- Datos: nombre de usuario, correo, contraseña, repetir contraseña, fecha de nacimiento y aceptación de condiciones
- Entidades: "usuarios"
- Acciones: crear una cuenta, ver la lista de usuarios registrados, editarlos con el mismo formulario y borrarlos con confirmación
- Estado: terminada (hito 2)

### Contacto ("contacto.html")

- Datos: nombre, correo, teléfono (opcional), preferencia de llamada, motivo y mensaje
- Entidades: "mensajes"
- Acciones: enviar una consulta, ver los mensajes enviados y borrarlos con confirmación
- Estado: terminada salvo la cookie (hito 2)

## Hito 2: formularios

### Qué se ha hecho

- **Capa de datos** ("html/js/almacen.js"): guarda y lee de localStorage con las cinco funciones pedidas, los datos se guardan con un id numérico autoincremental y siguen ahí al recargar la página, ninguna otra parte de la app toca localStorage directamente.
- **Validación** ("html/js/validacion.js"): un único módulo con todas las funciones, que usan los dos formularios. Cada una devuelve el texto del error o null.
- **Registro** ("html/js/registro.js"): el mismo formulario crea y edita (al editar aparece relleno y no pide contraseña, porque no se guarda). La contraseña se valida pero nunca se guarda: se quita antes de llamar a crear().
- **Contacto** ("html/js/contacto.js"): motivo con opciones propias de Outify, teléfono validado con expresión regular, contador de caracteres y mensajes guardados.

### Mapa de validación

Los límites marcados como "HTML" se leen del propio campo.

#### Registro

| Campo | Regla | Mensaje de error |
| --- | --- | --- |
| Nombre de usuario | Obligatorio | Este campo es obligatorio |
| Nombre de usuario | Mínimo 3 caracteres (HTML) | El nombre debe tener al menos 3 caracteres. |
| Nombre de usuario | Máximo 20 caracteres (HTML) | El nombre no puede tener más de 20 caracteres. |
| Correo | Obligatorio | Este campo es obligatorio |
| Correo | Formato de correo (expresión regular: algo, @, algo, punto, algo) | Introduce una dirección de correo válida |
| Contraseña | Obligatorio (al crear; al editar no se pide) | Este campo es obligatorio |
| Contraseña | Mínimo 8 caracteres | La contraseña tiene que tener mínimo 8 caracteres |
| Contraseña | Al menos una mayúscula | La contraseña tiene que tener una mayúscula al menos |
| Contraseña | Al menos un número | La contraseña debe tener un número al menos |
| Repetir contraseña | Obligatorio (al crear) | Este campo es obligatorio |
| Repetir contraseña | Igual que la contraseña | Las contraseñas no coinciden |
| Fecha de nacimiento | Obligatoria | Este campo es obligatorio |
| Fecha de nacimiento | No puede ser futura | La fecha de nacimiento no puede ser futura. |
| Fecha de nacimiento | Edad mínima 18 años (HTML, "data-edad-minima"). Se exige por las compras y pujas de la app | Debes tener al menos 18 años. |
| Condiciones | Casilla marcada | Debes aceptar las condiciones. |

#### Contacto

| Campo | Regla | Mensaje de error |
| --- | --- | --- |
| Nombre | Obligatorio | Este campo es obligatorio |
| Nombre | Entre 2 y 40 caracteres (HTML) | El nombre debe tener al menos 2 caracteres. / El nombre no puede tener más de 40 caracteres. |
| Correo | Obligatorio y con formato de correo (la misma regla que en el registro) | Este campo es obligatorio / Introduce una dirección de correo válida |
| Teléfono | Opcional. Si se rellena, 9 cifras que empiezan por 6, 7, 8 o 9, con prefijo +34 o 0034 opcional. Se aceptan espacios, puntos y guiones | Introduce un teléfono válido, por ejemplo 612 345 678 |
| Teléfono | Validación entre campos: obligatorio si se marca "Prefiero que me llaméis" | Si prefieres que te llamemos, el teléfono es obligatorio |
| Motivo | Hay que elegir una opción | Elige un motivo |
| Mensaje | Obligatorio | Este campo es obligatorio |
| Mensaje | Entre 20 y 500 caracteres (HTML), con contador | El mensaje debe tener al menos 20 caracteres. / El mensaje no puede tener más de 500 caracteres. |

### Qué falta

- **Cookie del formulario** (punto 11 del enunciado): no está hecha habría que guardar el nombre y el correo del último envío en una cookie con fecha de caducidad y rellenarlos al abrir la página.

### Qué me ha costado más

- **Entender qué pedía la práctica.** Me costó mucho entender bien qué se pedía en cada punto y cómo se relacionaban entre sí las partes (la capa de datos, la validación y los dos formularios).
- **Guardar los datos con localStorage.** No sabía cómo hacerlo. No sabía cómo guardar y leer datos en el navegador ni cómo organizarlos para que siguieran ahí al recargar la página.
- **La estructura de la validación.** Me costó ver cómo montar un solo archivo de validación que sirviera a los dos formularios y que cada formulario tuviera su propio archivo que lo use. Al principio pensaba en un archivo de validación por formulario.

## Hito 3: datos asíncronos y sesión simulada

### Qué se ha hecho

- **db.json**: fichero en la raíz con las colecciones `usuarios`, `subastas` y `mensajes`. json-server lo sirve en `http://localhost:3000` y crea las rutas automáticamente (`GET /usuarios`, `POST /subastas`, etc.).
- **almacen.js reescrito**: las cinco funciones (`obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar`) usan ahora `fetch` con `async/await` contra la API en lugar de `localStorage`. También se añadió `cargarTexto` para leer ficheros de texto plano con `response.text()`.
- **datos.js eliminado**: ya no se importa desde ningún módulo. `main.js` y `subastas.js` cargan los datos de forma asíncrona al iniciar.
- **registro.js y contacto.js adaptados**: todas las operaciones de datos son `async` con `try/catch`. Se añaden estados visibles de "cargando", error y lista vacía en pantalla (sin `alert`).
- **Búsqueda, filtro y ordenación**: en `subastas.js` hay un buscador de texto y dos selects vinculados (filtro y ordenación). Los criterios viajan en la URL mediante `URLSearchParams` (`q`, `_sort`, `_order`) y se resuelven en el servidor.
- **Inicio de sesión simulado**: `html/login.html`, `html/js/login.js` y `html/js/sesion.js`. El usuario se guarda en `sessionStorage`. Su nombre aparece en la cabecera con un botón de "Cerrar sesión". Sin sesión, no se pueden crear ni borrar usuarios ni mensajes.
- **Configuración**: se añadió el script `"api": "json-server --watch db.json"` a `package.json`, se creó `.vscode/settings.json` para ignorar `db.json` en Live Server y se documentó el arranque en el README.

### Ventajas e inconvenientes de los datos asíncronos

**Ventajas:**
- Los datos no están "duros" en el código: se pueden modificar en `db.json` sin tocar JavaScript y se ven al recargar.
- Varios usuarios (o pestañas) ven los mismos datos porque viven en el servidor, no solo en la memoria de una página.
- Se puede usar json-server para simular una API real sin montar un backend completo.

**Inconvenientes:**
- Todo es más lento: cada lectura o escritura espera la respuesta del servidor. Si json-server no está arrancado, la app no muestra nada.
- Hay que manejar errores de red (404, 500, servidor caído) que antes no existían con localStorage.
- El código se vuelve asíncrono: todas las funciones que acceden a datos deben ser `async` y quien las llama debe usar `await` o `.then()`.

**Qué tuve que cambiar en la app:**
Todas las funciones de `almacen.js` pasan a ser `async` y devuelven promesas. En `main.js`, `subastas.js`, `registro.js` y `contacto.js` cada llamada a `obtenerTodos`, `crear`, `actualizar` o `borrar` va dentro de una función `async` con `try/catch`, y se añaden mensajes de estado en pantalla para que el usuario sepa cuándo se está cargando o si falló algo.

### Por qué fetch con async/await y no otras opciones

Elegí `fetch` con `async/await` porque es la forma más limpia y moderna de escribir código asíncrono en JavaScript. Se lee como si fuera síncrono y evita el "infierno de los callbacks" o el encadenamiento largo de `.then()`.

**Alternativa descartada: XMLHttpRequest**
Está obsoleta, es más verbosa y requiere manejar estados manualmente (`onreadystatechange`, `readyState`, `status`).

**Alternativa descartada: fetch con .then()**
Funciona, pero encadenar varios `.then()` para hacer varias peticiones seguidas vuelve el código difícil de leer.

Ejemplo de cómo queda con `async/await` (de `html/js/almacen.js`):

```js
export async function crear(coleccion, dato) {
  const opciones = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  };
  return request(coleccion, undefined, opciones);
}
```

Y la función interna `request` que comprueba `response.ok` y lanza el error si algo falla:

```js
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
```

### Qué protege y qué no el inicio de sesión simulado

**Qué protege:**
- Oculta los botones de crear/editar/borrar si no hay sesión iniciada (el usuario ve que no puede hacer esas acciones).
- Guarda el nombre del usuario en `sessionStorage` para mostrarlo en la cabecera sin recargar la página.
- Valida que el nombre y el correo coincidan con un registro existente en el servidor antes de dejar entrar.

**Qué NO protege:**
- Ocultar un botón no impide nada: cualquiera puede abrir la consola del navegador y hacer una petición `POST` o `DELETE` directamente a `http://localhost:3000/usuarios` o `/mensajes` sin necesidad de sesión.
- `sessionStorage` se borra al cerrar la pestaña, no es un sistema de autenticación real.

**Qué haría falta en una app real:**
- Un servidor real que valide contraseñas (que nunca se envían en texto plano, sino hashadas).
- Tokens de autenticación (por ejemplo, JWT) enviados en cada petición para verificar quién es el usuario.
- Validación en el servidor de que el usuario tiene permiso para editar o borrar un recurso concreto (no confiar solo en el frontend).
- HTTPS para que los datos viajen cifrados.

### Petición real de la app vs fichero de texto

**Petición a la API (datos de la app):**

Al buscar subastas, por ejemplo, la app hace esto:

```js
obtenerTodos("subastas", { q: "zapatos", _sort: "pujaActual", _order: "desc" })
```

Esto genera una petición GET a:

```
GET http://localhost:3000/subastas?q=zapatos&_sort=pujaActual&_order=desc
```

- **Qué va en la URL:** los parámetros de búsqueda, filtro y ordenación (`q`, `_sort`, `_order`).
- **Qué va en el cuerpo:** nada (es una GET, no lleva body).
- **Formato de la respuesta:** JSON con un array de subastas, por ejemplo:
  ```json
  [
    { "id": 1, "nombre": "Rock Revival Broken Road", "marca": "Jaded London", "pujaActual": 125, "idVendedor": 1 },
    { "id": 7, "nombre": "Quad sole megalace mule", "marca": "Rick Owens", "pujaActual": 300, "idVendedor": 7 }
  ]
  ```

**Petición al fichero de texto (ayuda.txt):**

```js
cargarTexto("ayuda.txt")
```

Esto hace una petición GET a:

```
GET ayuda.txt
```

- **Qué va en la URL:** solo la ruta del fichero.
- **Qué va en el cuerpo:** nada.
- **Formato de la respuesta:** texto plano (`response.text()`), no JSON. Contiene el texto de ayuda de la aplicación.

En resumen: la API devuelve JSON estructurado que la app usa para pintar listas y tarjetas; el fichero de texto devuelve un string plano que se muestra tal cual en un `<div>`.

## Hito 4: SPA

### Qué hace ahora

Outify es una SPA: hay un único `index.html` y cada pantalla se pinta con JavaScript dentro de `<main id="app">`, sin recargar la página.

- **Enrutador propio** (`js/router.js`) basado en hash: según la ruta elige la vista, admite parámetros (`:id`) y tiene una vista 404.
- **La URL acompaña a la vista:** al recargar se mantiene la pantalla y funcionan los botones atrás y adelante.
- **Sesión:** se guarda en `sessionStorage`, así que sobrevive a una recarga. Sin sesión, todas las pantallas llevan al login salvo el login y el registro. Al cerrar sesión se vuelve al login.
- **Pantallas:** inicio con historias y publicaciones, buscador de usuarios, perfil propio y de otros, crear publicación, crear subasta, subastas con búsqueda, ordenación y pujas, mensajería, registro y contacto.

Para probarla: `npm install`, `npm run api` en una terminal y abrir `index.html` con Live Server.

### Mapa de rutas

| Ruta | Vista | Requiere sesión |
| --- | --- | --- |
| `#/` | Inicio | Sí |
| `#/login` | Inicio de sesión | No |
| `#/registro` | Registro y lista de usuarios (la lista solo con sesión) | No |
| `#/explorar` | Buscador de usuarios | Sí |
| `#/usuario/:id` | Perfil de otro usuario | Sí |
| `#/perfil` | Perfil propio | Sí |
| `#/crear` | Crear publicación | Sí |
| `#/subastas` | Subastas | Sí |
| `#/crear-subasta` | Crear subasta | Sí |
| `#/detalle/:id` | Detalle de una subasta | Sí |
| `#/mensajeria` | Mensajería | Sí |
| `#/contacto` | Contacto | Sí |
| Cualquier otra | Página no encontrada (404) | No |

### Qué falta o falla

- La mensajería muestra conversaciones en las que no participa el usuario que ha entrado.
- Una subasta que no existe (`#/detalle/999`) deja la pantalla en blanco.
- Algunos datos se pintan con `innerHTML`, lo que permite inyectar código.
