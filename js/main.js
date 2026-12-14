import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    borrar,
    obtenerTexto,
    guardarCookie,
    leerCookie,
    guardarSesion,
    leerSesion,
    borrarSesion,
} from './almacen.js';
import {
    validarUsuario,
    validarEmail,
    validarPassword,
    validarRepetirPassword,
    validarFechaNacimiento,
    validarCondiciones,
    validarNombre,
    validarTelefono,
    validarMotivo,
    validarMensaje,
} from './validacion.js';
import {
    marcarNavegacionActiva,
    renderListadoRutinas,
    renderDetalleRutina,
    renderBiblioteca,
    renderEstado,
    mostrarError,
    renderSesion,
    renderUsuarios,
    renderMensajes,
} from './ui.js';
import { Enrutador } from './enrutador.js';

// HITO 3 · Sesión simulada

function actualizarCabecera() {
    renderSesion(leerSesion());
}
actualizarCabecera();

// En la shell SPA el enrutador manda; en las páginas antiguas aún sin
// migrar vale null y el comportamiento anterior se conserva.
let enrutador = null;

document.addEventListener('click', (e) => {
    if (!e.target.closest('#btn-cerrar-sesion')) return;

    borrarSesion();
    document.dispatchEvent(new CustomEvent('sesion-cambiada'));
    enrutador?.tomarRutaPendiente();
    actualizarCabecera();
    enrutador?.navegar('/', { replace: true });
});

// HITO 1 + 3

const contenedorListado = document.querySelector('#rutinas-list');
const templateTarjeta = document.querySelector('#rutina-card-template');
const contadorListado = document.querySelector('#rutinas-count');
const inputBuscar = document.querySelector('#search-routine');
const selectCategoria = document.querySelector('#workout-type');
const selectNivel = document.querySelector('#workout-level');
const selectOrden = document.querySelector('#workout-sort');

function rellenarCategorias(categorias) {
    if (!selectCategoria || selectCategoria.dataset.relleno === '1') return;

    categorias.forEach((cat) => {
        const opcion = document.createElement('option');
        opcion.value = cat.id;
        opcion.textContent = cat.nombre;
        selectCategoria.append(opcion);
    });
    selectCategoria.dataset.relleno = '1';
}

async function cargarRutinas(esVigente = () => true) {
    renderEstado(contenedorListado, 'Cargando rutinas…');

    const parametros = new URLSearchParams();
    if (inputBuscar && inputBuscar.value.trim()) parametros.set('q', inputBuscar.value.trim());
    if (selectCategoria && selectCategoria.value) parametros.set('categoriaId', selectCategoria.value);
    if (selectNivel && selectNivel.value) parametros.set('nivel', selectNivel.value);
    if (selectOrden && selectOrden.value) {
        parametros.set('_sort', selectOrden.value);
        parametros.set('_order', 'desc');
    }

    try {
        const [categorias, rutinas] = await Promise.all([
            obtenerTodos('categorias'),
            obtenerTodos('rutinas', parametros),
        ]);
        if (!esVigente()) return;
        rellenarCategorias(categorias);
        renderListadoRutinas(rutinas, categorias, contenedorListado, templateTarjeta, contadorListado);
    } catch (error) {
        if (!esVigente()) return;
        renderEstado(contenedorListado, `${error.message}. Comprueba que la API está en marcha (npm run api).`);
    }
}

const formFiltros = document.querySelector('[data-vista="comunidad"] .filters__form');

function iniciarComunidad(contexto) {
    if (!contenedorListado || !templateTarjeta) return () => {};

    const esVigente =
        typeof contexto?.esVigente === 'function' ? contexto.esVigente : () => true;
    let temporizador = null;
    let peticionId = 0;

    // m-02: cada petición captura su número; si llega otra búsqueda antes
    // de que responda la anterior, la vieja no pinta aunque siga vigente la vista.
    const alCargar = () => {
        peticionId += 1;
        const mia = peticionId;
        return cargarRutinas(() => esVigente() && mia === peticionId);
    };
    const alEscribir = () => {
        clearTimeout(temporizador);
        temporizador = setTimeout(alCargar, 300);
    };
    const alEnviar = (e) => e.preventDefault();

    inputBuscar?.addEventListener('input', alEscribir);
    [selectCategoria, selectNivel, selectOrden].forEach((select) => {
        select?.addEventListener('change', alCargar);
    });
    formFiltros?.addEventListener('submit', alEnviar);

    alCargar();

    return () => {
        peticionId += 1;
        clearTimeout(temporizador);
        inputBuscar?.removeEventListener('input', alEscribir);
        [selectCategoria, selectNivel, selectOrden].forEach((select) => {
            select?.removeEventListener('change', alCargar);
        });
        formFiltros?.removeEventListener('submit', alEnviar);
    };
}

const contenedorDetalle = document.querySelector('#detalle-rutina');

// Estado de la vista crear/editar (Bloque 4), declarado antes del router
// porque iniciarCrear puede correr ya en el arranque directo en crear-rutina.
let rutinaEditando = null;
let idEditando = null;
let crearBloqueado = false;

// Al entrar a #/login tras la guarda de sesión se avisa en el propio
// formulario; sin esa procedencia el aviso no se muestra.
function alEntrarLogin(contexto) {
    const aviso = document.querySelector('#error-login-form');
    if (!aviso) return;

    if (contexto?.avisoSesionRequerida) {
        aviso.textContent = 'Inicia sesión para continuar.';
    } else if (aviso.textContent === 'Inicia sesión para continuar.') {
        aviso.textContent = '';
    }
}

// HITO 4 · Enrutador SPA: solo actúa en la shell (index.html con vistas);
// en las páginas antiguas aún sin migrar el listado se inicia como antes.
if (document.querySelector('[data-vista="portada"]')) {
    enrutador = new Enrutador(
        [
            {
                ruta: '/',
                vista: 'portada',
                requiereSesion: false,
                titulo: 'Starlift · Entrena sin dudas',
            },
            {
                ruta: '/comunidad',
                vista: 'comunidad',
                requiereSesion: false,
                titulo: 'Rutinas de la comunidad · Starlift',
                iniciar: iniciarComunidad,
            },
            {
                ruta: '/rutina',
                vista: 'detalle',
                requiereSesion: false,
                titulo: 'Detalle de rutina · Starlift',
                iniciar: iniciarDetalle,
            },
            {
                ruta: '/rutina/:id',
                vista: 'detalle',
                requiereSesion: false,
                titulo: 'Detalle de rutina · Starlift',
                iniciar: iniciarDetalle,
            },
            {
                ruta: '/login',
                vista: 'login',
                requiereSesion: false,
                titulo: 'Acceso y Registro · Starlift',
                iniciar: alEntrarLogin,
            },
            {
                ruta: '/contacto',
                vista: 'contacto',
                requiereSesion: false,
                titulo: 'Soporte y Contacto · Starlift',
            },
            {
                ruta: '/crear-rutina',
                vista: 'crear-rutina',
                requiereSesion: true,
                titulo: 'Crear rutina · Starlift',
                iniciar: iniciarCrear,
            },
            {
                ruta: '/crear-rutina/:id',
                vista: 'crear-rutina',
                requiereSesion: true,
                titulo: 'Editar rutina · Starlift',
                iniciar: iniciarCrear,
            },
            {
                ruta: '/biblioteca',
                vista: 'biblioteca',
                requiereSesion: true,
                titulo: 'Biblioteca · Starlift',
                iniciar: iniciarBiblioteca,
            },
            { ruta: '/tracker', redirigeA: '/biblioteca', requiereSesion: true },
            {
                ruta: '/tracker/:id',
                vista: 'tracker',
                requiereSesion: true,
                titulo: 'Modo Tracker · Starlift',
                iniciar: iniciarTracker,
            },
        ],
        (ruta) => marcarNavegacionActiva(ruta),
    );
    enrutador.iniciar();
} else {
    marcarNavegacionActiva();
    iniciarComunidad();
}

// HITO 1 + 3 · Detalle de rutina: se pide al servidor solo la rutina pedida.
// Q5: sin id, con id inválido o inexistente se muestra «Rutina no encontrada»
// (nunca la primera rutina como fallback).

