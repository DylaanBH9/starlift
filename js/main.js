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

const formFiltros = document.querySelector('.filters__form');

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
            { ruta: '/crear-rutina', vista: 'crear-rutina', requiereSesion: true },
            { ruta: '/crear-rutina/:id', vista: 'crear-rutina', requiereSesion: true },
            { ruta: '/biblioteca', vista: 'biblioteca', requiereSesion: true },
            { ruta: '/tracker', redirigeA: '/biblioteca', requiereSesion: true },
            { ruta: '/tracker/:id', vista: 'tracker', requiereSesion: true },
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

    const esVigente =
        typeof contexto?.esVigente === 'function' ? contexto.esVigente : () => true;
    const idTexto = contexto?.parametros?.id ?? null;

    if (contexto?.idInvalido || !idTexto) {
        renderDetalleRutina(null, [], []);
        return () => {};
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

    return () => {};
}

// Página antigua aún sin migrar: el id llega por query (?id=) en vez de por ruta.
if (contenedorDetalle && !document.querySelector('[data-vista="portada"]')) {
    const idAntiguo = new URLSearchParams(window.location.search).get('id');
    iniciarDetalle({
        parametros: { id: idAntiguo },
        idInvalido: !idAntiguo || !/^\d+$/.test(idAntiguo) || Number(idAntiguo) === 0,
    });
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

// HITO 2 + 3 · Acceso, registro y gestión de usuarios (login.html)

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

// HITO 2 + 3 · Soporte y contacto (contacto.html)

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
