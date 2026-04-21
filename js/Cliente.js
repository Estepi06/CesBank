class Cliente {
    #id;
    #nombreCompleto;
    #celular;
    #usuario;
    #clave;
    #intentosFallidos;
    #bloqueado;

    constructor(id, nombreCompleto, celular, usuario, clave, tipoCuenta) {
        this.#id = id;
        this.#nombreCompleto = nombreCompleto;
        this.#celular = celular;
        this.#usuario = usuario;
        this.#clave = clave;
        this.#intentosFallidos = 0;
        this.#bloqueado = false;

        this.cuentas = {};
        if (tipoCuenta === 'corriente' && typeof window.CuentaCorriente !== 'undefined') {
            this.cuentas.corriente = new window.CuentaCorriente(this.generarNumeroCuenta('corriente'), 0);
        } else if (tipoCuenta === 'ahorros' && typeof window.CuentaAhorros !== 'undefined') {
            this.cuentas.ahorros = new window.CuentaAhorros(this.generarNumeroCuenta('ahorros'), 0);
        }

        this.tipoCuenta = tipoCuenta || (this.cuentas.ahorros ? 'ahorros' : this.cuentas.corriente ? 'corriente' : '');
        this.cuenta = this.cuentas[this.tipoCuenta] || null;
        this.tarjetaCredito = null;
        this.movimientos = [];
    }

    get tieneAhorros() { return Boolean(this.cuentas.ahorros); }
    get tieneCorriente() { return Boolean(this.cuentas.corriente); }
    get tieneTarjeta() { return Boolean(this.tarjetaCredito); }

    abrirCuentaAhorros() {
        if (!this.tieneAhorros && typeof window.CuentaAhorros !== 'undefined') {
            this.cuentas.ahorros = new window.CuentaAhorros(this.generarNumeroCuenta('ahorros'), 0);
            if (!this.cuenta) { this.tipoCuenta = 'ahorros'; this.cuenta = this.cuentas.ahorros; }
        }
    }

    abrirCuentaCorriente() {
        if (!this.tieneCorriente && typeof window.CuentaCorriente !== 'undefined') {
            this.cuentas.corriente = new window.CuentaCorriente(this.generarNumeroCuenta('corriente'), 0);
            if (!this.cuenta) { this.tipoCuenta = 'corriente'; this.cuenta = this.cuentas.corriente; }
        }
    }

    obtenerTarjetaCredito(cupo) {
        if (!this.tieneTarjeta && typeof window.TarjetaCredito !== 'undefined') {
            this.tarjetaCredito = new window.TarjetaCredito(this.generarNumeroCuenta('tarjeta'), cupo);
        }
        return this.tarjetaCredito;
    }

    generarNumeroCuenta(tipo) {
        const raw = String(this.#id);
        const numeros = raw.match(/\d+/g)?.join('') || raw;
        const base = numeros.length >= 8 ? numeros.slice(-8) : numeros.padStart(8, '0');
        if (tipo === 'corriente') {
            return `${base}02`;
        }
        if (tipo === 'tarjeta') {
            return `${base}CC`;
        }
        return `${base}01`;
    }

    get id() {
        return this.#id;
    }

    get nombreCompleto() {
        return this.#nombreCompleto;
    }

    get usuario() {
        return this.#usuario;
    }

    get bloqueado() {
        return this.#bloqueado;
    }

    get tipoCuentaActiva() {
        return this.tipoCuenta;
    }

    seleccionarCuenta(tipoCuenta) {
        if (this.cuentas[tipoCuenta]) {
            this.tipoCuenta = tipoCuenta;
            this.cuenta = this.cuentas[tipoCuenta];
        }
    }

    agregarMovimiento(tipo, monto, cuentaTipo, descripcion = '') {
        this.movimientos.push({
            tipo,
            monto,
            cuentaTipo,
            descripcion,
            fecha: new Date().toLocaleString('es-CO')
        });
    }

    forzarBloqueo() {
        this.#bloqueado = true;
        this.#intentosFallidos = 3;
    }

    autenticar(usuarioIngresado, claveIngresada) {
        if (this.#bloqueado) {
            return '🚨 Cuenta bloqueada. Por favor, comunicate con tu banco.';
        }

        if (this.#usuario === usuarioIngresado && this.#clave === claveIngresada) {
            this.#intentosFallidos = 0;
            return `✅ Bienvenido/a`;
        } else {
            this.#intentosFallidos++;
            if (this.#intentosFallidos >= 3) {
                this.#bloqueado = true;
                return '❌ Cuenta bloqueada tras 3 intentos fallidos.';
            }
            return `⚠️ Usuario o contraseña incorrectos. Intentos restantes: ${3 - this.#intentosFallidos}`;
        }
    }

    editarPerfil(nuevoNombre, nuevoCelular) {
        this.#nombreCompleto = nuevoNombre;
        this.#celular = nuevoCelular;
        guardarCliente();
        return 'Datos actualizados exitosamente.';
    }

    actualizarPerfil(nuevoId, nuevoNombre, nuevoCelular, nuevoUsuario) {
        if (!nuevoId || !nuevoNombre || !nuevoCelular || !nuevoUsuario) {
            return { success: false, message: 'Completa todos los campos del perfil.' };
        }

        const usuarioNormalizado = nuevoUsuario.trim().toLowerCase();
        if (usuarioNormalizado !== this.#usuario.toLowerCase()) {
            const existe = listaClientes.find(c => c.usuario.toLowerCase() === usuarioNormalizado);
            if (existe) {
                return { success: false, message: 'El usuario ya está en uso.' };
            }
        }

        this.#id = nuevoId.trim();
        this.#nombreCompleto = nuevoNombre.trim();
        this.#celular = nuevoCelular.trim();
        this.#usuario = usuarioNormalizado;

        return { success: true, message: 'Perfil actualizado correctamente.' };
    }

    cambiarClave(claveActual, nuevaClave, confirmacion) {
        if (claveActual !== this.#clave) {
            return { success: false, message: 'La clave actual es incorrecta.' };
        }
        if (nuevaClave !== confirmacion) {
            return { success: false, message: 'La nueva clave y la confirmación no coinciden.' };
        }
        if (nuevaClave.length < 4) {
            return { success: false, message: 'La nueva clave debe tener al menos 4 caracteres.' };
        }

        this.#clave = nuevaClave;
        return { success: true, message: 'Contraseña actualizada correctamente.' };
    }

    eliminarUsuario(claveConfirmacion) {
        if (claveConfirmacion !== this.#clave) {
            return 'Clave incorrecta. No se pudo eliminar el usuario.';
        }

        const indice = listaClientes.findIndex(cliente => cliente.id === this.#id);
        if (indice !== -1) {
            listaClientes.splice(indice, 1);
            guardarCliente();
            return 'Usuario eliminado exitosamente.';
        }
        return 'Usuario no encontrado.';
    }

    toJSON() {
        return {
            id: this.#id,
            nombreCompleto: this.#nombreCompleto,
            celular: this.#celular,
            usuario: this.#usuario,
            clave: this.#clave,
            intentosFallidos: this.#intentosFallidos,
            bloqueado: this.#bloqueado,
            haAhorros: this.tieneAhorros,
            haCorriente: this.tieneCorriente,
            saldoAhorros: this.cuentas.ahorros?.saldo || 0,
            saldoCorriente: this.cuentas.corriente?.saldo || 0,
            tipoCuenta: this.tipoCuenta,
            tarjeta: this.tarjetaCredito ? {
                cupo: this.tarjetaCredito.cupo,
                deuda: this.tarjetaCredito.deuda,
                numeroCuenta: this.tarjetaCredito.numeroCuenta
            } : null,
            movimientos: this.movimientos
        };
    }
}

let listaClientes = [];

function guardarCliente() {
    localStorage.setItem('usuarios_MiPlata', JSON.stringify(listaClientes));
}

function cargarCliente() {
    const datos = localStorage.getItem('usuarios_MiPlata');
    if (datos) {
        const crudo = JSON.parse(datos);
        listaClientes = crudo.map(c => {
            const cli = new Cliente(c.id, c.nombreCompleto, c.celular, c.usuario, c.clave, c.tipoCuenta);

            if ((c.haAhorros || (c.saldoAhorros !== undefined && c.haAhorros !== false)) && typeof window.CuentaAhorros !== 'undefined') {
                cli.cuentas.ahorros = new window.CuentaAhorros(cli.generarNumeroCuenta('ahorros'), c.saldoAhorros || 0);
            }
            if ((c.haCorriente || (c.saldoCorriente !== undefined && c.haCorriente !== false)) && typeof window.CuentaCorriente !== 'undefined') {
                cli.cuentas.corriente = new window.CuentaCorriente(cli.generarNumeroCuenta('corriente'), c.saldoCorriente || 0);
            }

            cli.tipoCuenta = c.tipoCuenta || (cli.cuentas.ahorros ? 'ahorros' : cli.cuentas.corriente ? 'corriente' : '');
            cli.cuenta = cli.cuentas[cli.tipoCuenta] || null;

            if (c.tarjeta && typeof window.TarjetaCredito !== 'undefined') {
                cli.tarjetaCredito = new window.TarjetaCredito(cli.generarNumeroCuenta('tarjeta'), c.tarjeta.cupo || 2000000);
                cli.tarjetaCredito.deuda = c.tarjeta.deuda || 0;
            } else {
                cli.tarjetaCredito = null;
            }

            cli.movimientos = c.movimientos || [];

            if (c.bloqueado) {
                cli.forzarBloqueo();
            }
            return cli;
        });
    }
}

function registrarCliente(id, nombre, celular, usuario, clave, confirmacion, tipoSeleccionado) {
    if (clave !== confirmacion) return 'Las claves no coinciden.';

    const usuarioNormalizado = usuario.trim().toLowerCase();
    if (!usuarioNormalizado) return 'Ingresa un nombre de usuario válido.';

    const existe = listaClientes.find(c => c.usuario.toLowerCase() === usuarioNormalizado);
    if (existe) return 'El nombre de usuario ya existe.';

    const nuevo = new Cliente(id, nombre, celular, usuarioNormalizado, clave, tipoSeleccionado);
    listaClientes.push(nuevo);
    guardarCliente();
    return 'Registro exitoso. Ya puedes iniciar sesión.';
}

function login(usuarioIngresado, claveIngresada) {
    const usuarioNormalizado = usuarioIngresado.trim().toLowerCase();
    const cliente = listaClientes.find(c => c.usuario.toLowerCase() === usuarioNormalizado);
    if (!cliente) {
        return '❌ El usuario no existe.';
    }

    const resultado = cliente.autenticar(usuarioIngresado, claveIngresada);
    if (resultado.includes('✅')) {
        sessionStorage.setItem('usuarioActivo', JSON.stringify(cliente));
    }

    guardarCliente();
    return resultado;
}

function clientePorUsuario(usuario) {
    if (!usuario) return null;
    const usuarioNormalizado = usuario.trim().toLowerCase();
    return listaClientes.find(c => c.usuario.toLowerCase() === usuarioNormalizado);
}

function limpiarCuentaAhorrosCliente(usuario) {
    const datos = localStorage.getItem('usuarios_MiPlata');
    if (!datos) return console.log('No hay clientes guardados');
    
    const crudo = JSON.parse(datos);
    const clienteIdx = crudo.findIndex(c => c.usuario === usuario);
    
    if (clienteIdx === -1) return console.log(`Cliente ${usuario} no encontrado`);
    
    if (crudo[clienteIdx].haAhorros) {
        crudo[clienteIdx].haAhorros = false;
        crudo[clienteIdx].saldoAhorros = 0;
        localStorage.setItem('usuarios_MiPlata', JSON.stringify(crudo));
        console.log(`✅ Cuenta de ahorros de ${usuario} eliminada correctamente`);
        return true;
    } else {
        console.log(`${usuario} no tenía cuenta de ahorros`);
        return false;
    }
}

window.Cliente = Cliente;
window.guardarCliente = guardarCliente;
window.cargarCliente = cargarCliente;
window.registrarCliente = registrarCliente;
window.login = login;
window.clientePorUsuario = clientePorUsuario;
window.limpiarCuentaAhorrosCliente = limpiarCuentaAhorrosCliente;

cargarCliente();
