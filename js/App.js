import { Cliente, guardarCliente, cargarCliente, registrarCliente, clientePorUsuario } from './Cliente.js';

    document.getElementById('btn-open-login').addEventListener('click', () => {
    document.getElementById('login-view').classList.add('active');
    });
    document.getElementById('btn-empezar').addEventListener('click', () => {
    document.getElementById('register-view').classList.add('active');
    });
    document.getElementById('form-login').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('login-view').classList.remove('active');
    document.getElementById('landing-view').classList.remove('active');
    document.getElementById('main-nav').style.display = 'none';
    document.getElementById('dashboard-view').classList.add('active');
    });
    

    
