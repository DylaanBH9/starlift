const URL_API = 'http://localhost:3000';

async function pedir(url, opciones) {
    const respuesta = await fetch(url, opciones);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al pedir ${url}`);
    }
    return respuesta;
}

export async function obtenerTodos(coleccion, parametros) {
    let url = `${URL_API}/${coleccion}`;
    if (parametros) url += `?${parametros.toString()}`;
    return (await pedir(url)).json();
}

export async function obtenerPorId(coleccion, id) {
    return (await pedir(`${URL_API}/${coleccion}/${id}`)).json();
}

export async function crear(coleccion, dato) {
    // id lo genera json-server
    const respuesta = await pedir(`${URL_API}/${coleccion}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dato),
    });
    return respuesta.json();
}

export async function actualizar(coleccion, id, dato) {
    const respuesta = await pedir(`${URL_API}/${coleccion}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dato),
    });
    return respuesta.json();
}

export async function borrar(coleccion, id) {
    await pedir(`${URL_API}/${coleccion}/${id}`, { method: 'DELETE' });
    return true;
}

export async function obtenerTexto(ruta) {
    return (await pedir(ruta)).text();
}


const CLAVE_SESION = 'starlift_sesion';

export function guardarSesion(usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

export function leerSesion() {
    try {
        return JSON.parse(sessionStorage.getItem(CLAVE_SESION));
    } catch {
        return null;
    }
}

export function borrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
}


export function guardarCookie(nombre, valor, dias = 30) {
    const msPorDia = 24 * 60 * 60 * 1000;
    const expira = new Date(Date.now() + dias * msPorDia).toUTCString();
    document.cookie = `${nombre}=${encodeURIComponent(JSON.stringify(valor))}; expires=${expira}; path=/; SameSite=Lax`;
}

export function leerCookie(nombre) {
    const encontrada = document.cookie
        .split('; ')
        .find((fila) => fila.startsWith(`${nombre}=`));
    if (!encontrada) return null;

    try {
        return JSON.parse(decodeURIComponent(encontrada.split('=')[1]));
    } catch {
        return null;
    }
}
