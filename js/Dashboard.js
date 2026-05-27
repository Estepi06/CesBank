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

function actualizarTarjetaUI() {
    if (!clienteLogueado) return;
    const deudaElemento = document.getElementById('tarjeta-deuda');
    const cupoElemento = document.getElementById('tarjeta-cupo');

    if (deudaElemento) {
        deudaElemento.textContent = clienteLogueado.tarjetaCredito ? `Deuda actual: ${formatearMoneda(clienteLogueado.tarjetaCredito.consultarDeuda())}` : 'Sin tarjeta activada';
    }
    if (cupoElemento) {
        cupoElemento.textContent = clienteLogueado.tarjetaCredito ? `Cupo disponible: ${formatearMoneda(clienteLogueado.tarjetaCredito.consultarCupo())}` : 'Sin tarjeta activada';
    }
}

function refrescarUI() {
    if (!clienteLogueado) return;
    const saldoElemento = document.getElementById('dash-saldo');
    const cuentaTipoElemento = document.getElementById('dash-cuenta-tipo');
    const nombreElemento = document.getElementById('dash-nombre');

    if (nombreElemento) {
        nombreElemento.textContent = clienteLogueado.nombreCompleto;
    }

    const avatarElemento = document.getElementById('dash-avatar');
    if (avatarElemento && clienteLogueado.nombreCompleto) {
        avatarElemento.textContent = clienteLogueado.nombreCompleto.charAt(0).toUpperCase();
    }

    if (saldoElemento) {
        saldoElemento.textContent = clienteLogueado.cuenta ? formatearMoneda(clienteLogueado.cuenta.saldo) : 'Sin cuenta activa';
    }

    if (cuentaTipoElemento) {
        if (clienteLogueado.cuenta) {
            const tipo = clienteLogueado.tipoCuentaActiva === 'corriente' ? 'Cuenta Corriente' : 'Cuenta Ahorros';
            cuentaTipoElemento.textContent = `${tipo} •••• ${clienteLogueado.cuenta.numeroCuenta.slice(-4)}`;
        } else {
            cuentaTipoElemento.textContent = 'No tienes una cuenta activa aún';
        }
    }

    actualizarTarjetaUI();
}

function mostrarSeccion(seccionId) {
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    const section = document.getElementById(seccionId);
    if (section) section.classList.add('active');
    const navItem = document.querySelector(`.nav-item[data-target="${seccionId}"]`);
    if (navItem) navItem.classList.add('active');

    if (seccionId === 'perfil-section') {
        mostrarPerfilInformacion();
    }
    if (seccionId === 'configuracion-section') {
        resetConfiguracionForm();
    }
}

function mostrarPerfilInformacion() {
    if (!clienteLogueado) return;
    document.getElementById('perfil-id').value = clienteLogueado.id || '';
    document.getElementById('perfil-nombre').value = clienteLogueado.nombreCompleto || '';
    document.getElementById('perfil-celular').value = clienteLogueado.celular || '';
    document.getElementById('perfil-usuario').value = clienteLogueado.usuario || '';
}

function resetConfiguracionForm() {
    document.getElementById('config-usuario').value = clienteLogueado?.usuario || '';
    document.getElementById('config-clave-actual').value = '';
    document.getElementById('config-clave-nueva').value = '';
    document.getElementById('config-confirmar-clave').value = '';
    mostrarMensaje(document.getElementById('mensaje-configuracion'), '', 'inherit');
}

