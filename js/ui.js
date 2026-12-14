export function marcarNavegacionActiva(ruta) {
    // En la SPA manda la ruta hash del enrutador; sin argumento (páginas
    // antiguas aún sin migrar) se conserva el comportamiento por pathname.
    // El detalle cuenta como comunidad: se llega desde el listado.
    const rutaActual = ruta ?? window.location.pathname.split('/').pop() ?? 'index.html';
    const esComunidad =
        rutaActual === '/comunidad' || rutaActual.startsWith('/rutina');
    const esCrear =
        rutaActual === '/crear-rutina' || rutaActual.startsWith('/crear-rutina/');
    const esBiblioteca = rutaActual === '/biblioteca';
    const esTracker =
        rutaActual === '/tracker' || rutaActual.startsWith('/tracker/');
    const enlaces = document.querySelectorAll('header nav a, .top-nav a');

    enlaces.forEach((enlace) => {
        const href = enlace.getAttribute('href');
        const activo =
            href === rutaActual ||
            href === `#${rutaActual}` ||
            (esComunidad && href === '#/comunidad') ||
            (esCrear && href === '#/crear-rutina') ||
            (esBiblioteca && href === '#/biblioteca') ||
            (esTracker && href === '#/tracker');

        if (activo) {
            enlace.setAttribute('aria-current', 'page');
        } else {
            enlace.removeAttribute('aria-current');
        }

        if (enlace.classList.contains('icon-button--link')) {
            enlace.classList.toggle('icon-button--active', activo);
        }
    });
}

// Estado visible para el usuario mientras llega la respuesta ("Cargando…")
// o cuando falla el servidor (el mensaje de error que lanza almacen.js)
export function renderEstado(contenedor, mensaje) {
    if (!contenedor) return;

    contenedor.replaceChildren();
    const li = document.createElement('li');
    li.className = 'card__meta';
    li.textContent = mensaje;
    contenedor.append(li);
}

export function renderListadoRutinas(rutinas, categorias, contenedor, template, contadorElemento) {
    if (!contenedor || !template) return;

    contenedor.replaceChildren();

    if (contadorElemento) {
        contadorElemento.textContent = `${rutinas.length} rutinas encontradas`;
    }

    if (rutinas.length === 0) {
        const li = document.createElement('li');
        li.className = 'card__meta';
        li.textContent = 'No hay rutinas que coincidan con tu búsqueda.';
        contenedor.append(li);
        return;
    }

    rutinas.forEach((rutina) => {
        const clon = template.content.cloneNode(true);
        const categoria = categorias.find((cat) => cat.id === rutina.categoriaId);
        const nombreCategoria = categoria ? categoria.nombre : 'General';

        clon.querySelector('.card__tag').textContent = `${nombreCategoria} · ${rutina.nivel} · ${rutina.duracion}`;
        clon.querySelector('.card__title').textContent = rutina.titulo;

        const listaEjercicios = clon.querySelector('.card__list');
        rutina.ejercicios.forEach((ejercicio) => {
            const li = document.createElement('li');
            li.textContent = ejercicio.nombre;
            listaEjercicios.append(li);
        });

        clon.querySelector('.card__author').textContent = `Creado por ${rutina.creador}`;
        clon.querySelector('.card__meta').textContent = `${rutina.valoracion}/5 (${rutina.totalValoraciones} valoraciones) · ${rutina.guardados} guardados`;

        const enlaceDetalle = clon.querySelector('.card__link');
        enlaceDetalle.href = `#/rutina/${encodeURIComponent(rutina.id)}`;

        contenedor.append(clon);
    });
}

