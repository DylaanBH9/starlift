// Los enlaces del menú lateral antes vivían en datos.js. Ahora los datos de
// la app vienen del servidor (json-server), así que este listado estático de
// la interfaz se queda aquí, junto a quien lo usa.
const enlacesNavegacion = [
    { texto: 'Inicio', href: '' },
    { texto: 'Explorar', href: 'comunidad.html' },
    { texto: 'Crear Rutina', href: 'crear-rutina.html' },
    { texto: 'Biblioteca', href: 'biblioteca.html' },
    { texto: 'Mi Perfil', href: '' },
];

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
    renderNavegacion,
    renderListadoRutinas,
    renderDetalleRutina,
    renderEstado,
    mostrarError,
    renderSesion,
    renderUsuarios,
    renderMensajes,
} from './ui.js';

const contenedorNav = document.querySelector('#side-nav-list');
const rutaActual = window.location.pathname.split('/').pop() || 'index.html';
renderNavegacion(enlacesNavegacion, contenedorNav, rutaActual);
marcarNavegacionActiva();

// HITO 3 · Sesión simulada: la cabecera cambia al entrar o salir
// sin recargar la página

function actualizarCabecera() {
    renderSesion(leerSesion());
}
actualizarCabecera();

document.addEventListener('click', (e) => {
    if (!e.target.closest('#btn-cerrar-sesion')) return;

    borrarSesion();
    actualizarCabecera();
    // Las páginas que muestran datos según quién ha entrado se refrescan
    document.dispatchEvent(new CustomEvent('sesion-cambiada'));
});

// HITO 1 + 3 · Listado de rutinas de la comunidad. La búsqueda, el filtro y
// la ordenación los resuelve el servidor: viajan en la URL como parámetros
// (q, categoriaId, nivel, _sort, _order) y no en el cuerpo de la petición.

const contenedorListado = document.querySelector('#rutinas-list');
const templateTarjeta = document.querySelector('#rutina-card-template');
const contadorListado = document.querySelector('#rutinas-count');
const inputBuscar = document.querySelector('#search-routine');
const selectCategoria = document.querySelector('#workout-type');
const selectNivel = document.querySelector('#workout-level');
const selectOrden = document.querySelector('#workout-sort');

// El desplegable de categorías se rellena una sola vez, con las categorías
// que llegan del servidor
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

async function cargarRutinas() {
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
        rellenarCategorias(categorias);
        renderListadoRutinas(rutinas, categorias, contenedorListado, templateTarjeta, contadorListado);
    } catch (error) {
        renderEstado(contenedorListado, `${error.message}. Comprueba que la API está en marcha (npm run api).`);
    }
}

if (contenedorListado && templateTarjeta) {
    cargarRutinas();

    // La búsqueda actualiza el listado mientras escribes, con un pequeño
    // retardo para no lanzar una petición por cada tecla
    let temporizador = null;
    if (inputBuscar) {
        inputBuscar.addEventListener('input', () => {
            clearTimeout(temporizador);
            temporizador = setTimeout(cargarRutinas, 300);
        });
    }

    [selectCategoria, selectNivel, selectOrden].forEach((select) => {
        if (select) select.addEventListener('change', cargarRutinas);
    });
}

// HITO 1 + 3 · Detalle de rutina: se pide al servidor solo la rutina pedida

const contenedorDetalle = document.querySelector('#detalle-rutina');

if (contenedorDetalle) {
    (async () => {
        const params = new URLSearchParams(window.location.search);
        const idBuscado = Number(params.get('id'));

        try {
            const categorias = await obtenerTodos('categorias');

            let rutina = null;
            if (idBuscado) {
                rutina = await obtenerPorId('rutinas', idBuscado);
            } else {
                const todas = await obtenerTodos('rutinas');
                rutina = todas[0] || null;
            }

            let hermanas = [];
            if (rutina) {
                // Las "rutinas hermanas" se las pedimos al servidor filtrando
                // por categoría, y descartamos la propia en el navegador
                const filtroCategoria = new URLSearchParams({ categoriaId: rutina.categoriaId });
                hermanas = (await obtenerTodos('rutinas', filtroCategoria))
                    .filter((item) => item.id !== rutina.id);
            }

            renderDetalleRutina(rutina, categorias, hermanas);
        } catch {
            renderDetalleRutina(null, [], []);
            document.querySelector('#detalle-titulo').textContent = 'Error de conexión';
            document.querySelector('#detalle-descripcion').textContent =
                'No se ha podido cargar la rutina. Comprueba que la API está en marcha (npm run api).';
        }
    })();
}

// HITO 2 · Conexión genérica de formularios (sin cambios: la asincronía
// vive en los manejadores que se pasan como onValido, que ahora son async)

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

    // Modal de condiciones de uso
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
    // en una app real la contraseña se comprueba en el servidor)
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

            // Pedimos al servidor SOLO el usuario que coincide con el
            // nombre de usuario y el correo escritos: viajan en la URL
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

            // Si el servidor devuelve una lista vacía, el acceso falla
            if (usuarios.length === 0) {
                errorLogin.textContent = 'Usuario o correo incorrectos: no hay ninguna cuenta que coincida.';
                return;
            }

            guardarSesion(usuarios[0]);
            actualizarCabecera();
            formLogin.reset();
            limpiar();
            document.dispatchEvent(new CustomEvent('sesion-cambiada'));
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

    // Al editar no se pide la contraseña (nunca se guardó); al dar de alta
    // sí se valida, aunque tampoco se guarda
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

    // Todos los listados ahora se recargan desde el servidor tras cada cambio.
    // Sin sesión iniciada no se pueden editar ni borrar usuarios.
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

    // Al entrar o salir, los permisos de la vista cambian sin recargar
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
                // Si falla el guardado se conserva lo escrito y se avisa
                errorRegistro.textContent = `No se ha podido guardar el usuario: ${error.message}`;
                return;
            }

            // El formulario se vacía y la vista se actualiza SOLO si ha ido bien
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

        // Defensa en el manejador: sin sesión no se edita ni se borra
        // (los botones ya están ocultos, pero cualquiera podría lanzar el
        // evento desde la consola)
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

            // Cambia automáticamente a la pestaña de Registro para editar el perfil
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

    // Además del JSON de la API, cargamos un fichero de texto del proyecto
    // (ayuda.txt) y lo mostramos tal cual, con response.text()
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