function crearProducto(tipo) {
    if (!clienteLogueado) return;
    if (tipo === 'ahorros') {
        clienteLogueado.abrirCuentaAhorros();
    } else if (tipo === 'corriente') {
        clienteLogueado.abrirCuentaCorriente();
    } else if (tipo === 'tarjeta') {
        const modal = document.getElementById('modal-solicitar-tarjeta');
        const titulo = modal.querySelector('h2');
        const parrafo = modal.querySelector('p');
        const select = document.getElementById('cupo-tarjeta');
        const boton = modal.querySelector('button[type="submit"]');

        if (clienteLogueado.tieneTarjeta) {
            titulo.textContent = 'Aumentar Cupo Preaprobado';
            parrafo.textContent = 'Selecciona el nuevo cupo pre-aprobado que deseas:';
            boton.textContent = 'Aumentar Cupo';
            // Filtrar opciones mayores al cupo actual
            const cupoActual = clienteLogueado.tarjetaCredito.consultarCupo();
            Array.from(select.options).forEach(option => {
                if (option.value && parseInt(option.value) <= cupoActual) {
                    option.style.display = 'none';
                } else {
                    option.style.display = 'block';
                }
            });
        } else {
            titulo.textContent = 'Solicitar Tarjeta de Crédito';
            parrafo.textContent = 'Selecciona el cupo pre-aprobado que deseas:';
            boton.textContent = 'Solicitar Tarjeta';
            Array.from(select.options).forEach(option => {
                option.style.display = 'block';
            });
        }

        // Precargar datos visuales de la tarjeta en el modal de solicitud
        document.getElementById('solicitud-card-holder').textContent = clienteLogueado.nombreCompleto;
        document.getElementById('solicitud-card-cupo').textContent = clienteLogueado.tieneTarjeta 
            ? `Cupo Actual: ${formatearMoneda(clienteLogueado.tarjetaCredito.consultarCupo())}` 
            : 'Cupo: -';

        select.onchange = () => {
            if (select.value) {
                const cupoSeleccionado = parseInt(select.value);
                document.getElementById('solicitud-card-cupo').textContent = `Cupo: ${formatearMoneda(cupoSeleccionado)}`;
            } else {
                document.getElementById('solicitud-card-cupo').textContent = clienteLogueado.tieneTarjeta 
                    ? `Cupo Actual: ${formatearMoneda(clienteLogueado.tarjetaCredito.consultarCupo())}` 
                    : 'Cupo: -';
            }
        };

        modal.classList.add('active');
        document.getElementById('mensaje-solicitar-tarjeta').textContent = '';
        select.value = ''; // Reset select
        return;
    }

    window.guardarCliente();
    sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
    refrescarUI();
    mostrarProductos();
    mostrarMensaje(document.getElementById('mensaje-general'), `✅ Cuenta abierta correctamente.`, 'green');
}

