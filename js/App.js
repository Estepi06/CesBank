import { Cliente, guardarCliente, cargarCliente, registrarCliente, clientePorUsuario } from './Cliente.js';

function mostrarDashboard(cliente) {
    document.getElementById('dash-nombre').textContent = cliente.nombreCompleto;
    document.getElementById('dash-saldo').textContent = cliente.cuenta.saldo.toLocaleString('es-CO', { style: 'currency', currency: 'COP' });
}

document.getElementById('btn-open-login').addEventListener('click', () => {
    document.getElementById('login-view').classList.add('active');
});

document.getElementById('btn-empezar').addEventListener('click', () => {
    document.getElementById('register-view').classList.add('active');
});

document.getElementById('form-login').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const usuario = document.getElementById('login-usuario').value;
    const clave = document.getElementById('login-clave').value;
    const cliente = clientePorUsuario(usuario);
    
    if (!cliente) {
        alert("Usuario no encontrado");
        return;
    }
    
    const resultado = cliente.autenticar(usuario, clave);
    
    if (resultado.includes('✅')) {
        mostrarDashboard(cliente);
        document.getElementById('login-view').classList.remove('active');
        document.getElementById('landing-view').classList.remove('active');
        document.getElementById('main-nav').style.display = 'none';
        document.getElementById('dashboard-view').classList.add('active');
    } else {
        alert(resultado);
    }
});