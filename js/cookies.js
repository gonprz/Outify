// Funciones para trabajr con las cookies 

export function escribirCookie(nombre, valor, dias) {
    const caduca = new Date();
    caduca.setDate(caduca.getDate() + dias);

    document.cookie = `${nombre}=${encodeURIComponent(valor)}; expires=${caduca.toUTCString()}; path=/; SameSite=Lax`;
}

export function leerCookie(nombre){
    const partes = document.cookie.split("; ");

    for (const parte of partes) {
        const[clave, ...resto] = parte.split("=");
        if (clave === nombre) {
            return decodeURIComponent(resto.join("="));
        }
    }
    return null
}