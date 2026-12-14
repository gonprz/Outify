const CLAVE_SESION = 'outify_usuario';

export function usuarioActual() {
    const raw = sessionStorage.getItem(CLAVE_SESION);
    return raw ? JSON.parse(raw) : null;
}

export function haySesion() {
    return usuarioActual() !== null;
}

export function iniciarSesion(usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
    return usuario;
}

export function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
}

export function renderSesion(contenedorId = 'zona-sesion') {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) {
        return;
    }

    contenedor.innerHTML = '';

    const usuario = usuarioActual();

    if (usuario) {
        const texto = document.createElement('span');
        texto.textContent = `Hola, ${usuario.nombre}`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'Cerrar sesión';
        btn.className = 'boton boton--sesion';
        btn.addEventListener('click', () => {
            cerrarSesion();
            renderSesion(contenedorId);
            window.location.hash = '#/login';
        });

        contenedor.appendChild(texto);
        contenedor.appendChild(btn);
    }
}