export function renderDetalleRutina(rutina, categorias, rutinas = []) {
    const contenedor = document.querySelector('#detalle-rutina');
    if (!contenedor) return;

    if (!rutina) {
        document.querySelector('#detalle-titulo').textContent = 'Rutina no encontrada';
        document.querySelector('#detalle-descripcion').textContent = 'La rutina solicitada no existe o ha sido eliminada.';
        // Sin resto de la rutina anterior si se entra desde otra ficha (SPA).
        ['#detalle-tag', '#detalle-autor', '#detalle-valoracion', '#detalle-resumen', '#detalle-categoria-desc']
            .forEach((selector) => {
                const elemento = document.querySelector(selector);
                if (elemento) elemento.textContent = '';
            });
        document.querySelector('#detalle-ejercicios')?.replaceChildren();
        document.querySelector('#detalle-hermanas')?.replaceChildren();
        return;
    }

    const categoria = categorias.find((cat) => cat.id === rutina.categoriaId);
    const nombreCategoria = categoria ? categoria.nombre : 'General';
    const totalSeries = rutina.ejercicios.reduce((acc, ej) => acc + ej.series, 0);

    document.title = `${rutina.titulo} · StarLift`;
    document.querySelector('#detalle-tag').textContent = `${nombreCategoria} · ${rutina.nivel}`;
    document.querySelector('#detalle-titulo').textContent = rutina.titulo;
    document.querySelector('#detalle-autor').textContent = `Creado por ${rutina.creador} · Actualizado: ${rutina.actualizado}`;
    document.querySelector('#detalle-valoracion').textContent = `${rutina.valoracion}/5 · ${rutina.totalValoraciones} valoraciones · ${rutina.guardados} guardados`;
    document.querySelector('#detalle-descripcion').textContent = rutina.descripcion;

    document.querySelector('#detalle-resumen').textContent = `${rutina.ejercicios.length} ejercicios · ${totalSeries} series · ${rutina.duracion}`;
    document.querySelector('#detalle-categoria-desc').textContent = categoria ? categoria.descripcion : '';

    const listaEjercicios = document.querySelector('#detalle-ejercicios');
    listaEjercicios.replaceChildren();

    rutina.ejercicios.forEach((ejercicio, indice) => {
        const li = document.createElement('li');
        const article = document.createElement('article');
        article.className = 'card o-stack';

        const titulo = document.createElement('h3');
        titulo.className = 'card__title';
        titulo.textContent = `${indice + 1}. ${ejercicio.nombre}`;

        const meta = document.createElement('p');
        meta.className = 'card__meta';
        meta.textContent = `${ejercicio.series} series · ${ejercicio.reps} reps · Descanso: ${ejercicio.descanso}`;

        const nota = document.createElement('blockquote');
        nota.className = 'tracker-note';
        const textoNota = document.createElement('p');
        textoNota.textContent = `Nota técnica: ${ejercicio.notaTecnica}`;
        nota.append(textoNota);

        article.append(titulo, meta, nota);
        li.append(article);
        listaEjercicios.append(li);
    });

    const listaHermanas = document.querySelector('#detalle-hermanas');
    if (listaHermanas) {
        listaHermanas.replaceChildren();

        const rutinasHermanas = rutinas.filter(
            (item) => item.categoriaId === rutina.categoriaId && item.id !== rutina.id,
        );

        if (rutinasHermanas.length === 0) {
            const li = document.createElement('li');
            li.className = 'card__meta';
            li.textContent = 'No hay otras rutinas en esta categoría.';
            listaHermanas.append(li);
        } else {
            rutinasHermanas.forEach((hermana) => {
                const li = document.createElement('li');
                const enlace = document.createElement('a');
                enlace.href = `#/rutina/${encodeURIComponent(hermana.id)}`;
                enlace.className = 'card__action-link';
                enlace.textContent = `${hermana.titulo} · ${hermana.duracion}`;
                li.append(enlace);
                listaHermanas.append(li);
            });
        }
    }
}

export function renderBiblioteca({ creadas, guardadas }) {
    const plantilla = document.querySelector('#biblioteca-card-template');
    if (!plantilla) return;

    const pintarSeccion = (items, listaId, textoVacio) => {
        const contenedor = document.querySelector(listaId);
        if (!contenedor) return;

        contenedor.replaceChildren();

        if (items.length === 0) {
            const li = document.createElement('li');
            li.className = 'card__meta';
            li.textContent = textoVacio;
            contenedor.append(li);
            return;
        }

        items.forEach((item) => {
            const clon = plantilla.content.cloneNode(true);
            const el = (selector) => clon.querySelector(selector);

            el('.bib-titulo').textContent = item.titulo;
            el('.bib-meta').textContent = item.meta;
            el('.bib-desc').textContent = item.descripcion || '';

            const enlaceVer = el('.bib-ver');
            const enlaceEditar = el('.bib-editar');
            const enlaceEmpezar = el('.bib-empezar');
            const btnQuitar = el('.bib-quitar');

            if (item.sinRutina) {
                enlaceVer.hidden = true;
                enlaceEmpezar.hidden = true;
            } else {
                enlaceVer.href = `#/rutina/${encodeURIComponent(item.id)}`;
                enlaceEmpezar.href = `#/tracker/${encodeURIComponent(item.id)}`;
            }

            if (item.esMia) {
                enlaceEditar.href = `#/crear-rutina/${encodeURIComponent(item.id)}`;
                enlaceEditar.hidden = false;
            }

            const tieneGuardado = item.guardadoId !== undefined && item.guardadoId !== null;
            if (tieneGuardado) {
                btnQuitar.hidden = false;
                btnQuitar.dataset.guardadoId = String(item.guardadoId);
            }

            const notaQuitar = el('.bib-nota');
            if (notaQuitar) notaQuitar.hidden = !tieneGuardado;

            contenedor.append(clon);
        });
    };

    pintarSeccion(creadas, '#biblioteca-creadas-list', 'Aún no has creado ninguna rutina.');
    pintarSeccion(guardadas, '#biblioteca-guardadas-list', 'Todavía no has guardado ninguna rutina.');
}

