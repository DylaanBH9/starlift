const URL_API = 'http://localhost:3000';

// Modo estático (GitHub Pages): sin servidor Node, los datos salen de
// db.json y los cambios persisten en localStorage. En local manda
// json-server (npm run api); si la conexión falla, se cae a este modo.
const ES_LOCAL = typeof window !== 'undefined'
    && ['localhost', '127.0.0.1'].includes(window.location.hostname);
const CLAVE_DATOS = 'starlift_datos_v1';
let modoEstatico = !ES_LOCAL;
let promesaDatos = null;

async function pedir(url, opciones) {
    const respuesta = await fetch(url, opciones);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al pedir ${url}`);
    }
    return respuesta;
}

function esFalloDeConexion(error) {
    // pedir() lanza "Error <estado>..." ante un HTTP fallido; un fallo de
    // red llega como TypeError del propio fetch.
    return !(error instanceof Error && /^Error \d{3} /.test(error.message));
}

function clonar(valor) {
    return JSON.parse(JSON.stringify(valor));
}

async function cargarDatosEstaticos() {
    if (!promesaDatos) {
        promesaDatos = (async () => {
            try {
                const guardados = JSON.parse(localStorage.getItem(CLAVE_DATOS));
                if (guardados && typeof guardados === 'object') return guardados;
            } catch {
                // Sin copia previa válida: se lee el fichero publicado.
            }
            const datos = await (await pedir('db.json')).json();
            guardarDatosEstaticos(datos);
            return datos;
        })();
    }
    return promesaDatos;
}

function guardarDatosEstaticos(datos) {
    try {
        localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
    } catch {
        // Sin localStorage (modo privado) la copia vive solo en memoria.
    }
}

function filtrarDatos(lista, parametros) {
    let resultado = [...lista];
    if (parametros) {
        for (const [clave, valor] of parametros.entries()) {
            if (clave === 'q') {
                const texto = valor.toLowerCase();
                resultado = resultado.filter((item) =>
                    JSON.stringify(item).toLowerCase().includes(texto));
            } else if (clave === '_sort' || clave === '_order') {
                continue;
            } else {
                resultado = resultado.filter((item) => String(item[clave]) === valor);
            }
        }
        const campo = parametros.get('_sort');
        if (campo) {
            const direccion = parametros.get('_order') === 'desc' ? -1 : 1;
            resultado.sort((a, b) => {
                const va = a[campo];
                const vb = b[campo];
                const comparacion = typeof va === 'number' && typeof vb === 'number'
                    ? va - vb
                    : String(va).localeCompare(String(vb));
                return comparacion * direccion;
            });
        }
    }
    return clonar(resultado);
}

async function conDatos(operacionApi, operacionEstatica) {
    if (!modoEstatico) {
        try {
            return await operacionApi();
        } catch (error) {
            if (!esFalloDeConexion(error)) throw error;
            modoEstatico = true;
        }
    }
    return operacionEstatica(await cargarDatosEstaticos());
}

export async function obtenerTodos(coleccion, parametros) {
    return conDatos(
        async () => {
            let url = `${URL_API}/${coleccion}`;
            if (parametros) url += `?${parametros.toString()}`;
            return (await pedir(url)).json();
        },
        (datos) => filtrarDatos(datos[coleccion] || [], parametros),
    );
}

export async function obtenerPorId(coleccion, id) {
    return conDatos(
        async () => (await pedir(`${URL_API}/${coleccion}/${id}`)).json(),
        (datos) => {
            const item = (datos[coleccion] || []).find((it) => String(it.id) === String(id));
            if (!item) throw new Error(`Error 404 al pedir ${coleccion}/${id}`);
            return clonar(item);
        },
    );
}

export async function crear(coleccion, dato) {
    // En la API el id lo genera json-server; en estático, máximo + 1.
    return conDatos(
        async () => {
            const respuesta = await pedir(`${URL_API}/${coleccion}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dato),
            });
            return respuesta.json();
        },
        (datos) => {
            if (!Array.isArray(datos[coleccion])) datos[coleccion] = [];
            const ids = datos[coleccion].map((it) => Number(it.id)).filter(Number.isFinite);
            const nuevo = { ...dato, id: ids.length ? Math.max(...ids) + 1 : 1 };
            datos[coleccion].push(nuevo);
            guardarDatosEstaticos(datos);
            return clonar(nuevo);
        },
    );
}

export async function actualizar(coleccion, id, dato) {
    return conDatos(
        async () => {
            const respuesta = await pedir(`${URL_API}/${coleccion}/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dato),
            });
            return respuesta.json();
        },
        (datos) => {
            const item = (datos[coleccion] || []).find((it) => String(it.id) === String(id));
            if (!item) throw new Error(`Error 404 al actualizar ${coleccion}/${id}`);
            Object.assign(item, dato);
            guardarDatosEstaticos(datos);
            return clonar(item);
        },
    );
}

export async function borrar(coleccion, id) {
    return conDatos(
        async () => {
            await pedir(`${URL_API}/${coleccion}/${id}`, { method: 'DELETE' });
            return true;
        },
        (datos) => {
            const lista = datos[coleccion] || [];
            const indice = lista.findIndex((it) => String(it.id) === String(id));
            if (indice === -1) throw new Error(`Error 404 al borrar ${coleccion}/${id}`);
            lista.splice(indice, 1);
            guardarDatosEstaticos(datos);
            return true;
        },
    );
}

export async function obtenerTexto(ruta) {
    return (await pedir(ruta)).text();
}


const CLAVE_SESION = 'starlift_sesion';

export function guardarSesion(usuario) {
    // Q11 (Hito 4): solo se persiste lo imprescindible para la sesión
    // simulada, nunca la contraseña ni campos extra del formulario o la API.
    const sesionSegura = {
        id: usuario?.id,
        usuario: usuario?.usuario,
        email: usuario?.email,
    };
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesionSegura));
}

export function leerSesion() {
    try {
        const sesion = JSON.parse(sessionStorage.getItem(CLAVE_SESION));

        // Q11: cualquier dato roto, incompleto o con otra forma se trata
        // como «sin sesión» en vez de propagarse a quien la lea.
        if (!sesion || typeof sesion !== 'object' || Array.isArray(sesion)) return null;
        if (typeof sesion.usuario !== 'string' || !sesion.usuario.trim()) return null;
        if (typeof sesion.email !== 'string' || !sesion.email.trim()) return null;
        const idValido =
            (typeof sesion.id === 'number' && Number.isFinite(sesion.id)) ||
            (typeof sesion.id === 'string' && sesion.id.trim() !== '');
        if (!idValido) return null;

        return { id: sesion.id, usuario: sesion.usuario, email: sesion.email };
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