function construirCardProducto({ titulo, contenido, etiqueta, numero, botonId, botonTexto, claseBoton, numeroCompleto }) {
    return `
        <h3>${titulo}</h3>
        <div class="producto-contenido">
            <p>${contenido}</p>
            ${etiqueta ? `<p>${etiqueta}</p>` : ''}
            ${numero ? `<p>${numero}</p>` : ''}
            ${numeroCompleto ? `<p style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #eee;"><small style="color: #999;">Número completo:</small><br><code style="background: #f5f5f5; padding: 8px; border-radius: 8px; display: inline-block; margin-top: 5px; font-weight: bold;">${numeroCompleto}</code></p>` : ''}
            ${botonId ? `<button id="${botonId}" class="btn-card-action ${claseBoton}">${botonTexto}</button>` : ''}
        </div>
    `;
}

function mostrarProductos() {
    if (!clienteLogueado) return;
    const cuentaAhorros = clienteLogueado.cuentas?.ahorros;
    const cuentaCorriente = clienteLogueado.cuentas?.corriente;
    const tarjeta = clienteLogueado.tarjetaCredito;

    const ahorrosCard = document.getElementById('producto-ahorros-card');
    const corrienteCard = document.getElementById('producto-corriente-card');
    const tarjetaCard = document.getElementById('producto-tarjeta-card');

    if (ahorrosCard) {
        if (cuentaAhorros) {
            ahorrosCard.innerHTML = construirCardProducto({
                titulo: 'Cuenta de Ahorros',
                contenido: `Saldo: ${formatearMoneda(cuentaAhorros.saldo)}`,
                etiqueta: `Número: ${cuentaAhorros.numeroCuenta}`
            });
        } else {
            ahorrosCard.innerHTML = construirCardProducto({
                titulo: 'Cuenta de Ahorros',
                contenido: 'Aún no tienes este producto. ¡Actívalo ahora!',
                botonId: 'btn-open-ahorros',
                botonTexto: 'Abrir Cuenta',
                claseBoton: 'btn-open-account'
            });
        }
    }

    if (corrienteCard) {
        if (cuentaCorriente) {
            corrienteCard.innerHTML = construirCardProducto({
                titulo: 'Cuenta Corriente',
                contenido: `Saldo: ${formatearMoneda(cuentaCorriente.saldo)}`,
                etiqueta: `Número: ${cuentaCorriente.numeroCuenta}`
            });
        } else {
            corrienteCard.innerHTML = construirCardProducto({
                titulo: 'Cuenta Corriente',
                contenido: 'Aún no tienes este producto. ¡Actívalo ahora!',
                botonId: 'btn-open-corriente',
                botonTexto: 'Abrir Cuenta',
                claseBoton: 'btn-open-account'
            });
        }
    }

    if (tarjetaCard) {
        if (tarjeta) {
            tarjetaCard.innerHTML = construirCardProducto({
                titulo: 'Tarjeta de Crédito',
                contenido: `Deuda: ${formatearMoneda(tarjeta.consultarDeuda())}`,
                etiqueta: `Cupo: ${formatearMoneda(tarjeta.consultarCupo())}`,
                numero: `Número: ${tarjeta.numeroCuenta}`
            });
        } else {
            tarjetaCard.innerHTML = construirCardProducto({
                titulo: 'Tarjeta de Crédito',
                contenido: 'Aún no tienes este producto. ¡Actívalo ahora!',
                botonId: 'btn-open-tarjeta',
                botonTexto: 'Obtén tu Tarjeta',
                claseBoton: 'btn-open-card'
            });
        }
    }

    document.getElementById('btn-open-ahorros')?.addEventListener('click', () => crearProducto('ahorros'));
    document.getElementById('btn-open-corriente')?.addEventListener('click', () => crearProducto('corriente'));
    document.getElementById('btn-open-tarjeta')?.addEventListener('click', () => crearProducto('tarjeta'));
}

function mostrarMovimientos() {
    if (!clienteLogueado) return;
    const lista = document.getElementById('lista-movimientos');
    lista.innerHTML = '';
    if (clienteLogueado.movimientos.length === 0) {
        lista.innerHTML = '<p>No hay movimientos registrados.</p>';
        return;
    }
    clienteLogueado.movimientos.slice().reverse().forEach(mov => {
        const div = document.createElement('div');
        div.className = 'movimiento-item';
        
        // Capitalizar primera letra del tipo y de la descripción
        const tipoCapitalizado = mov.tipo.charAt(0).toUpperCase() + mov.tipo.slice(1);
        const descCapitalizada = mov.descripcion 
            ? (mov.descripcion.charAt(0).toUpperCase() + mov.descripcion.slice(1)) 
            : '';
        const cuentaTipoCapitalizada = mov.cuentaTipo.charAt(0).toUpperCase() + mov.cuentaTipo.slice(1);

        div.innerHTML = `<strong>${tipoCapitalizado}</strong> - ${formatearMoneda(mov.monto)} - ${cuentaTipoCapitalizada} - ${mov.fecha}<br><small>${descCapitalizada}</small>`;
        lista.appendChild(div);
    });
}

function inicializarNavegacion() {
    document.querySelectorAll('.nav-item[data-target]').forEach(nav => {
        nav.addEventListener('click', (event) => {
            event.preventDefault();
            const target = nav.dataset.target;
            mostrarSeccion(target);
            if (target === 'productos-section') {
                mostrarProductos();
            } else if (target === 'movimientos-section') {
                mostrarMovimientos();
            }
        });
    });
}

function inicializarCuentaActiva() {
    if (!clienteLogueado) return;
    const selectCuenta = document.getElementById('select-cuenta-activa');
    if (!selectCuenta) return;

    selectCuenta.innerHTML = '';
    const opciones = [];

    if (clienteLogueado.tieneAhorros) {
        opciones.push({ value: 'ahorros', label: 'Cuenta Ahorros' });
    }
    if (clienteLogueado.tieneCorriente) {
        opciones.push({ value: 'corriente', label: 'Cuenta Corriente' });
    }

    if (opciones.length === 0) {
        selectCuenta.innerHTML = '<option value="">Sin cuentas disponibles</option>';
        selectCuenta.disabled = true;
        clienteLogueado.cuenta = null;
        clienteLogueado.tipoCuenta = '';
        return;
    }

    opciones.forEach(opcion => {
        const option = document.createElement('option');
        option.value = opcion.value;
        option.textContent = opcion.label;
        selectCuenta.appendChild(option);
    });

    const cuentaActiva = opciones.some(opcion => opcion.value === clienteLogueado.tipoCuentaActiva)
        ? clienteLogueado.tipoCuentaActiva
        : opciones[0].value;

    clienteLogueado.tipoCuenta = cuentaActiva;
    clienteLogueado.cuenta = clienteLogueado.cuentas[cuentaActiva];
    selectCuenta.value = cuentaActiva;
    selectCuenta.disabled = false;

    selectCuenta.onchange = (event) => {
        if (!clienteLogueado) return;
        clienteLogueado.seleccionarCuenta(event.target.value);
        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        refrescarUI();
    };
}

function obtenerCuentaOrigen(tipo) {
    if (!clienteLogueado) return null;
    return clienteLogueado.cuentas[tipo];
}

function obtenerCuentaDestino(destinoCliente, tipo) {
    if (tipo === 'tarjeta') {
        return destinoCliente.tarjetaCredito;
    }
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

        clienteLogueado.agregarMovimiento('retiro', monto, clienteLogueado.tipoCuentaActiva, `Retiro de ${formatearMoneda(monto)}`);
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
        clienteLogueado.agregarMovimiento('consignacion', monto, clienteLogueado.tipoCuentaActiva, `Consignación de ${formatearMoneda(monto)}`);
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
        const origenSelect = document.getElementById('transferir-origen');
        origenSelect.innerHTML = '';
        if (clienteLogueado.tieneAhorros) {
            origenSelect.innerHTML += '<option value="ahorros">Cuenta Ahorros</option>';
        }
        if (clienteLogueado.tieneCorriente) {
            origenSelect.innerHTML += '<option value="corriente">Cuenta Corriente</option>';
        }
        if (!clienteLogueado.tieneAhorros && !clienteLogueado.tieneCorriente) {
            origenSelect.innerHTML = '<option value="">Sin cuentas disponibles</option>';
            origenSelect.disabled = true;
        } else {
            origenSelect.disabled = false;
            origenSelect.value = clienteLogueado.tipoCuentaActiva || (clienteLogueado.tieneAhorros ? 'ahorros' : 'corriente');
        }

        document.getElementById('modal-transferir').classList.add('active');
        document.getElementById('transferir-monto').value = '';
        mostrarMensaje(document.getElementById('mensaje-transferir'), '', 'inherit');

        // Configuración de Pestañas (Tabs)
        let tipoTransferencia = 'propia'; // 'propia' o 'terceros'
        const tabPropia = document.getElementById('tab-transfer-propia');
        const tabTerceros = document.getElementById('tab-transfer-terceros');
        const usuarioContainer = document.getElementById('transferir-usuario-container');
        const usuarioInput = document.getElementById('transferir-usuario');
        const tipoCuentaSelect = document.getElementById('transferir-tipo-cuenta');

        function switchTab(tipo) {
            tipoTransferencia = tipo;
            if (tipo === 'propia') {
                tabPropia.classList.add('active');
                tabPropia.style.background = 'var(--rosa-cesde)';
                tabPropia.style.color = 'white';
                tabTerceros.classList.remove('active');
                tabTerceros.style.background = 'transparent';
                tabTerceros.style.color = 'var(--rosa-cesde)';
                usuarioContainer.style.display = 'none';
                usuarioInput.required = false;
                usuarioInput.value = clienteLogueado.usuario;
                actualizarOpcionesDestinoPropio();
            } else {
                tabTerceros.classList.add('active');
                tabTerceros.style.background = 'var(--rosa-cesde)';
                tabTerceros.style.color = 'white';
                tabPropia.classList.remove('active');
                tabPropia.style.background = 'transparent';
                tabPropia.style.color = 'var(--rosa-cesde)';
                usuarioContainer.style.display = 'block';
                usuarioInput.required = true;
                usuarioInput.value = '';
                restaurarOpcionesDestinoTerceros();
            }
        }

        function actualizarOpcionesDestinoPropio() {
            const origen = origenSelect.value;
            tipoCuentaSelect.innerHTML = '';
            if (origen === 'ahorros' && clienteLogueado.tieneCorriente) {
                tipoCuentaSelect.innerHTML += '<option value="corriente">Cuenta Corriente</option>';
            } else if (origen === 'corriente' && clienteLogueado.tieneAhorros) {
                tipoCuentaSelect.innerHTML += '<option value="ahorros">Cuenta Ahorros</option>';
            }
            if (clienteLogueado.tieneTarjeta) {
                tipoCuentaSelect.innerHTML += '<option value="tarjeta">Pagar Tarjeta de Crédito</option>';
            }
            if (tipoCuentaSelect.innerHTML === '') {
                tipoCuentaSelect.innerHTML = '<option value="">Sin otras cuentas</option>';
            }
        }

        function restaurarOpcionesDestinoTerceros() {
            tipoCuentaSelect.innerHTML = `
                <option value="ahorros">Cuenta Ahorros</option>
                <option value="corriente">Cuenta Corriente</option>
            `;
        }

        // Eventos de Pestañas
        tabPropia.onclick = () => switchTab('propia');
        tabTerceros.onclick = () => switchTab('terceros');

        // Inicializar Estado
        switchTab('propia');

        const cuentaOrigen = obtenerCuentaOrigen(origenSelect.value);
        document.getElementById('transferir-numero-completo').textContent = cuentaOrigen?.numeroCuenta || '••••  ••••';
        
        origenSelect.onchange = () => {
            const cuenta = obtenerCuentaOrigen(origenSelect.value);
            document.getElementById('transferir-numero-completo').textContent = cuenta?.numeroCuenta || '••••  ••••';
            if (tipoTransferencia === 'propia') {
                actualizarOpcionesDestinoPropio();
            }
        };
    });

    document.getElementById('form-transferir').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;

        const usuarioDestino = document.getElementById('transferir-usuario').value.trim().toLowerCase();
        const tipoOrigen = document.getElementById('transferir-origen').value;
        const tipoDestino = document.getElementById('transferir-tipo-cuenta').value;
        const monto = parseFloat(document.getElementById('transferir-monto').value);
        const mensajeDiv = document.getElementById('mensaje-transferir');

        if (!usuarioDestino) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un usuario de destino.', 'red');
            return;
        }
        if (isNaN(monto) || monto <= 0) {
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido.', 'red');
            return;
        }
        if (usuarioDestino === clienteLogueado.usuario.trim().toLowerCase() && tipoDestino !== 'tarjeta' && tipoDestino === tipoOrigen) {
            mostrarMensaje(mensajeDiv, '❌ Selecciona una cuenta de destino diferente.', 'red');
            return;
        }

        const cuentaOrigen = obtenerCuentaOrigen(tipoOrigen);
        if (!cuentaOrigen) {
            mostrarMensaje(mensajeDiv, '❌ La cuenta de origen no está disponible.', 'red');
            return;
        }

        const clienteDestino = window.clientePorUsuario(usuarioDestino);
        if (!clienteDestino) {
            mostrarMensaje(mensajeDiv, '❌ Usuario de destino no encontrado.', 'red');
            return;
        }

        const cuentaDestino = obtenerCuentaDestino(clienteDestino, tipoDestino);
        if (!cuentaDestino) {
            mostrarMensaje(mensajeDiv, '❌ Tipo de cuenta de destino no disponible.', 'red');
            return;
        }

        const resultadoRetiro = cuentaOrigen.realizarRetiro(monto);
        if (!resultadoRetiro || resultadoRetiro.success === false) {
            mostrarMensaje(mensajeDiv, resultadoRetiro?.message || '❌ No se pudo procesar la transferencia.', 'red');
            return;
        }

        // Manejar pago de tarjeta de crédito
        if (tipoDestino === 'tarjeta') {
            const resultadoPago = cuentaDestino.realizarPago(monto);
            if (!resultadoPago || resultadoPago.success === false) {
                // Revertir el retiro si el pago falla
                cuentaOrigen.realizarDeposito(monto);
                mostrarMensaje(mensajeDiv, resultadoPago?.message || '❌ No se pudo procesar el pago de tarjeta.', 'red');
                return;
            }
            clienteLogueado.agregarMovimiento('pago tarjeta', monto, tipoOrigen, `Pago a tarjeta de crédito`);
            clienteDestino.agregarMovimiento('pago tarjeta recibido', monto, 'tarjeta', `Pago desde ${clienteLogueado.usuario} (${tipoOrigen})`);
            mostrarMensaje(mensajeDiv, `✅ Pago exitoso de ${formatearMoneda(monto)} a tu tarjeta de crédito.`, 'green');
        } else {
            // Transferencia a otro usuario o a otra cuenta propia
            cuentaDestino.realizarDeposito(monto);
            const tipoDestinoNombre = tipoDestino === 'ahorros' ? 'Cuenta de Ahorros' : 'Cuenta Corriente';
            clienteLogueado.agregarMovimiento('transferencia enviada', monto, tipoOrigen, `Transferencia a ${usuarioDestino} (${tipoDestinoNombre})`);
            clienteDestino.agregarMovimiento('transferencia recibida', monto, tipoDestino, `Transferencia de ${clienteLogueado.usuario} (${tipoOrigen})`);
            mostrarMensaje(mensajeDiv, `✅ Transferencia exitosa de ${formatearMoneda(monto)} a ${usuarioDestino} (${tipoDestinoNombre}).`, 'green');
        }
        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        refrescarUI();

        setTimeout(() => {
            document.getElementById('modal-transferir').classList.remove('active');
        }, 1800);
    });

    document.getElementById('btn-tarjeta').addEventListener('click', () => {
        if (!clienteLogueado) return;
        
        if (!clienteLogueado.tieneTarjeta) {
            crearProducto('tarjeta');
            return;
        }
        
        // Cargar datos visuales de la tarjeta
        document.getElementById('visual-card-holder').textContent = clienteLogueado.nombreCompleto;
        const num = clienteLogueado.tarjetaCredito.numeroCuenta;
        document.getElementById('visual-card-number').textContent = `•••• •••• •••• ${num.slice(-4)}`;

        document.getElementById('modal-tarjeta').classList.add('active');
        document.getElementById('monto-compra').value = '';
        document.getElementById('cuotas-compra').value = '1';
        document.getElementById('monto-pago').value = '';
        mostrarMensaje(document.getElementById('mensaje-tarjeta'), '', 'inherit');
        actualizarTarjetaUI();
    });

    document.getElementById('form-tarjeta-compra').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado || !clienteLogueado.tieneTarjeta) return;
        const monto = parseFloat(document.getElementById('monto-compra').value);
        const cuotas = parseInt(document.getElementById('cuotas-compra').value, 10);
        const mensajeDiv = document.getElementById('mensaje-tarjeta');

        if (isNaN(monto) || monto <= 0) {
            mensajeDiv.style.background = 'rgba(183, 28, 28, 0.08)';
            mensajeDiv.style.border = '1px solid rgba(183, 28, 28, 0.15)';
            mensajeDiv.style.padding = '12px';
            mensajeDiv.style.borderRadius = '15px';
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido para la compra.', '#b71c1c');
            return;
        }

        const resultado = clienteLogueado.tarjetaCredito.realizarCompra(monto, cuotas);
        if (!resultado.success) {
            mensajeDiv.style.background = 'rgba(183, 28, 28, 0.08)';
            mensajeDiv.style.border = '1px solid rgba(183, 28, 28, 0.15)';
            mensajeDiv.style.padding = '12px';
            mensajeDiv.style.borderRadius = '15px';
            mostrarMensaje(mensajeDiv, `❌ ${resultado.message}`, '#b71c1c');
            return;
        }

        clienteLogueado.agregarMovimiento('compra tarjeta', monto, 'tarjeta', `Compra en ${cuotas} cuotas`);
        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        
        mensajeDiv.style.background = 'rgba(46, 125, 50, 0.08)';
        mensajeDiv.style.border = '1px solid rgba(46, 125, 50, 0.15)';
        mensajeDiv.style.padding = '15px';
        mensajeDiv.style.borderRadius = '15px';
        mostrarMensaje(mensajeDiv, `✅ ${resultado.message}`, '#2e7d32');
        actualizarTarjetaUI();
    });

    document.getElementById('form-tarjeta-pago').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado || !clienteLogueado.tieneTarjeta) return;
        const monto = parseFloat(document.getElementById('monto-pago').value);
        const mensajeDiv = document.getElementById('mensaje-tarjeta');

        if (isNaN(monto) || monto <= 0) {
            mensajeDiv.style.background = 'rgba(183, 28, 28, 0.08)';
            mensajeDiv.style.border = '1px solid rgba(183, 28, 28, 0.15)';
            mensajeDiv.style.padding = '12px';
            mensajeDiv.style.borderRadius = '15px';
            mostrarMensaje(mensajeDiv, '❌ Ingresa un monto válido para el pago.', '#b71c1c');
            return;
        }

        if (!clienteLogueado.cuenta) {
            mensajeDiv.style.background = 'rgba(183, 28, 28, 0.08)';
            mensajeDiv.style.border = '1px solid rgba(183, 28, 28, 0.15)';
            mensajeDiv.style.padding = '12px';
            mensajeDiv.style.borderRadius = '15px';
            mostrarMensaje(mensajeDiv, '❌ No tienes una cuenta activa para realizar el pago.', '#b71c1c');
            return;
        }

        if (clienteLogueado.cuenta.saldo < monto) {
            mensajeDiv.style.background = 'rgba(183, 28, 28, 0.08)';
            mensajeDiv.style.border = '1px solid rgba(183, 28, 28, 0.15)';
            mensajeDiv.style.padding = '12px';
            mensajeDiv.style.borderRadius = '15px';
            mostrarMensaje(mensajeDiv, '❌ Saldo insuficiente en tu cuenta activa para pagar la tarjeta.', '#b71c1c');
            return;
        }

        const resultado = clienteLogueado.tarjetaCredito.realizarPago(monto);
        if (!resultado.success) {
            mensajeDiv.style.background = 'rgba(183, 28, 28, 0.08)';
            mensajeDiv.style.border = '1px solid rgba(183, 28, 28, 0.15)';
            mensajeDiv.style.padding = '12px';
            mensajeDiv.style.borderRadius = '15px';
            mostrarMensaje(mensajeDiv, `❌ ${resultado.message}`, '#b71c1c');
            return;
        }

        // Debitar el dinero de la cuenta bancaria activa!
        clienteLogueado.cuenta.saldo -= monto;
        
        const tipoCuentaLabel = clienteLogueado.tipoCuentaActiva === 'ahorros' ? 'Cuenta Ahorros' : 'Cuenta Corriente';
        clienteLogueado.agregarMovimiento('pago tarjeta', monto, 'tarjeta', `Pago de deuda desde ${tipoCuentaLabel}`);
        
        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        
        mensajeDiv.style.background = 'rgba(46, 125, 50, 0.08)';
        mensajeDiv.style.border = '1px solid rgba(46, 125, 50, 0.15)';
        mensajeDiv.style.padding = '15px';
        mensajeDiv.style.borderRadius = '15px';
        mostrarMensaje(mensajeDiv, `✅ ${resultado.message} Pago debitado de tu ${tipoCuentaLabel}.`, '#2e7d32');
        
        refrescarUI();
    });

    document.getElementById('form-solicitar-tarjeta').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;

        const cupo = parseInt(document.getElementById('cupo-tarjeta').value);
        const mensajeDiv = document.getElementById('mensaje-solicitar-tarjeta');

        if (!cupo) {
            mostrarMensaje(mensajeDiv, '❌ Selecciona un cupo válido.', 'red');
            return;
        }

        if (clienteLogueado.tieneTarjeta) {
            // Aumentar cupo si ya tiene tarjeta
            const resultado = clienteLogueado.tarjetaCredito.actualizarCupo(cupo);
            if (!resultado.success) {
                mostrarMensaje(mensajeDiv, `❌ ${resultado.message}`, 'red');
                return;
            }
            mostrarMensaje(mensajeDiv, `✅ ${resultado.message}`, 'green');
        } else {
            // Solicitar nueva tarjeta
            clienteLogueado.obtenerTarjetaCredito(cupo);
            mostrarMensaje(mensajeDiv, `✅ Tarjeta de crédito activada con cupo de ${formatearMoneda(cupo)}.`, 'green');
        }

        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        refrescarUI();
        mostrarProductos();

        setTimeout(() => {
            document.getElementById('modal-solicitar-tarjeta').classList.remove('active');
        }, 1800);
    });

    document.getElementById('perfil-form').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;

        const nuevoId = document.getElementById('perfil-id').value.trim();
        const nuevoNombre = document.getElementById('perfil-nombre').value.trim();
        const nuevoCelular = document.getElementById('perfil-celular').value.trim();
        const nuevoUsuario = document.getElementById('perfil-usuario').value.trim();
        const mensajeDiv = document.getElementById('mensaje-perfil');

        const resultado = clienteLogueado.actualizarPerfil(nuevoId, nuevoNombre, nuevoCelular, nuevoUsuario);
        if (!resultado.success) {
            mostrarMensaje(mensajeDiv, `❌ ${resultado.message}`, 'red');
            return;
        }

        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        mostrarMensaje(mensajeDiv, `✅ ${resultado.message}`, 'green');
        refrescarUI();
    });

    document.getElementById('form-cambiar-clave').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;

        const usuarioActual = document.getElementById('config-usuario').value.trim().toLowerCase();
        const claveActual = document.getElementById('config-clave-actual').value;
        const nuevaClave = document.getElementById('config-clave-nueva').value;
        const confirmarClave = document.getElementById('config-confirmar-clave').value;
        const mensajeDiv = document.getElementById('mensaje-configuracion');

        if (usuarioActual !== clienteLogueado.usuario.trim().toLowerCase()) {
            mostrarMensaje(mensajeDiv, '❌ El usuario ingresado no coincide con tu sesión actual.', 'red');
            return;
        }

        const resultado = clienteLogueado.cambiarClave(claveActual, nuevaClave, confirmarClave);
        if (!resultado.success) {
            mostrarMensaje(mensajeDiv, `❌ ${resultado.message}`, 'red');
            return;
        }

        window.guardarCliente();
        sessionStorage.setItem('usuarioActivo', JSON.stringify(clienteLogueado));
        mostrarMensaje(mensajeDiv, `✅ ${resultado.message}`, 'green');
        resetConfiguracionForm();
    });

    document.getElementById('form-eliminar-cuenta')?.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!clienteLogueado) return;

        const claveActual = document.getElementById('eliminar-clave-actual').value;
        const mensajeDiv = document.getElementById('mensaje-eliminar');

        // Validar si tiene deudas antes de permitir eliminar la cuenta
        const deudaTarjeta = clienteLogueado.tieneTarjeta ? clienteLogueado.tarjetaCredito.consultarDeuda() : 0;
        const deudaCorriente = (clienteLogueado.tieneCorriente && clienteLogueado.cuentas.corriente.saldo < 0)
            ? Math.abs(clienteLogueado.cuentas.corriente.saldo)
            : 0;

        if (deudaTarjeta > 0 || deudaCorriente > 0) {
            let mensajeDeuda = '❌ No puedes eliminar tu cuenta porque tienes deudas pendientes: ';
            const detalles = [];
            if (deudaTarjeta > 0) detalles.push(`Deuda de Tarjeta: ${formatearMoneda(deudaTarjeta)}`);
            if (deudaCorriente > 0) detalles.push(`Sobregiro en Cuenta Corriente: ${formatearMoneda(deudaCorriente)}`);
            mensajeDeuda += detalles.join(' y ') + '.';

            mensajeDiv.style.background = 'rgba(183, 28, 28, 0.08)';
            mensajeDiv.style.border = '1px solid rgba(183, 28, 28, 0.15)';
            mensajeDiv.style.padding = '12px';
            mensajeDiv.style.borderRadius = '15px';
            mostrarMensaje(mensajeDiv, mensajeDeuda, '#b71c1c');
            return;
        }

        if (!confirm('¿Estás seguro que deseas eliminar tu cuenta? Esta acción es irreversible.')) {
            return;
        }

        const resultado = clienteLogueado.eliminarUsuario(claveActual);
        if (resultado === 'Usuario eliminado exitosamente.') {
            window.guardarCliente();
            sessionStorage.removeItem('usuarioActivo');
            mostrarMensaje(mensajeDiv, `✅ ${resultado}`, 'green');
            setTimeout(() => {
                cerrarSesion();
            }, 1500);
            return;
        }

        mostrarMensaje(mensajeDiv, `❌ ${resultado}`, 'red');
    });
}

inicializarCuentaActiva();
refrescarUI();
mostrarProductos();
inicializarEventos();
inicializarNavegacion();

window.actualizarDashboard = function() {
    const usuarioSesion = JSON.parse(sessionStorage.getItem('usuarioActivo'));
    if (usuarioSesion) {
        clienteLogueado = window.clientePorUsuario(usuarioSesion.usuario);
        refrescarUI();
        mostrarProductos();
        inicializarCuentaActiva();
        if (document.getElementById('perfil-section').classList.contains('active')) {
            mostrarPerfilInformacion();
        }
    }
};
})();


