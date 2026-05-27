function cerrarSesion() {
    sessionStorage.removeItem('usuarioActivo');
    window.location.reload();
}

function mostrarDashboard(cliente) {
    if (!cliente) return;
    document.getElementById('dash-nombre').textContent = cliente.nombreCompleto;
    if (cliente.cuenta && cliente.cuenta.saldo !== undefined) {
        document.getElementById('dash-saldo').textContent = cliente.cuenta.saldo.toLocaleString('es-CO', { style: 'currency', currency: 'COP' });
    }
}

function mostrarMensaje(elemento, texto, color) {
    elemento.textContent = texto;
    elemento.style.color = color;
}

document.getElementById('btn-open-login').addEventListener('click', () => {
    document.getElementById('login-view').classList.add('active');
    document.getElementById('login-mensaje').textContent = '';
    document.getElementById('form-login').reset();
});

document.getElementById('btn-empezar').addEventListener('click', () => {
    document.getElementById('register-view').classList.add('active');
    document.getElementById('mensaje').textContent = '';
    document.getElementById('registro-form').reset();
});

document.getElementById('btn-registrate-desde-login').addEventListener('click', (event) => {
    event.preventDefault();
    document.getElementById('login-view').classList.remove('active');
    document.getElementById('register-view').classList.add('active');
    document.getElementById('mensaje').textContent = '';
    document.getElementById('registro-form').reset();
});

document.getElementById('registro-form').addEventListener('submit', (event) => {
    event.preventDefault();

    const id = document.getElementById('id').value.trim();
    const nombre = document.getElementById('nombre').value.trim();
    const celular = document.getElementById('celular').value.trim();
    const usuario = document.getElementById('usuario').value.trim();
    const clave = document.getElementById('clave').value;
    const confirmacion = document.getElementById('confirmacion').value;
    const tipoCuenta = document.getElementById('tipoCuenta').value;
    const mensajeDiv = document.getElementById('mensaje');

    if (clave !== confirmacion) {
        mostrarMensaje(mensajeDiv, "Las contraseñas no coinciden, vuelve a intentarlo.", "red");
        return;
    }

    const resultado = window.registrarCliente(id, nombre, celular, usuario, clave, confirmacion, tipoCuenta);
    mostrarMensaje(mensajeDiv, resultado, resultado.includes('Registro exitoso') ? 'green' : 'red');

    if (resultado === "Registro exitoso. Ya puedes iniciar sesión.") {
        document.getElementById('registro-form').reset();
        setTimeout(() => {
            document.getElementById('register-view').classList.remove('active');
            document.getElementById('login-view').classList.add('active');
        }, 2000);
    }
});

document.getElementById('form-login').addEventListener('submit', (event) => {
    event.preventDefault();

    const usuario = document.getElementById('login-usuario').value.trim();
    const clave = document.getElementById('login-clave').value;
    const mensajeDiv = document.getElementById('login-mensaje');

    const resultado = window.login(usuario, clave);
    mostrarMensaje(mensajeDiv, resultado, resultado.includes('✅') ? 'green' : 'red');

    if (resultado.includes('✅')) {
        const cliente = window.clientePorUsuario(usuario);
        if (cliente) {
            mostrarDashboard(cliente);
            if (typeof window.actualizarDashboard === 'function') {
                window.actualizarDashboard();
            }
        }
        setTimeout(() => {
            document.getElementById('login-view').classList.remove('active');
            document.getElementById('landing-view').classList.remove('active');
            document.getElementById('main-nav').style.display = 'none';
            document.getElementById('dashboard-view').classList.add('active');
        }, 1500);
    }
});
const usuarioActivo = JSON.parse(sessionStorage.getItem('usuarioActivo'));
if (usuarioActivo) {
    const cliente = window.clientePorUsuario(usuarioActivo.usuario);
    if (cliente) {
        mostrarDashboard(cliente);
        if (typeof window.actualizarDashboard === 'function') {
            window.actualizarDashboard();
        }
        document.getElementById('login-view').classList.remove('active');
        document.getElementById('landing-view').classList.remove('active');
        document.getElementById('main-nav').style.display = 'none';
        document.getElementById('dashboard-view').classList.add('active');
    }
}