function iniciarDetalle(contexto) {
    if (!contenedorDetalle) return () => {};

    const enlaceEditar = document.querySelector('#detalle-editar');
    if (enlaceEditar) enlaceEditar.hidden = true;

    const enlaceEmpezarTracker = document.querySelector('#detalle-empezar-tracker');
    if (enlaceEmpezarTracker) enlaceEmpezarTracker.hidden = true;

    const btnGuardarBib = document.querySelector('#detalle-guardar');
    const estadoDetalle = document.querySelector('#detalle-estado');
    let rutinaActual = null;
    let guardadoDelUsuario = null;

    const pintarBtnGuardar = () => {
        if (btnGuardarBib) {
            btnGuardarBib.textContent = guardadoDelUsuario
                ? 'Quitar de Biblioteca'
                : 'Guardar en Biblioteca';
        }
    };

    const alPulsarGuardar = async () => {
        if (!rutinaActual || !btnGuardarBib) return;

        const sesionAhora = leerSesion();
        if (!sesionAhora) {
            enrutador?.navegar('/biblioteca');
            return;
        }

        if (estadoDetalle) estadoDetalle.textContent = '';
        btnGuardarBib.disabled = true;
        try {
            if (guardadoDelUsuario) {
                if (String(guardadoDelUsuario.usuarioId) !== String(sesionAhora.id)) return;
                await borrar('guardados', guardadoDelUsuario.id);
                if (!esVigente()) return;
                guardadoDelUsuario = null;
            } else {
                // M-02: re-consulta antes de crear para no duplicar el par si
                // la carga inicial falló o el par se creó en otra pestaña.
                const todosAhora = await obtenerTodos('guardados');
                if (!esVigente()) return;
                const existente = todosAhora.find(
                    (guardado) =>
                        String(guardado.usuarioId) === String(sesionAhora.id) &&
                        String(guardado.rutinaId) === String(rutinaActual.id),
                );
                if (existente) {
                    guardadoDelUsuario = existente;
                } else {
                    guardadoDelUsuario = await crear('guardados', {
                        usuarioId: sesionAhora.id,
                        rutinaId: rutinaActual.id,
                    });
                    if (!esVigente()) return;
                }
            }
            pintarBtnGuardar();
        } catch (error) {
            if (!esVigente()) return;
            if (estadoDetalle) {
                estadoDetalle.textContent = `No se pudo actualizar tu biblioteca: ${error.message}`;
            }
        } finally {
            if (esVigente()) btnGuardarBib.disabled = false;
        }
    };

    pintarBtnGuardar();
    if (estadoDetalle) estadoDetalle.textContent = '';
    btnGuardarBib?.addEventListener('click', alPulsarGuardar);
    // m-04: deshabilitado hasta tener la ficha (y, con sesión, el guardado
    // comprobado); sin sesión se habilita tras cargar para ir a la guarda.
    if (btnGuardarBib) btnGuardarBib.disabled = true;

    const limpiarDetalle = () => {
        btnGuardarBib?.removeEventListener('click', alPulsarGuardar);
    };

    const esVigente =
        typeof contexto?.esVigente === 'function' ? contexto.esVigente : () => true;
    const idTexto = contexto?.parametros?.id ?? null;

    if (contexto?.idInvalido || !idTexto) {
        renderDetalleRutina(null, [], []);
        return limpiarDetalle;
    }

    const idBuscado = Number(idTexto);

    // m-01: al entrar con id válido se vacía la ficha anterior antes de
    // pedir datos, sin pasar por renderDetalleRutina(null) («no encontrada»).
    ['#detalle-tag', '#detalle-autor', '#detalle-valoracion', '#detalle-descripcion', '#detalle-resumen', '#detalle-categoria-desc']
        .forEach((selector) => {
            const elemento = document.querySelector(selector);
            if (elemento) elemento.textContent = '';
        });
    document.querySelector('#detalle-ejercicios')?.replaceChildren();
    document.querySelector('#detalle-hermanas')?.replaceChildren();
    document.querySelector('#detalle-titulo').textContent = 'Cargando rutina...';

    (async () => {
        try {
            const categorias = await obtenerTodos('categorias');
            if (!esVigente()) return;

            const rutina = await obtenerPorId('rutinas', idBuscado);
            if (!esVigente()) return;

            let hermanas = [];
            if (rutina) {
                const filtroCategoria = new URLSearchParams({ categoriaId: rutina.categoriaId });
                hermanas = (await obtenerTodos('rutinas', filtroCategoria))
                    .filter((item) => item.id !== rutina.id);
                if (!esVigente()) return;
            }

            renderDetalleRutina(rutina, categorias, hermanas);

            // Editar solo si la rutina es del usuario con sesión (Bloque 4).
            const sesion = leerSesion();
            if (
                enlaceEditar &&
                sesion &&
                rutina?.creadorId !== undefined &&
                String(rutina.creadorId) === String(sesion.id)
            ) {
                enlaceEditar.href = `#/crear-rutina/${encodeURIComponent(rutina.id)}`;
                enlaceEditar.hidden = false;
            }

            rutinaActual = rutina;

            if (enlaceEmpezarTracker) {
                enlaceEmpezarTracker.href = `#/tracker/${encodeURIComponent(rutina.id)}`;
                enlaceEmpezarTracker.hidden = false;
            }

            if (sesion) {
                try {
                    const todosGuardados = await obtenerTodos('guardados');
                    if (!esVigente()) return;
                    guardadoDelUsuario =
                        todosGuardados.find(
                            (guardado) =>
                                String(guardado.usuarioId) === String(sesion.id) &&
                                String(guardado.rutinaId) === String(rutina.id),
                        ) || null;
                    pintarBtnGuardar();
                } catch {
                    if (!esVigente()) return;
                    guardadoDelUsuario = null;
                    pintarBtnGuardar();
                    if (estadoDetalle) {
                        estadoDetalle.textContent =
                            'No se pudo comprobar tu biblioteca. Recarga la vista para reintentar.';
                    }
                    return;
                }
                if (btnGuardarBib) btnGuardarBib.disabled = false;
            } else if (btnGuardarBib) {
                btnGuardarBib.disabled = false;
            }
        } catch (error) {
            if (!esVigente()) return;

            renderDetalleRutina(null, [], []);
            if (!/^Error 404 /.test(error.message)) {
                document.querySelector('#detalle-titulo').textContent = 'Error de conexión';
                document.querySelector('#detalle-descripcion').textContent =
                    'No se ha podido cargar la rutina. Comprueba que la API está en marcha (npm run api).';
            }
        }
    })();

    return limpiarDetalle;
}

// Página antigua aún sin migrar: el id llega por query (?id=) en vez de por ruta.
if (contenedorDetalle && !document.querySelector('[data-vista="portada"]')) {
    const idAntiguo = new URLSearchParams(window.location.search).get('id');
    iniciarDetalle({
        parametros: { id: idAntiguo },
        idInvalido: !idAntiguo || !/^\d+$/.test(idAntiguo) || Number(idAntiguo) === 0,
    });
}

// HITO 4 · Crear y editar rutina: ejercicios dinámicos desde una plantilla,
// validación por campo y guardado con creadorId tomado de la sesión (Q7/Q8).

function marcarErrorCrear(campo, mensaje) {
    const errorEl = campo.closest('.field')?.querySelector('.form-error');
    if (errorEl) errorEl.textContent = mensaje || '';
    if (mensaje) {
        campo.setAttribute('aria-invalid', 'true');
    } else {
        campo.removeAttribute('aria-invalid');
    }
}

function validarCampoEjercicioCrear(campo) {
    const texto = campo.value.trim();

    switch (campo.dataset.campo) {
        case 'nombre':
            return validarNombre(texto, { required: true, minLength: 2, maxLength: 60 });
        case 'series': {
            if (!texto) return 'Las series son obligatorias.';
            if (!/^\d+$/.test(texto)) return 'Introduce un número entero de series.';
            const numero = Number(texto);
            return numero >= 1 && numero <= 50 ? null : 'Entre 1 y 50 series.';
        }
        case 'reps':
            if (!texto) return 'Las repeticiones son obligatorias.';
            return texto.length > 20 ? 'Máximo 20 caracteres.' : null;
        case 'descanso':
            if (!texto) return 'El descanso es obligatorio.';
            return texto.length > 20 ? 'Máximo 20 caracteres.' : null;
        case 'nota':
            return texto.length > 300 ? 'Máximo 300 caracteres.' : null;
        default:
            return null;
    }
}

