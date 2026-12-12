# Proyecto Desarrollo de Interfaces

## Órbita 1

[Enlace a BRIEF.md](BRIEF.md)

## Órbita 2

[Enlace a Órbita 2](Orbita2.md)

## Órbita 3

[Enlace a Órbita 3](ORBITA3.md)

## Puesta en marcha del proyecto

La app lee y guarda los datos a través de un servidor local con **json-server** (archivo `db.json` en la raíz).

### Requisitos
Tener instalado [Node.js](https://nodejs.org/).

### Pasos

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Levantar la API en una terminal:
   ```bash
   npm run api
   ```
   Esto inicia json-server en `http://localhost:3000` y expone las rutas:
   - `/usuarios`
   - `/subastas`
   - `/mensajes`

3. Abrir la web en otra terminal o con Live Server:
   - Abre cualquiera de los archivos `.html` de la carpeta `html/` (por ejemplo `html/subastas.html`) en el navegador.
   - Si usas Live Server en VS Code, el archivo `db.json` está ignorado en los recargados automáticos (ver `.vscode/settings.json`).

### Estructura de datos (`db.json`)
- `usuarios`: listado de usuarios con `id`, `nombre`, `foto`, `correo`, `fechaNacimiento` y `condiciones`.
- `subastas`: listado de subastas con `id`, `nombre`, `descripcion`, `marca`, `pujaActual` e `idVendedor`.
- `mensajes`: mensajes de contacto (vacio por defecto).
