import { leerSesion } from './almacen.js';

// Enrutador propio de la SPA (Hito 4): una sola clase que resuelve la ruta
// desde el hash (#/...), comprueba la sesión en las rutas protegidas y
// cambia de vista sin recargar. Cada vista se registra desde main.js con
// su función iniciar, que puede devolver una limpieza para al salir.
export class Enrutador {
    #rutas;
    #alMostrar;
    #vistaActiva = null;
    #rutaActual = null;
    #secuencia = 0;
    #limpiarVistaActiva = null;
    #rutaPendiente = null;
    #avisoSesion = false;

    constructor(rutas, alMostrar) {
        this.#rutas = rutas;
        this.#alMostrar = alMostrar;
    }

    iniciar() {
        this.#procesar();
        window.addEventListener('hashchange', () => this.#procesar());
    }

    navegar(rutaInterna, { replace = false } = {}) {
        if (!rutaInterna.startsWith('/')) return;

        const url = `#${rutaInterna}`;
        if (replace) {
            window.history.replaceState(null, '', url);
        } else {
            window.history.pushState(null, '', url);
        }
        this.#procesar();
    }

    // Destino interno que la guarda dejó pendiente; se consume una sola vez.
    tomarRutaPendiente() {
        const destino = this.#rutaPendiente;
        this.#rutaPendiente = null;
        return destino;
    }

    #procesar() {
        const hash = window.location.hash;

        // Las anclas normales no son rutas: solo lo es el hash que empieza por #/.
        if (hash && !hash.startsWith('#/')) {
            // El skip-link (#contenido) no debe secuestrar la ruta: se restaura
            // el fragmento de la vista activa para que una recarga la reabra.
            if (hash === '#contenido' && this.#rutaActual) {
                window.history.replaceState(null, '', `#${this.#rutaActual}`);
                return;
            }

            if (hash === '#caracteristicas' && this.#vistaActiva !== 'portada') {
                this.navegar('/');
                document.querySelector('#caracteristicas')?.scrollIntoView();
            }
            return;
        }

        const resolucion = this.#resolver(hash || '#/');
        if (!resolucion) {
            this.navegar('/', { replace: true });
            return;
        }

        const { entrada, parametros, consulta, idInvalido, ruta } = resolucion;

        // La guarda va antes de redirigir y de pintar: sin sesión se salta
        // cualquier destino intermedio (p. ej. #/tracker sin id va directo
        // al login guardando ya su destino final, #/biblioteca).
        if (entrada.requiereSesion && !this.#haySesion()) {
            this.#rutaPendiente = entrada.redirigeA ?? ruta;
            this.#avisoSesion = true;
            this.navegar('/login', { replace: true });
            return;
        }

        if (entrada.redirigeA) {
            this.navegar(entrada.redirigeA, { replace: true });
            return;
        }

        this.#mostrar(entrada, { parametros, consulta, idInvalido, ruta });
    }

    // Parte el path por / y casa cada trozo con el patrón de la entrada.
    // URLSearchParams solo se usa si la ruta trae query tras el hash.
    #resolver(hash) {
        const [ruta, query] = hash.slice(1).split('?');
        const consulta = query ? new URLSearchParams(query) : null;
        const segmentos = ruta.split('/').filter(Boolean);

        for (const entrada of this.#rutas) {
            const patron = entrada.ruta.split('/').filter(Boolean);
            if (patron.length !== segmentos.length) continue;

            const parametros = {};
            let coincide = true;
            let idInvalido = false;

            for (let indice = 0; indice < patron.length; indice += 1) {
                const trozo = patron[indice];
                const valor = segmentos[indice];

                if (!trozo.startsWith(':')) {
                    if (trozo !== valor) {
                        coincide = false;
                        break;
                    }
                    continue;
                }

                const nombre = trozo.slice(1);
                parametros[nombre] = valor;
                if (nombre === 'id' && (!/^\d+$/.test(valor) || Number(valor) === 0)) {
                    idInvalido = true;
                }
            }

            if (coincide) {
                return { entrada, parametros, consulta, idInvalido, ruta };
            }
        }

        return null;
    }

    #mostrar(entrada, contexto) {
        // Cada navegación invalida las cargas async de la vista anterior:
        // la init recibe esVigente() y lo comprueba tras cada await.
        const secuencia = ++this.#secuencia;
        contexto.esVigente = () => secuencia === this.#secuencia;

        if (this.#limpiarVistaActiva) {
            this.#limpiarVistaActiva();
            this.#limpiarVistaActiva = null;
        }

        this.#vistaActiva = entrada.vista;
        this.#rutaActual = contexto.ruta;

        document.querySelectorAll('[data-vista]').forEach((seccion) => {
            seccion.hidden = seccion.dataset.vista !== entrada.vista;
        });

        const seccion = document.querySelector(`[data-vista="${entrada.vista}"]`);
        if (!seccion) {
            this.navegar('/', { replace: true });
            return;
        }

        if (entrada.titulo) document.title = entrada.titulo;
        if (this.#alMostrar) this.#alMostrar(contexto.ruta);

        contexto.avisoSesionRequerida = this.#avisoSesion;
        const limpieza =
            typeof entrada.iniciar === 'function' ? entrada.iniciar(contexto) : null;
        this.#avisoSesion = false;
        this.#limpiarVistaActiva = typeof limpieza === 'function' ? limpieza : null;

        window.scrollTo(0, 0);
    }

    #haySesion() {
        const sesion = leerSesion();
        return Boolean(
            sesion && typeof sesion.usuario === 'string' && sesion.usuario.trim(),
        );
    }
}