function renumerarEjerciciosCrear() {
    document.querySelectorAll('#ejercicios-container .exercise-block').forEach((bloque, indice) => {
        const campoNombre = bloque.querySelector('[data-campo="nombre"]');
        const tituloEjercicio = bloque.querySelector('.card__exercise-name');
        if (tituloEjercicio) {
            tituloEjercicio.textContent = `${indice + 1}. ${campoNombre?.value.trim() || 'Sin nombre'}`;
        }

        bloque.querySelectorAll('[data-campo]').forEach((campo) => {
            const id = `ej${indice + 1}-${campo.dataset.campo}`;
            campo.id = id;
            const etiqueta = bloque.querySelector(`[data-para="${campo.dataset.campo}"]`);
            if (etiqueta) etiqueta.htmlFor = id;
        });
    });
}

function actualizarResumenCrear() {
    const bloques = document.querySelectorAll('#ejercicios-container .exercise-block');
    let totalSeries = 0;
    bloques.forEach((bloque) => {
        const series = Number(bloque.querySelector('[data-campo="series"]')?.value);
        if (Number.isInteger(series)) totalSeries += series;
    });

    const duracion = document.querySelector('#routine-duration')?.value.trim() || 'sin duración';
    const resumen = document.querySelector('#crear-resumen');
    if (resumen) {
        resumen.textContent =
            `${bloques.length} ejercicio${bloques.length === 1 ? '' : 's'} · ${totalSeries} series · ${duracion}`;
    }
}

function añadirEjercicioCrear(datos = {}) {
    const contenedor = document.querySelector('#ejercicios-container');
    const template = document.querySelector('#ejercicio-template');
    if (!contenedor || !template) return;

    const bloque = template.content.cloneNode(true).querySelector('.exercise-block');
    if (!bloque) return;

    bloque.querySelector('[data-campo="nombre"]').value = datos.nombre ?? '';
    bloque.querySelector('[data-campo="series"]').value = datos.series ?? '';
    bloque.querySelector('[data-campo="reps"]').value = datos.reps ?? '';
    bloque.querySelector('[data-campo="descanso"]').value = datos.descanso ?? '';
    bloque.querySelector('[data-campo="nota"]').value = datos.notaTecnica ?? '';
    contenedor.append(bloque);
}

function recogerEjerciciosCrear() {
    const bloques = [...document.querySelectorAll('#ejercicios-container .exercise-block')];
    if (bloques.length === 0) {
        const estadoCrear = document.querySelector('#crear-estado');
        if (estadoCrear) estadoCrear.textContent = 'Añade al menos un ejercicio.';
        document.querySelector('#btn-anadir-ejercicio')?.focus();
        return null;
    }

    const ejercicios = [];
    let primeroInvalido = null;

    bloques.forEach((bloque) => {
        const datos = {};
        let valido = true;

        bloque.querySelectorAll('[data-campo]').forEach((campo) => {
            const error = validarCampoEjercicioCrear(campo);
            marcarErrorCrear(campo, error);
            if (error) {
                valido = false;
                primeroInvalido ??= campo;
                return;
            }

            if (campo.dataset.campo === 'series') datos.series = Number(campo.value.trim());
            else if (campo.dataset.campo === 'nota') datos.notaTecnica = campo.value.trim();
            else if (['nombre', 'reps', 'descanso'].includes(campo.dataset.campo)) {
                datos[campo.dataset.campo] = campo.value.trim();
            }
        });

        if (valido) ejercicios.push(datos);
    });

    if (primeroInvalido) {
        primeroInvalido.focus();
        return null;
    }

    return ejercicios;
}

function rellenarTiposCrear(categorias) {
    const selectTipo = document.querySelector('#routine-type');
    if (!selectTipo || selectTipo.dataset.relleno === '1') return;

    categorias.forEach((categoria) => {
        const opcion = document.createElement('option');
        opcion.value = categoria.id;
        opcion.textContent = categoria.nombre;
        selectTipo.append(opcion);
    });
    selectTipo.dataset.relleno = '1';
}

function iniciarCrear(contexto) {
    const form = document.querySelector('#form-crear-rutina');
    const contenedor = document.querySelector('#ejercicios-container');
    if (!form || !contenedor) return () => {};

    const esVigente =
        typeof contexto?.esVigente === 'function' ? contexto.esVigente : () => true;
    const sesion = leerSesion();
    const estadoCrear = document.querySelector('#crear-estado');
    const btnGuardar = document.querySelector('#crear-btn-guardar');
    const tituloCrear = document.querySelector('#create-heading');

    rutinaEditando = null;
    idEditando = null;
    crearBloqueado = false;
    estadoCrear.textContent = '';
    if (btnGuardar) {
        btnGuardar.disabled = false;
        btnGuardar.textContent = 'Guardar rutina';
    }
    if (tituloCrear) tituloCrear.textContent = 'Crear rutina';

    form.reset();
    contenedor.replaceChildren();

    // Reinicio completo: fuera errores y marcas de la entrada anterior.
    form.querySelectorAll('.form-error').forEach((errorEl) => {
        errorEl.textContent = '';
    });
    form.querySelectorAll('[aria-invalid="true"]').forEach((campo) => {
        campo.removeAttribute('aria-invalid');
    });
    form.querySelectorAll('[data-tocado]').forEach((campo) => {
        delete campo.dataset.tocado;
    });
    actualizarResumenCrear();

    // En edición no se puede guardar hasta superar la autorización (m-03).
    if (contexto?.parametros?.id) {
        crearBloqueado = true;
        if (btnGuardar) btnGuardar.disabled = true;
    }

    const alEscribirEjercicio = (e) => {
        const campo = e.target.closest('[data-campo]');
        if (campo) marcarErrorCrear(campo, validarCampoEjercicioCrear(campo));
        renumerarEjerciciosCrear();
        actualizarResumenCrear();
    };
    const alPulsarBloque = (e) => {
        const btnQuitar = e.target.closest('button[data-accion="quitar"]');
        if (!btnQuitar) return;
        btnQuitar.closest('.exercise-block')?.remove();
        renumerarEjerciciosCrear();
        actualizarResumenCrear();
    };
    const alAnadir = () => {
        añadirEjercicioCrear();
        renumerarEjerciciosCrear();
        actualizarResumenCrear();
    };

    contenedor.addEventListener('input', alEscribirEjercicio);
    contenedor.addEventListener('click', alPulsarBloque);
    const btnAnadir = document.querySelector('#btn-anadir-ejercicio');
    btnAnadir?.addEventListener('click', alAnadir);

    const duracionCrear = document.querySelector('#routine-duration');
    duracionCrear?.addEventListener('input', actualizarResumenCrear);

    (async () => {
        let categorias;
        try {
            categorias = await obtenerTodos('categorias');
        } catch (error) {
            if (!esVigente()) return;
            estadoCrear.textContent =
                `No se pudieron cargar los tipos de entrenamiento: ${error.message}. Comprueba que la API está en marcha (npm run api).`;
            crearBloqueado = true;
            if (btnGuardar) btnGuardar.disabled = true;
            return;
        }
        if (!esVigente()) return;
        rellenarTiposCrear(categorias);

        if (!contexto?.parametros?.id) {
            añadirEjercicioCrear();
            renumerarEjerciciosCrear();
            actualizarResumenCrear();
            return;
        }

        if (contexto.idInvalido) {
            estadoCrear.textContent = 'La rutina indicada no es válida.';
            crearBloqueado = true;
            if (btnGuardar) btnGuardar.disabled = true;
            return;
        }

        let rutina;
        try {
            rutina = await obtenerPorId('rutinas', Number(contexto.parametros.id));
        } catch (error) {
            if (!esVigente()) return;
            estadoCrear.textContent = /^Error 404 /.test(error.message)
                ? 'La rutina que quieres editar no existe.'
                : `No se pudo cargar la rutina: ${error.message}`;
            crearBloqueado = true;
            if (btnGuardar) btnGuardar.disabled = true;
            return;
        }
        if (!esVigente()) return;

        if (!rutina) {
            estadoCrear.textContent = 'La rutina que quieres editar no existe.';
            crearBloqueado = true;
            if (btnGuardar) btnGuardar.disabled = true;
            return;
        }

        if (
            !sesion ||
            rutina.creadorId === undefined ||
            String(rutina.creadorId) !== String(sesion.id)
        ) {
            estadoCrear.textContent = 'Solo puedes editar tus propias rutinas.';
            crearBloqueado = true;
            if (btnGuardar) btnGuardar.disabled = true;
            return;
        }

        rutinaEditando = rutina;
        idEditando = Number(contexto.parametros.id);
        crearBloqueado = false;
        if (btnGuardar) btnGuardar.disabled = false;
        if (tituloCrear) tituloCrear.textContent = 'Editar rutina';
        if (btnGuardar) btnGuardar.textContent = 'Guardar cambios';

        document.querySelector('#routine-name').value = rutina.titulo ?? '';
        document.querySelector('#routine-desc').value = rutina.descripcion ?? '';
        document.querySelector('#routine-type').value = String(rutina.categoriaId ?? '');
        document.querySelector('#routine-level').value = rutina.nivel ?? '';
        document.querySelector('#routine-duration').value = rutina.duracion ?? '';

        contenedor.replaceChildren();
        (rutina.ejercicios || []).forEach((ejercicio) => añadirEjercicioCrear(ejercicio));
        if (contenedor.children.length === 0) añadirEjercicioCrear();
        renumerarEjerciciosCrear();
        actualizarResumenCrear();
    })();

    return () => {
        contenedor.removeEventListener('input', alEscribirEjercicio);
        contenedor.removeEventListener('click', alPulsarBloque);
        btnAnadir?.removeEventListener('click', alAnadir);
        duracionCrear?.removeEventListener('input', actualizarResumenCrear);
        rutinaEditando = null;
        idEditando = null;
        crearBloqueado = false;
    };
}

