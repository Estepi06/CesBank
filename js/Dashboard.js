(function() {
// import { clientePorUsuario, guardarCliente } from './Cliente.js';

let clienteLogueado = null;

const usuarioSesion = JSON.parse(sessionStorage.getItem('usuarioActivo'));
if (usuarioSesion) {
    clienteLogueado = window.clientePorUsuario(usuarioSesion.usuario);
}

function formatearMoneda(valor) {
    return valor.toLocaleString('es-CO', { style: 'currency', currency: 'COP' });
}

function mostrarMensaje(elemento, texto, color) {
    if (!elemento) return;
    elemento.textContent = texto;
    elemento.style.color = color;
}

function refrescarUI() {
    if (!clienteLogueado) return;
    const saldoElemento = document.getElementById('dash-saldo');
    const cuentaTipoElemento = document.getElementById('dash-cuenta-tipo');

    if (saldoElemento) {
        saldoElemento.textContent = formatearMoneda(clienteLogueado.cuenta.saldo);
    }

    if (cuentaTipoElemento) {
        const tipo = clienteLogueado.tipoCuentaActiva === 'corriente' ? 'Cuenta Corriente' : 'Cuenta Ahorros';
        cuentaTipoElemento.textContent = `${tipo} •••• ${clienteLogueado.cuenta.numeroCuenta}`;
    }

    actualizarTarjetaUI();
}

function actualizarTarjetaUI() {
    if (!clienteLogueado) return;
    const deudaElemento = document.getElementById('tarjeta-deuda');
    const cupoElemento = document.getElementById('tarjeta-cupo');

    if (deudaElemento) {
        deudaElemento.textContent = `Deuda actual: ${formatearMoneda(clienteLogueado.tarjetaCredito.consultarDeuda())}`;
    }
    if (cupoElemento) {
        cupoElemento.textContent = `Cupo disponible: ${formatearMoneda(clienteLogueado.tarjetaCredito.consultarCupo())}`;
    }
}

function inicializarCuentaActiva() {
    if (!clienteLogueado) return;
    const selectCuenta = document.getElementById('select-cuenta-activa');
    if (!selectCuenta) return;

    selectCuenta.value = clienteLogueado.tipoCuentaActiva;
    selectCuenta.addEventListener('change', (event) => {
        if (!clienteLogueado) return;
        clienteLogueado.seleccionarCuenta(event.target.value);
        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        refrescarUI();
    });
}

function obtenerCuentaOrigen(tipo) {
    if (!clienteLogueado) return null;
    return clienteLogueado.cuentas[tipo];
}

function obtenerCuentaDestino(destinoCliente, tipo) {
    return destinoCliente.cuentas[tipo];
}

function inicializarEventos() {

    document.getElementById('btn-retirar').addEventListener('click', () => {
        if (!clienteLogueado) return;
        document.getElementById('modal-retirar').classList.add('active');
        document.getElementById('monto-retirar').value = '';
        mostrarMensaje(document.getElementById('mensaje-retiro'), '', 'inherit');
    });

    document.getElementById('form-retirar').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;

        const monto = parseFloat(document.getElementById('monto-retirar').value);
        const mensajeDiv = document.getElementById('mensaje-retiro');

        if (isNaN(monto) || monto <= 0) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido.', 'red');
            return;
        }

        const resultadoRetiro = clienteLogueado.cuenta.realizarRetiro(monto);

        if (!resultadoRetiro || resultadoRetiro.success === false) {
            mostrarMensaje(mensajeDiv, resultadoRetiro?.message || '❌ No se pudo procesar el retiro.', 'red');
            return;
        }

        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        refrescarUI();
        mostrarMensaje(mensajeDiv, `✅ ${resultadoRetiro.message} Nuevo saldo: ${formatearMoneda(clienteLogueado.cuenta.saldo)}.`, 'green');

        setTimeout(() => {
            document.getElementById('modal-retirar').classList.remove('active');
        }, 1800);
    });

    document.getElementById('btn-consignar').addEventListener('click', () => {
        if (!clienteLogueado) return;
        document.getElementById('modal-consignar').classList.add('active');
        document.getElementById('monto-consignar').value = '';
        mostrarMensaje(document.getElementById('mensaje-consignar'), '', 'inherit');
    });

    document.getElementById('form-consignar').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;
        const monto = parseFloat(document.getElementById('monto-consignar').value);
        const mensajeDiv = document.getElementById('mensaje-consignar');

        if (isNaN(monto) || monto <= 0) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido.', 'red');
            return;
        }

        const resultadoConsignacion = clienteLogueado.cuenta.realizarConsignacion(monto);
        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        refrescarUI();
        mostrarMensaje(mensajeDiv, `✅ ${resultadoConsignacion.message} Nuevo saldo: ${formatearMoneda(clienteLogueado.cuenta.saldo)}.`, 'green');

        setTimeout(() => {
            document.getElementById('modal-consignar').classList.remove('active');
        }, 1800);
    });

    document.getElementById('btn-transferir').addEventListener('click', () => {
        if (!clienteLogueado) return;
        document.getElementById('modal-transferir').classList.add('active');
        document.getElementById('transferir-usuario').value = '';
        document.getElementById('transferir-monto').value = '';
        document.getElementById('transferir-origen').value = clienteLogueado.tipoCuentaActiva;
        document.getElementById('transferir-tipo-cuenta').value = clienteLogueado.tipoCuentaActiva === 'ahorros' ? 'corriente' : 'ahorros';
        mostrarMensaje(document.getElementById('mensaje-transferir'), '', 'inherit');
    });

    document.getElementById('form-transferir').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;

        const usuarioDestino = document.getElementById('transferir-usuario').value.trim();
        const tipoOrigen = document.getElementById('transferir-origen').value;
        const tipoDestino = document.getElementById('transferir-tipo-cuenta').value;
        const monto = parseFloat(document.getElementById('transferir-monto').value);
        const mensajeDiv = document.getElementById('mensaje-transferir');

        if (!usuarioDestino) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un usuario destino.', 'red');
            return;
        }
        if (isNaN(monto) || monto <= 0) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido.', 'red');
            return;
        }
        if (usuarioDestino === clienteLogueado.usuario && tipoDestino === tipoOrigen) {
            mostrarMensaje(mensajeDiv, '❌ No se permiten transferencias a la misma cuenta.', 'red');
            return;
        }

        const cuentaOrigen = obtenerCuentaOrigen(tipoOrigen);
        const clienteDestino = window.clientePorUsuario(usuarioDestino);

        if (!clienteDestino) {
            mostrarMensaje(mensajeDiv, '❌ Usuario destino no encontrado.', 'red');
            return;
        }

        const cuentaDestino = obtenerCuentaDestino(clienteDestino, tipoDestino);
        if (!cuentaDestino) {
            mostrarMensaje(mensajeDiv, '❌ Tipo de cuenta destino inválido.', 'red');
            return;
        }

        const resultadoRetiro = cuentaOrigen.realizarRetiro(monto);
        if (!resultadoRetiro || resultadoRetiro.success === false) {
            mostrarMensaje(mensajeDiv, resultadoRetiro?.message || '❌ No se pudo procesar la transferencia.', 'red');
            return;
        }

        cuentaDestino.realizarDeposito(monto);
        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        refrescarUI();

        mostrarMensaje(mensajeDiv, `✅ Transferencia exitosa de ${formatearMoneda(monto)} a ${usuarioDestino} (${tipoDestino}).`, 'green');

        setTimeout(() => {
            document.getElementById('modal-transferir').classList.remove('active');
        }, 1800);
    });

    document.getElementById('btn-tarjeta').addEventListener('click', () => {
        if (!clienteLogueado) return;
        document.getElementById('modal-tarjeta').classList.add('active');
        document.getElementById('monto-compra').value = '';
        document.getElementById('cuotas-compra').value = '1';
        document.getElementById('monto-pago').value = '';
        mostrarMensaje(document.getElementById('mensaje-tarjeta'), '', 'inherit');
        actualizarTarjetaUI();
    });

    document.getElementById('form-tarjeta-compra').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;
        const monto = parseFloat(document.getElementById('monto-compra').value);
        const cuotas = parseInt(document.getElementById('cuotas-compra').value, 10);
        const mensajeDiv = document.getElementById('mensaje-tarjeta');

        if (isNaN(monto) || monto <= 0) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido para la compra.', 'red');
            return;
        }

        const resultado = clienteLogueado.tarjetaCredito.realizarCompra(monto, cuotas);
        if (!resultado.success) {
            mostrarMensaje(mensajeDiv, resultado.message, 'red');
            return;
        }

        window.guardarCliente();
        mostrarMensaje(mensajeDiv, `✅ ${resultado.message}`, 'green');
        actualizarTarjetaUI();
    });

    document.getElementById('form-tarjeta-pago').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;
        const monto = parseFloat(document.getElementById('monto-pago').value);
        const mensajeDiv = document.getElementById('mensaje-tarjeta');

        if (isNaN(monto) || monto <= 0) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido para el pago.', 'red');
            return;
        }

        const resultado = clienteLogueado.tarjetaCredito.realizarPago(monto);
        if (!resultado.success) {
            mostrarMensaje(mensajeDiv, resultado.message, 'red');
            return;
        }

        window.guardarCliente();
        mostrarMensaje(mensajeDiv, `✅ ${resultado.message}`, 'green');
        actualizarTarjetaUI();
    });
}

inicializarCuentaActiva();
refrescarUI();
inicializarEventos();

window.actualizarDashboard = function() {
    const usuarioSesion = JSON.parse(sessionStorage.getItem('usuarioActivo'));
    if (usuarioSesion) {
        clienteLogueado = window.clientePorUsuario(usuarioSesion.usuario);
        refrescarUI();
        inicializarCuentaActiva();
    }
};
})();