export function mostrarError(campo, mensaje) {
    const idError = `error-${campo.id}`;
    const cajaError = document.getElementById(idError);
    const pista = campo.dataset.pista || '';

    if (mensaje) {
        campo.setAttribute('aria-invalid', 'true');
        campo.setAttribute('aria-describedby', [pista, idError].filter(Boolean).join(' '));
        if (cajaError) cajaError.textContent = mensaje;
    } else {
        campo.removeAttribute('aria-invalid');
        if (pista) campo.setAttribute('aria-describedby', pista);
        else campo.removeAttribute('aria-describedby');
        if (cajaError) cajaError.textContent = '';
    }
}

// Cabecera de sesión común a todas las páginas: si hay usuario logueado
// muestra su nombre y el botón para cerrar sesión; si no, el acceso
export function renderSesion(sesion) {
    const slot = document.querySelector('#session-slot');
    if (!slot) return;

    slot.replaceChildren();

    if (!sesion) {
        const enlace = document.createElement('a');
        enlace.href = document.querySelector('[data-vista="portada"]') ? '#/login' : 'login.html';
        enlace.className = 'button button--secondary';
        enlace.textContent = 'Iniciar sesión';
        slot.append(enlace);
        return;
    }

    const badge = document.createElement('a');
    badge.href = document.querySelector('[data-vista="portada"]') ? '#/biblioteca' : 'biblioteca.html';
    badge.className = 'user-badge';
    badge.textContent = `@${sesion.usuario}`;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'button button--secondary';
    boton.id = 'btn-cerrar-sesion';
    boton.textContent = 'Cerrar sesión';

    slot.append(badge, boton);
}

export function renderUsuarios(usuarios, contenedor, contador, puedeEditar) {
    if (!contenedor) return;
    contenedor.replaceChildren();
    if (contador) {
        contador.textContent = puedeEditar
            ? `${usuarios.length} usuarios registrados`
            : `${usuarios.length} usuarios registrados · inicia sesión para editar o borrar`;
    }

    if (usuarios.length === 0) {
        const li = document.createElement('li');
        li.className = 'card__meta';
        li.textContent = 'Todavía no hay usuarios registrados.';
        contenedor.append(li);
        return;
    }

    usuarios.forEach((user) => {
        const li = document.createElement('li');
        const article = document.createElement('article');
        article.className = 'card o-stack';

        const titulo = document.createElement('h3');
        titulo.className = 'card__title';
        titulo.textContent = `@${user.usuario}`;

        const info = document.createElement('p');
        info.className = 'card__meta';
        info.textContent = `${user.email} · Nacimiento: ${user.fechaNacimiento}`;

        article.append(titulo, info);

        // Los botones de editar y borrar solo se pintan con sesión iniciada.
        // (Ocultarlos en la interfaz no protege nada: cualquiera puede llamar
        // a la API directamente; en una app real lo comprobaría el servidor.)
        if (puedeEditar) {
            const acciones = document.createElement('p');
            acciones.className = 'o-cluster';

            const btnEditar = document.createElement('button');
            btnEditar.type = 'button';
            btnEditar.className = 'button button--secondary';
            btnEditar.dataset.accion = 'editar';
            btnEditar.dataset.id = user.id;
            btnEditar.textContent = 'Editar';

            const btnBorrar = document.createElement('button');
            btnBorrar.type = 'button';
            btnBorrar.className = 'button button--danger';
            btnBorrar.dataset.accion = 'borrar';
            btnBorrar.dataset.id = user.id;
            btnBorrar.textContent = 'Borrar';

            acciones.append(btnEditar, btnBorrar);
            article.append(acciones);
        }

        li.append(article);
        contenedor.append(li);
    });
}

export function renderMensajes(mensajes, contenedor, contador) {
    if (!contenedor) return;
    contenedor.replaceChildren();
    if (contador) contador.textContent = `${mensajes.length} mensajes enviados`;

    if (mensajes.length === 0) {
        const li = document.createElement('li');
        li.className = 'card__meta';
        li.textContent = 'Todavía no hay mensajes enviados.';
        contenedor.append(li);
        return;
    }

    mensajes.forEach((msg) => {
        const li = document.createElement('li');
        const article = document.createElement('article');
        article.className = 'card o-stack';

        const tag = document.createElement('p');
        tag.className = 'card__tag';
        tag.textContent = `${msg.motivoTexto} · ${msg.fechaEnvio}`;

        const titulo = document.createElement('h3');
        titulo.className = 'card__title';
        titulo.textContent = `${msg.nombre} (${msg.email})`;

        const texto = document.createElement('p');
        texto.textContent = msg.mensaje;

        const meta = document.createElement('p');
        meta.className = 'card__meta';
        meta.textContent = `${msg.telefono ? `Tel: ${msg.telefono}` : 'Sin teléfono'} · ${msg.prefiereLlamada ? 'Prefiere llamada' : 'Responder por correo'}`;

        const btnBorrar = document.createElement('button');
        btnBorrar.type = 'button';
        btnBorrar.className = 'button button--danger';
        btnBorrar.dataset.accion = 'borrar';
        btnBorrar.dataset.id = msg.id;
        btnBorrar.textContent = 'Borrar';

        article.append(tag, titulo, texto, meta, btnBorrar);
        li.append(article);
        contenedor.append(li);
    });
}