// HITO 4 · Biblioteca por sesión (Q7): creadas por creadorId y guardadas en
// la colección plana guardados {usuarioId, rutinaId}, siempre desde la sesión.

function iniciarBiblioteca(contexto) {
    const sesion = leerSesion();
    const raiz = document.querySelector('[data-vista="biblioteca"]');
    if (!sesion || !raiz) return () => {};

    const esVigente =
        typeof contexto?.esVigente === 'function' ? contexto.esVigente : () => true;
    const buscador = raiz.querySelector('#search-library');
    const origen = raiz.querySelector('#library-origin');
    const orden = raiz.querySelector('#sort-library');
    const formBiblioteca = raiz.querySelector('#form-biblioteca');
    const resultados = raiz.querySelector('#biblioteca-resultados');
    const estadoBib = raiz.querySelector('#biblioteca-estado');
    const seccionCreadas = raiz.querySelector('#bib-seccion-creadas');
    const seccionGuardadas = raiz.querySelector('#bib-seccion-guardadas');

    let creadas = [];
    let guardadas = [];
    let guardadosDelUsuario = [];

    // M-01/m-01: la vista entra vacía y cargando, sin restos de otra sesión.
    if (estadoBib) estadoBib.textContent = '';
    if (buscador) buscador.value = '';
    if (origen) origen.value = 'all';
    if (orden) orden.value = 'recent';
    const contadorBibInicial = raiz.querySelector('#biblioteca-count');
    if (contadorBibInicial) contadorBibInicial.textContent = 'Cargando tu biblioteca…';
    renderEstado(raiz.querySelector('#biblioteca-creadas-list'), 'Cargando tu biblioteca…');
    renderEstado(raiz.querySelector('#biblioteca-guardadas-list'), 'Cargando tu biblioteca…');
    if (seccionCreadas) seccionCreadas.hidden = false;
    if (seccionGuardadas) seccionGuardadas.hidden = false;

    const actualizarContadoresBib = () => {
        const opciones = origen?.options;
        if (opciones?.length >= 3) {
            opciones[0].textContent = `Todas (${creadas.length + guardadas.length})`;
            opciones[1].textContent = `Mis rutinas (${creadas.length})`;
            opciones[2].textContent = `Guardadas (${guardadas.length})`;
        }
        const contador = raiz.querySelector('#biblioteca-count');
        if (contador) {
            const total = creadas.length + guardadas.length;
            contador.textContent =
                `${total} ${total === 1 ? 'rutina en tu biblioteca' : 'rutinas en tu biblioteca'}`;
        }
    };

    const aplicarFiltrosBib = () => {
        const texto = buscador?.value.trim().toLowerCase() || '';
        const filtrar = (items) =>
            items.filter(
                (item) =>
                    !texto ||
                    `${item.titulo} ${item.descripcion} ${item.meta}`.toLowerCase().includes(texto),
            );
        const ordenar = (items) => {
            const copia = [...items];
            return orden?.value === 'name'
                ? copia.sort((a, b) => a.titulo.localeCompare(b.titulo))
                : copia.sort((a, b) => b.orden - a.orden);
        };

        const creadasVisibles = ordenar(filtrar(creadas));
        const guardadasVisibles = ordenar(filtrar(guardadas));

        renderBiblioteca({
            creadas: creadasVisibles,
            guardadas: guardadasVisibles,
        });

        const totalVisibles =
            (origen?.value === 'community' ? 0 : creadasVisibles.length) +
            (origen?.value === 'mine' ? 0 : guardadasVisibles.length);
        const contadorBib = raiz.querySelector('#biblioteca-count');
        if (contadorBib) {
            contadorBib.textContent =
                `${totalVisibles} ${totalVisibles === 1 ? 'rutina en tu biblioteca' : 'rutinas en tu biblioteca'}`;
        }

        if (seccionCreadas) seccionCreadas.hidden = origen?.value === 'community';
        if (seccionGuardadas) seccionGuardadas.hidden = origen?.value === 'mine';
    };

    const alCambiarFiltrosBib = () => aplicarFiltrosBib();
    const alEnviarBib = (e) => e.preventDefault();
    const alPulsarQuitarBib = async (e) => {
        const btnQuitar = e.target.closest('button[data-accion="quitar"]');
        if (!btnQuitar) return;

        const registro = guardadosDelUsuario.find(
            (g) => String(g.id) === String(btnQuitar.dataset.guardadoId),
        );
        const sesionAhora = leerSesion();
        if (
            !sesionAhora ||
            !registro ||
            String(registro.usuarioId) !== String(sesionAhora.id)
        ) {
            return;
        }

        if (estadoBib) estadoBib.textContent = '';
        btnQuitar.disabled = true;
        try {
            await borrar('guardados', registro.id);
            if (!esVigente()) return;
            guardadosDelUsuario = guardadosDelUsuario.filter(
                (g) => String(g.id) !== String(registro.id),
            );
            guardadas = guardadas.filter(
                (item) => String(item.guardadoId) !== String(registro.id),
            );
            actualizarContadoresBib();
            aplicarFiltrosBib();
        } catch (error) {
            if (estadoBib) {
                estadoBib.textContent = `No se pudo quitar la rutina: ${error.message}`;
            }
            btnQuitar.disabled = false;
        }
    };

    buscador?.addEventListener('input', alCambiarFiltrosBib);
    origen?.addEventListener('change', alCambiarFiltrosBib);
    orden?.addEventListener('change', alCambiarFiltrosBib);
    formBiblioteca?.addEventListener('submit', alEnviarBib);
    resultados?.addEventListener('click', alPulsarQuitarBib);

    (async () => {
        try {
            const [categorias, rutinas, guardadosTodos] = await Promise.all([
                obtenerTodos('categorias'),
                obtenerTodos('rutinas'),
                obtenerTodos('guardados'),
            ]);
            if (!esVigente()) return;

            const metaDe = (rutina) => {
                const categoria = categorias.find(
                    (cat) => String(cat.id) === String(rutina.categoriaId),
                );
                return [categoria?.nombre || 'General', rutina.nivel || '', rutina.duracion || '']
                    .filter(Boolean)
                    .join(' · ');
            };

            creadas = rutinas
                .filter(
                    (rutina) =>
                        rutina.creadorId !== undefined &&
                        String(rutina.creadorId) === String(sesion.id),
                )
                .map((rutina) => ({
                    id: rutina.id,
                    titulo: rutina.titulo || '',
                    descripcion: rutina.descripcion || '',
                    meta: metaDe(rutina),
                    esMia: true,
                    guardadoId: null,
                    orden: Number(rutina.id) || 0,
                    sinRutina: false,
                }));

            const porId = new Map(rutinas.map((rutina) => [String(rutina.id), rutina]));
            guardadosDelUsuario = guardadosTodos.filter(
                (guardado) => String(guardado.usuarioId) === String(sesion.id),
            );

            guardadas = guardadosDelUsuario.map((guardado) => {
                const rutina = porId.get(String(guardado.rutinaId));
                if (!rutina) {
                    return {
                        id: guardado.rutinaId,
                        titulo: 'Rutina no disponible',
                        descripcion: '',
                        meta: 'Esta rutina ya no está en la biblioteca.',
                        esMia: false,
                        guardadoId: guardado.id,
                        orden: Number(guardado.id) || 0,
                        sinRutina: true,
                    };
                }

                return {
                    id: rutina.id,
                    titulo: rutina.titulo || '',
                    descripcion: rutina.descripcion || '',
                    meta: metaDe(rutina),
                    esMia:
                        rutina.creadorId !== undefined &&
                        String(rutina.creadorId) === String(sesion.id),
                    guardadoId: guardado.id,
                    orden: Number(guardado.id) || 0,
                    sinRutina: false,
                };
            });

            if (estadoBib) estadoBib.textContent = '';
            actualizarContadoresBib();
            aplicarFiltrosBib();
        } catch (error) {
            if (!esVigente()) return;
            renderEstado(
                raiz.querySelector('#biblioteca-creadas-list'),
                'No se pudo cargar tu biblioteca.',
            );
            renderEstado(
                raiz.querySelector('#biblioteca-guardadas-list'),
                'No se pudo cargar tu biblioteca.',
            );
            if (estadoBib) {
                estadoBib.textContent =
                    `No se pudo cargar tu biblioteca: ${error.message}. Comprueba que la API está en marcha (npm run api).`;
            }
        }
    })();

    return () => {
        buscador?.removeEventListener('input', alCambiarFiltrosBib);
        origen?.removeEventListener('change', alCambiarFiltrosBib);
        orden?.removeEventListener('change', alCambiarFiltrosBib);
        formBiblioteca?.removeEventListener('submit', alEnviarBib);
        resultados?.removeEventListener('click', alPulsarQuitarBib);

        // M-01: al salir no quedan datos de esta sesión en el DOM.
        creadas = [];
        guardadas = [];
        guardadosDelUsuario = [];
        if (estadoBib) estadoBib.textContent = '';
        raiz.querySelector('#biblioteca-creadas-list')?.replaceChildren();
        raiz.querySelector('#biblioteca-guardadas-list')?.replaceChildren();
        const contadorBib = raiz.querySelector('#biblioteca-count');
        if (contadorBib) contadorBib.textContent = '';
        if (buscador) buscador.value = '';
        if (origen) origen.value = 'all';
        if (orden) orden.value = 'recent';
    };
}

