# Órbita 3: **OUTIFY** en código

## Enlaces

| Qué | Enlace |
|---|---|
| App publicada | https://gonprz.github.io/Outify/ |
| Página de componentes | https://gonprz.github.io/Outify/componentes.html |
| Figma "Entrega Órbita 2" | https://www.figma.com/design/sV91qGglKWmJEgOTmBeQnE/Mockups?node-id=18-1623&t=9TqAnVJec13rMBVS-1 |

## Decisiones

### Sass
Uso la arquitectura ITCSS: `settings`, `tools`, `generic`, `elements`, `objects`, `components` y `utilities`, todo importado desde `main.scss` y compilado a `css/main.css` con `npm run build`. En `tools` están los puntos de corte y el mixin `from()`.

### Del sistema al código
Los colores, tamaños, espacios y tipografía son variables CSS en `settings/_vars.scss`. En algunos colores he cambiado la tonalidad respecto al diseño para mejorar el contraste, sin cambiar la paleta.

### Componentes
Las clases siguen BEM y cada componente tiene su archivo: botones, campos, buscador, cabecera, menú, subasta, publicación, mensaje, notificación, perfil y diálogo. Por ejemplo, `.boton` tiene la base común y `.boton--primario` o `.boton--peligro` solo cambian lo suyo. Todos se pueden ver con sus estados en `componentes.html`.

### Diseño adaptable
Primero móvil y, a partir de `64rem`, diseño de ordenador con menú lateral. Uso Grid para la estructura de la página y Flex dentro de los componentes. La lista de subastas destacadas tiene una container query: si es muy estrecha, cada subasta se pone en vertical.

### Modo oscuro
Cada color tiene sus dos valores con `light-dark()`. La app empieza siempre en claro y se cambia con el botón de la luna del perfil, que guarda la elección.

### Uso de IA
Uso de IA para consulta de dudas, revisión de código, busca de fallos, ayuda en el JavaScript y explicaciones para entender conceptos.

### Detalle Importante
Para que aparezcan las subastas en la columna derecha en el modo sobremesa hay que levantar el proyecto con "npm run api"
