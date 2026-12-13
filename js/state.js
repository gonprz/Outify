// Estado compartido en memoria entre vistas de la SPA.
// Permite reutilizar datos ya cargados sin volver a pedirlo a la API.

export const state = {
    usuario: null,
    subastas: [],
    usuarios: [],
    cargando: false,
    error: null,
};

export function setUsuario(usuario) {
    state.usuario = usuario;
}

export function getUsuario() {
    return state.usuario;
}

export function haySesion() {
    return state.usuario !== null;
}

export function setSubastas(subastas) {
    state.subastas = subastas;
}

export function getSubastas() {
    return state.subastas;
}

export function setUsuarios(usuarios) {
    state.usuarios = usuarios;
}

export function getUsuarios() {
    return state.usuarios;
}

export function setCargando(valor) {
    state.cargando = valor;
}

export function setError(mensaje) {
    state.error = mensaje;
}

export function getError() {
    return state.error;
}