// HITO 4 · Modo Tracker: progreso y temporizador solo en memoria durante
// la visita (sin colecciones nuevas); al salir se para el intervalo.

function iniciarTracker(contexto) {
    const raiz = document.querySelector('[data-vista="tracker"]');
    if (!raiz) return () => {};

    const esVigente =
        typeof contexto?.esVigente === 'function' ? contexto.esVigente : () => true;
    const q = (selector) => raiz.querySelector(selector);
    const els = {
        badge: q('#tracker-badge'),
        rutina: q('#tracker-rutina'),
        estado: q('#tracker-estado'),
        ejercicioIndice: q('#tracker-ejercicio-indice'),
        ejercicio: q('#current-exercise'),
        notaAutor: q('#tracker-nota-autor'),
        nota: q('#tracker-nota'),
        serie: q('#tracker-serie'),
        reps: q('#tracker-reps'),
        descanso: q('#tracker-descanso'),
        carga: q('#tracker-carga'),
        completar: q('#tracker-completar'),
        timer: q('#tracker-timer'),
        progresoTexto: q('#tracker-progreso-texto'),
        progresoBarra: q('#tracker-progreso-barra'),
        meta: q('#tracker-meta'),
        tag: q('#tracker-tag'),
        iniciarPausar: q('#tracker-iniciar-pausar'),
        reiniciar: q('#tracker-reiniciar'),
        finalizar: q('#tracker-finalizar'),
    };

    let rutina = null;
    let ejercicioIdx = 0;
    let serieActual = 1;
    let completadas = 0;
    let totalSeries = 0;
    let segundos = 0;
    let intervalo = null;
    let finalizado = false;

    const formatearTiempo = (total) =>
        `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

    const pintarTimer = () => {
        if (els.timer) {
            els.timer.textContent = formatearTiempo(segundos);
            els.timer.setAttribute('datetime', `PT${segundos}S`);
        }
    };

    // Limpieza única de campos entre entradas/rutinas/usuarios (M-01/M-02):
    // ni la ficha anterior ni la carga tecleada se heredan en la SPA.
    const limpiarCamposTracker = () => {
        if (els.rutina) els.rutina.textContent = 'Cargando rutina…';
        if (els.ejercicioIndice) els.ejercicioIndice.textContent = '';
        if (els.ejercicio) els.ejercicio.textContent = '';
        if (els.notaAutor) els.notaAutor.textContent = 'Nota técnica';
        if (els.nota) els.nota.textContent = '';
        if (els.serie) els.serie.textContent = '';
        if (els.reps) els.reps.textContent = '';
        if (els.descanso) els.descanso.textContent = '';
        if (els.carga) {
            els.carga.value = '';
            marcarErrorCrear(els.carga, null);
        }
        if (els.progresoTexto) els.progresoTexto.textContent = '';
        if (els.progresoBarra) {
            els.progresoBarra.max = 0;
            els.progresoBarra.value = 0;
            els.progresoBarra.textContent = '';
        }
        if (els.meta) els.meta.textContent = '';
        if (els.tag) els.tag.textContent = '';
    };

    const pararTemporizador = () => {
        if (intervalo !== null) {
            clearInterval(intervalo);
            intervalo = null;
        }
        if (els.iniciarPausar) els.iniciarPausar.textContent = 'Iniciar temporizador';
    };

    const pintarTracker = () => {
        if (!rutina) return;

        const ejercicios = rutina.ejercicios || [];
        const ejercicio = ejercicios[ejercicioIdx];
        if (!ejercicio) return;

        if (els.rutina) els.rutina.textContent = rutina.titulo || '';
        if (els.ejercicioIndice) {
            els.ejercicioIndice.textContent = `Ejercicio ${ejercicioIdx + 1} de ${ejercicios.length}`;
        }
        if (els.ejercicio) els.ejercicio.textContent = ejercicio.nombre || '';
        if (els.notaAutor) {
            els.notaAutor.textContent = `Nota técnica fijada por ${rutina.creador || ''}`;
        }
        if (els.nota) els.nota.textContent = ejercicio.notaTecnica || 'Sin nota técnica.';
        if (els.serie) els.serie.textContent = `Serie ${serieActual} de ${ejercicio.series ?? 0}`;
        if (els.reps) els.reps.textContent = ejercicio.reps || '';
        if (els.descanso) els.descanso.textContent = ejercicio.descanso || '';
        if (els.progresoTexto) {
            els.progresoTexto.textContent = `${completadas} de ${totalSeries} series completadas`;
        }
        if (els.progresoBarra) {
            els.progresoBarra.max = totalSeries;
            els.progresoBarra.value = completadas;
            els.progresoBarra.textContent = `${completadas} de ${totalSeries}`;
        }
        if (els.meta) {
            els.meta.textContent =
                `Ejercicio ${ejercicioIdx + 1} de ${ejercicios.length} · Serie ${serieActual} de ${ejercicio.series ?? 0}`;
        }
        pintarTimer();
    };

    const deshabilitarControlesTracker = () => {
        [els.completar, els.iniciarPausar, els.reiniciar, els.finalizar].forEach((btn) => {
            if (btn) btn.disabled = true;
        });
        if (els.carga) els.carga.disabled = true;
    };

    const mostrarNoEncontradaTracker = (error) => {
        limpiarCamposTracker();
        if (els.badge) els.badge.hidden = true;
        if (els.rutina) els.rutina.textContent = 'Rutina no encontrada';
        if (els.ejercicio) els.ejercicio.textContent = 'Rutina no encontrada';
        if (els.estado) {
            els.estado.textContent =
                error && !/^Error 404 /.test(error.message)
                    ? `No se pudo cargar la rutina: ${error.message}`
                    : 'La rutina solicitada no existe o ha sido eliminada.';
        }
        deshabilitarControlesTracker();
    };

    const alCompletarSerie = () => {
        if (!rutina || finalizado) return;
        if (els.carga?.getAttribute('aria-invalid') === 'true') {
            els.carga.focus();
            return;
        }

        const ejercicios = rutina.ejercicios || [];
        const ejercicio = ejercicios[ejercicioIdx];
        if (!ejercicio) return;

        completadas += 1;
        if (serieActual < Number(ejercicio.series)) {
            serieActual += 1;
        } else if (ejercicioIdx < ejercicios.length - 1) {
            ejercicioIdx += 1;
            serieActual = 1;
        } else {
            finalizado = true;
            pararTemporizador();
            if (els.estado) els.estado.textContent = 'Entrenamiento completado. Buen trabajo.';
            if (els.completar) els.completar.disabled = true;
            if (els.iniciarPausar) els.iniciarPausar.disabled = true;
            if (els.reiniciar) els.reiniciar.disabled = true;
        }
        pintarTracker();
    };

    const alIniciarPausar = () => {
        if (!rutina || finalizado) return;
        if (intervalo !== null) {
            pararTemporizador();
            return;
        }
        intervalo = setInterval(() => {
            segundos += 1;
            pintarTimer();
        }, 1000);
        if (els.iniciarPausar) els.iniciarPausar.textContent = 'Pausar temporizador';
    };

    const alReiniciar = () => {
        if (!rutina || finalizado) return;
        pararTemporizador();
        segundos = 0;
        pintarTimer();
    };

    const alFinalizar = () => {
        pararTemporizador();
        enrutador?.navegar('/biblioteca');
    };

    // La carga es solo informativa en memoria (Q9): nunca se guarda; si es
    // inválida avisa y bloquea completar la serie hasta corregirla.
    const alCambiarCarga = () => {
        if (!els.carga) return;
        const texto = els.carga.value.trim();
        let mensaje = null;
        if (texto) {
            const numero = Number(texto);
            if (!Number.isFinite(numero) || numero < 0 || numero > 500) {
                mensaje = 'Introduce una carga entre 0 y 500 kg.';
            }
        }
        marcarErrorCrear(els.carga, mensaje);
    };

    els.completar?.addEventListener('click', alCompletarSerie);
    els.iniciarPausar?.addEventListener('click', alIniciarPausar);
    els.reiniciar?.addEventListener('click', alReiniciar);
    els.finalizar?.addEventListener('click', alFinalizar);
    els.carga?.addEventListener('input', alCambiarCarga);

    if (els.badge) els.badge.hidden = true;
    if (els.estado) els.estado.textContent = '';
    limpiarCamposTracker();
    deshabilitarControlesTracker();
    pintarTimer();

    (async () => {
        const idTexto = contexto?.parametros?.id ?? null;
        if (contexto?.idInvalido || !idTexto) {
            mostrarNoEncontradaTracker();
            return;
        }

        try {
            const [categorias, rutinaObtenida] = await Promise.all([
                obtenerTodos('categorias'),
                obtenerPorId('rutinas', Number(idTexto)),
            ]);
            if (!esVigente()) return;

            rutina = rutinaObtenida;
            const categoria = categorias.find(
                (cat) => String(cat.id) === String(rutina.categoriaId),
            );
            if (els.tag) {
                els.tag.textContent =
                    `${categoria?.nombre || 'General'} · ${rutina.nivel || ''}`.replace(/ · $/, '');
            }
            if (els.badge) els.badge.hidden = false;
            if (els.carga) els.carga.disabled = false;

            const ejercicios = rutina.ejercicios || [];
            totalSeries = ejercicios.reduce(
                (acc, ejercicio) => acc + (Number(ejercicio.series) || 0),
                0,
            );

            if (ejercicios.length === 0 || totalSeries === 0) {
                limpiarCamposTracker();
                if (els.badge) els.badge.hidden = true;
                if (els.rutina) els.rutina.textContent = rutina.titulo || '';
                if (els.ejercicio) els.ejercicio.textContent = 'Sin ejercicios';
                if (els.tag) {
                    els.tag.textContent =
                        `${categoria?.nombre || 'General'} · ${rutina.nivel || ''}`.replace(/ · $/, '');
                }
                if (els.estado) els.estado.textContent = 'Esta rutina no tiene ejercicios.';
                if (els.finalizar) els.finalizar.disabled = false;
                pintarTimer();
                return;
            }

            [els.completar, els.iniciarPausar, els.reiniciar, els.finalizar].forEach((btn) => {
                if (btn) btn.disabled = false;
            });
            pintarTracker();
        } catch (error) {
            if (!esVigente()) return;
            mostrarNoEncontradaTracker(error);
        }
    })();

    return () => {
        pararTemporizador();
        els.completar?.removeEventListener('click', alCompletarSerie);
        els.iniciarPausar?.removeEventListener('click', alIniciarPausar);
        els.reiniciar?.removeEventListener('click', alReiniciar);
        els.finalizar?.removeEventListener('click', alFinalizar);
        els.carga?.removeEventListener('input', alCambiarCarga);
    };
}

// HITO 2 · Conexión genérica de formularios

function conectarFormulario(form, camposYReglas, onValido) {
    const campos = camposYReglas.map(([campo]) => campo);

    camposYReglas.forEach(([campo, validar]) => {
        campo.dataset.pista = campo.getAttribute('aria-describedby') || '';

        const comprobar = () => {
            const error = validar(campo);
            mostrarError(campo, error);
            return !error;
        };

        campo.addEventListener('blur', () => {
            campo.dataset.tocado = '1';
            comprobar();
        });

        const eventoLive = campo.type === 'checkbox' || campo.tagName === 'SELECT' ? 'change' : 'input';
        campo.addEventListener(eventoLive, () => {
            if (campo.dataset.tocado) comprobar();
        });
    });

    const limpiarEstado = () => {
        campos.forEach((campo) => {
            delete campo.dataset.tocado;
            mostrarError(campo, null);
        });
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let primerInvalido = null;

        camposYReglas.forEach(([campo, validar]) => {
            campo.dataset.tocado = '1';
            const error = validar(campo);
            mostrarError(campo, error);
            if (error && !primerInvalido) primerInvalido = campo;
        });

        if (primerInvalido) {
            primerInvalido.focus();
            return;
        }

        onValido(limpiarEstado);
    });

    return limpiarEstado;
}

// HITO 2 + 3 · Acceso, registro y gestión de usuarios (vista #/login)

const formRegistro = document.querySelector('#form-registro');
const formLogin = document.querySelector('#form-login');

if (formRegistro && formLogin) {
    const radiosModo = document.querySelectorAll('input[name="auth-mode"]');
    const tituloAuth = document.querySelector('#auth-heading');
    const subtituloAuth = document.querySelector('#auth-subtitle');

    const cambiarModoAuth = (modo) => {
        const esRegistro = modo === 'register';
        formLogin.hidden = esRegistro;
        formRegistro.hidden = !esRegistro;
        tituloAuth.textContent = esRegistro ? 'Crear cuenta' : 'Iniciar sesión';
        subtituloAuth.textContent = esRegistro
            ? 'Regístrate para acceder a la comunidad de Starlift.'
            : 'Accede a tus rutinas y continúa tu entrenamiento.';
    };

    radiosModo.forEach((radio) => {
        radio.addEventListener('change', () => cambiarModoAuth(radio.value));
    });

    const btnAbrirCondiciones = document.querySelector('#abrir-condiciones');
    const dialogCondiciones = document.querySelector('#dialog-condiciones');
    const btnCerrarCondiciones = document.querySelector('#cerrar-condiciones');

    if (btnAbrirCondiciones && dialogCondiciones) {
        btnAbrirCondiciones.addEventListener('click', (e) => {
            e.preventDefault();
            dialogCondiciones.showModal();
        });
        btnCerrarCondiciones.addEventListener('click', () => dialogCondiciones.close());
    }

    // Lógica de Iniciar Sesión (HITO 3: usuario + correo, sin contraseña;
    const loginUsuario = formLogin.querySelector('#login-usuario');
    const loginEmail = formLogin.querySelector('#login-email');
    const errorLogin = formLogin.querySelector('#error-login-form');

    conectarFormulario(
        formLogin,
        [
            [loginUsuario, (c) => validarUsuario(c.value, { required: c.required, minLength: c.minLength, maxLength: c.maxLength })],
            [loginEmail, (c) => validarEmail(c.value, { required: c.required })],
        ],
        async (limpiar) => {
            errorLogin.textContent = '';

            const parametros = new URLSearchParams();
            parametros.set('usuario', loginUsuario.value.trim());
            parametros.set('email', loginEmail.value.trim());

            let usuarios;
            try {
                usuarios = await obtenerTodos('usuarios', parametros);
            } catch {
                errorLogin.textContent = 'No se ha podido conectar con el servidor. Comprueba que la API está en marcha (npm run api).';
                return;
            }

            if (usuarios.length === 0) {
                errorLogin.textContent = 'Usuario o correo incorrectos: no hay ninguna cuenta que coincida.';
                return;
            }

            guardarSesion(usuarios[0]);
            actualizarCabecera();
            formLogin.reset();
            limpiar();
            document.dispatchEvent(new CustomEvent('sesion-cambiada'));

            // R2: si la guarda dejó una ruta interna pendiente, se vuelve a
            // ella y queda consumida; sin pendiente se permanece en #/login.
            // El destino sale de la tabla del router, nunca de la URL libre.
            const destinoPendiente = enrutador?.tomarRutaPendiente();
            if (destinoPendiente) enrutador.navegar(destinoPendiente, { replace: true });
        },
    );

    const idInput = formRegistro.querySelector('#reg-id');
    const usuario = formRegistro.querySelector('#reg-usuario');
    const email = formRegistro.querySelector('#reg-email');
    const pass = formRegistro.querySelector('#reg-password');
    const pass2 = formRegistro.querySelector('#reg-password-repeat');
    const regShowPass = formRegistro.querySelector('#reg-show-password');
    const grupoPassword = formRegistro.querySelector('#reg-password-group');
    const fecha = formRegistro.querySelector('#reg-fecha-nacimiento');
    const condiciones = formRegistro.querySelector('#reg-condiciones');
    const btnSubmit = formRegistro.querySelector('#reg-btn-submit');
    const btnCancelar = formRegistro.querySelector('#reg-btn-cancelar');
    const errorRegistro = formRegistro.querySelector('#error-reg-form');
    const listaUsuarios = document.querySelector('#usuarios-list');
    const contadorUsuarios = document.querySelector('#usuarios-count');
    const estadoUsuarios = document.querySelector('#usuarios-estado');

    fecha.max = new Date().toISOString().split('T')[0];

    regShowPass.addEventListener('change', () => {
        const tipo = regShowPass.checked ? 'text' : 'password';
        pass.type = tipo;
        pass2.type = tipo;
    });

    const entrarEdicion = () => {
        grupoPassword.hidden = true;
        pass.required = false;
        pass2.required = false;
        pass.value = '';
        pass2.value = '';
        btnSubmit.textContent = 'Guardar cambios';
        btnCancelar.hidden = false;
    };

    const salirEdicion = () => {
        idInput.value = '';
        grupoPassword.hidden = false;
        pass.required = true;
        pass2.required = true;
        btnSubmit.textContent = 'Registrarse';
        btnCancelar.hidden = true;
    };

    async function cargarUsuarios() {
        const haySesion = Boolean(leerSesion());
        try {
            renderUsuarios(await obtenerTodos('usuarios'), listaUsuarios, contadorUsuarios, haySesion);
            estadoUsuarios.textContent = '';
        } catch (error) {
            renderUsuarios([], listaUsuarios, contadorUsuarios, haySesion);
            estadoUsuarios.textContent = `${error.message}. Comprueba que la API está en marcha (npm run api).`;
        }
    }

    document.addEventListener('sesion-cambiada', cargarUsuarios);

    const limpiarRegistro = conectarFormulario(
        formRegistro,
        [
            [usuario, (c) => validarUsuario(c.value, { required: c.required, minLength: c.minLength, maxLength: c.maxLength })],
            [email, (c) => validarEmail(c.value, { required: c.required })],
            [pass, (c) => validarPassword(c.value, { required: c.required, minLength: c.minLength })],
            [pass2, (c) => validarRepetirPassword(c.value, pass.value, { required: c.required })],
            [fecha, (c) => validarFechaNacimiento(c.value, { required: c.required, min: c.min, max: c.max })],
            [condiciones, (c) => validarCondiciones(c.checked, { required: c.required })],
        ],
        async (limpiar) => {
            // No guardamos pass ni pass2 por seguridad
            const datos = {
                usuario: usuario.value.trim(),
                email: email.value.trim(),
                fechaNacimiento: fecha.value,
                condiciones: Boolean(condiciones.checked),
            };

            try {
                if (idInput.value) await actualizar('usuarios', idInput.value, datos);
                else await crear('usuarios', datos);
            } catch (error) {
                errorRegistro.textContent = `No se ha podido guardar el usuario: ${error.message}`;
                return;
            }

            errorRegistro.textContent = '';
            formRegistro.reset();
            pass.type = 'password';
            pass2.type = 'password';
            limpiar();
            salirEdicion();
            await cargarUsuarios();
        },
    );

    pass.addEventListener('input', () => {
        if (pass2.dataset.tocado) {
            mostrarError(pass2, validarRepetirPassword(pass2.value, pass.value, { required: pass2.required }));
        }
    });

    btnCancelar.addEventListener('click', () => {
        formRegistro.reset();
        pass.type = 'password';
        pass2.type = 'password';
        limpiarRegistro();
        salirEdicion();
    });

    listaUsuarios.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-accion]');
        if (!btn) return;

        if (!leerSesion()) {
            estadoUsuarios.textContent = 'Inicia sesión para editar o borrar usuarios.';
            return;
        }

        const { accion, id } = btn.dataset;
        if (accion === 'editar') {
            let user;
            try {
                user = await obtenerPorId('usuarios', id);
            } catch (error) {
                estadoUsuarios.textContent = `${error.message}. Comprueba que la API está en marcha (npm run api).`;
                return;
            }

            const radioRegistro = document.querySelector('input[name="auth-mode"][value="register"]');
            if (radioRegistro) radioRegistro.checked = true;
            cambiarModoAuth('register');

            limpiarRegistro();
            idInput.value = user.id;
            usuario.value = user.usuario;
            email.value = user.email;
            fecha.value = user.fechaNacimiento;
            condiciones.checked = Boolean(user.condiciones);
            entrarEdicion();
            usuario.focus();
        } else if (accion === 'borrar') {
            if (!window.confirm('¿Seguro que quieres borrar este usuario?')) return;
            try {
                await borrar('usuarios', id);
            } catch (error) {
                estadoUsuarios.textContent = `No se ha podido borrar el usuario: ${error.message}`;
                return;
            }
            if (idInput.value === id) {
                formRegistro.reset();
                limpiarRegistro();
                salirEdicion();
            }
            await cargarUsuarios();
        }
    });

    cargarUsuarios();
}

// HITO 2 + 3 · Soporte y contacto (vista #/contacto)

const formContacto = document.querySelector('#form-contacto');

if (formContacto) {
    const nombre = formContacto.querySelector('#contacto-nombre');
    const email = formContacto.querySelector('#contacto-email');
    const telefono = formContacto.querySelector('#contacto-telefono');
    const prefiereLlamada = formContacto.querySelector('#contacto-prefiere-llamada');
    const motivo = formContacto.querySelector('#contacto-motivo');
    const mensaje = formContacto.querySelector('#contacto-mensaje');
    const contadorChars = formContacto.querySelector('#contacto-contador');
    const listaMensajes = document.querySelector('#mensajes-list');
    const contadorMensajes = document.querySelector('#mensajes-count');
    const estadoMensajes = document.querySelector('#mensajes-estado');
    const ayudaTexto = document.querySelector('#ayuda-texto');

    const actualizarContador = () => {
        contadorChars.textContent = `${mensaje.value.length} / ${mensaje.maxLength} caracteres (mínimo ${mensaje.minLength})`;
    };

    const cookieGuardada = leerCookie('starlift_contacto');
    if (cookieGuardada) {
        nombre.value = cookieGuardada.nombre || '';
        email.value = cookieGuardada.email || '';
    }
    actualizarContador();

    async function cargarMensajes() {
        try {
            renderMensajes(await obtenerTodos('mensajes'), listaMensajes, contadorMensajes);
            estadoMensajes.textContent = '';
        } catch (error) {
            renderMensajes([], listaMensajes, contadorMensajes);
            estadoMensajes.textContent = `${error.message}. Comprueba que la API está en marcha (npm run api).`;
        }
    }

    async function cargarAyuda() {
        if (!ayudaTexto) return;
        try {
            ayudaTexto.textContent = await obtenerTexto('ayuda.txt');
        } catch {
            ayudaTexto.textContent = 'No se ha podido cargar la ayuda.';
        }
    }

    cargarMensajes();
    cargarAyuda();

    conectarFormulario(
        formContacto,
        [
            [nombre, (c) => validarNombre(c.value, { required: c.required, minLength: c.minLength, maxLength: c.maxLength })],
            [email, (c) => validarEmail(c.value, { required: c.required })],
            [telefono, (c) => validarTelefono(c.value, { required: c.required })],
            [motivo, (c) => validarMotivo(c.value, { required: c.required })],
            [mensaje, (c) => validarMensaje(c.value, { required: c.required, minLength: c.minLength, maxLength: c.maxLength })],
        ],
        async (limpiar) => {
            const dato = {
                nombre: nombre.value.trim(),
                email: email.value.trim(),
                telefono: telefono.value.trim(),
                prefiereLlamada: Boolean(prefiereLlamada.checked),
                motivo: motivo.value,
                motivoTexto: motivo.options[motivo.selectedIndex].text,
                mensaje: mensaje.value.trim(),
                fechaEnvio: new Date().toISOString().split('T')[0],
            };

            try {
                await crear('mensajes', dato);
            } catch (error) {
                // Si falla, se conserva lo escrito y se avisa al usuario
                estadoMensajes.textContent = `No se ha podido enviar el mensaje: ${error.message}`;
                return;
            }

            estadoMensajes.textContent = '';
            guardarCookie('starlift_contacto', { nombre: dato.nombre, email: dato.email }, 30);

            formContacto.reset();
            telefono.required = false;
            limpiar();
            actualizarContador();
            await cargarMensajes();
        },
    );

    mensaje.addEventListener('input', actualizarContador);

    prefiereLlamada.addEventListener('change', () => {
        telefono.required = prefiereLlamada.checked;
        if (telefono.dataset.tocado || prefiereLlamada.checked) {
            telefono.dataset.tocado = '1';
            mostrarError(telefono, validarTelefono(telefono.value, { required: telefono.required }));
        }
    });

    email.addEventListener('change', () => {
        const correo = email.value.trim();
        if (validarEmail(correo, { required: true })) return;

        const previa = leerCookie('starlift_contacto');
        const nombreGuardado = nombre.value.trim() || previa?.nombre || '';
        guardarCookie('starlift_contacto', { nombre: nombreGuardado, email: correo }, 30);
    });

    listaMensajes.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-accion="borrar"]');
        if (!btn) return;
        if (!window.confirm('¿Seguro que quieres borrar este mensaje?')) return;

        try {
            await borrar('mensajes', btn.dataset.id);
        } catch (error) {
            estadoMensajes.textContent = `No se ha podido borrar el mensaje: ${error.message}`;
            return;
        }
        await cargarMensajes();
    });
}

// HITO 4 · Guardado de crear/editar rutina (se conecta una sola vez, como
// el resto de formularios; la vista se reinicia en cada entrada).
const formCrearRutina = document.querySelector('#form-crear-rutina');

if (formCrearRutina) {
    const nombreRutinaCrear = formCrearRutina.querySelector('#routine-name');
    const descripcionRutinaCrear = formCrearRutina.querySelector('#routine-desc');
    const tipoRutinaCrear = formCrearRutina.querySelector('#routine-type');
    const nivelRutinaCrear = formCrearRutina.querySelector('#routine-level');
    const duracionRutinaCrear = formCrearRutina.querySelector('#routine-duration');
    const estadoCrearGuardado = document.querySelector('#crear-estado');

    conectarFormulario(
        formCrearRutina,
        [
            [nombreRutinaCrear, (c) => validarNombre(c.value, { required: true, minLength: 2, maxLength: 60 })],
            [
                descripcionRutinaCrear,
                (c) => {
                    const texto = c.value.trim();
                    if (!texto) return 'La descripción es obligatoria.';
                    return texto.length > 300 ? 'Máximo 300 caracteres.' : null;
                },
            ],
            [tipoRutinaCrear, (c) => (c.value ? null : 'Selecciona un tipo de entrenamiento.')],
            [nivelRutinaCrear, (c) => (c.value ? null : 'Selecciona un nivel.')],
            [
                duracionRutinaCrear,
                (c) => {
                    const texto = c.value.trim();
                    if (!texto) return 'La duración es obligatoria.';
                    return texto.length > 20 ? 'Máximo 20 caracteres.' : null;
                },
            ],
        ],
        async (limpiar) => {
            const sesion = leerSesion();
            if (!sesion) {
                if (estadoCrearGuardado) {
                    estadoCrearGuardado.textContent = 'Inicia sesión para guardar la rutina.';
                }
                return;
            }

            // M-01: la propiedad se revalida al guardar con la sesión recién
            // leída, y en modo bloqueado (error/no-dueño/cargando) no se
            // guarda nada, ni siquiera como alta nueva.
            if (rutinaEditando && String(rutinaEditando.creadorId) !== String(sesion.id)) {
                if (estadoCrearGuardado) {
                    estadoCrearGuardado.textContent = 'Solo puedes editar tus propias rutinas.';
                }
                return;
            }
            if (crearBloqueado) return;

            const ejercicios = recogerEjerciciosCrear();
            if (!ejercicios) return;

            // Q7: el creador se asigna aquí, desde la sesión, nunca desde
            // un input ni desde datos tecleados en el formulario.
            const datos = {
                titulo: nombreRutinaCrear.value.trim(),
                descripcion: descripcionRutinaCrear.value.trim(),
                categoriaId: tipoRutinaCrear.value,
                nivel: nivelRutinaCrear.value,
                duracion: duracionRutinaCrear.value.trim(),
                creador: `@${sesion.usuario}`,
                creadorId: sesion.id,
                valoracion: rutinaEditando?.valoracion ?? 0,
                totalValoraciones: rutinaEditando?.totalValoraciones ?? 0,
                guardados: rutinaEditando?.guardados ?? 0,
                actualizado: 'Hoy',
                ejercicios,
            };

            try {
                const guardada = rutinaEditando
                    ? await actualizar('rutinas', idEditando, datos)
                    : await crear('rutinas', datos);
                limpiar();
                const idDestino = guardada?.id ?? idEditando;
                if (idDestino !== undefined && idDestino !== null) {
                    enrutador?.navegar(`/rutina/${encodeURIComponent(idDestino)}`, { replace: true });
                }
            } catch (error) {
                if (estadoCrearGuardado) {
                    estadoCrearGuardado.textContent = `No se pudo guardar la rutina: ${error.message}`;
                }
            }
        },
    );
}
