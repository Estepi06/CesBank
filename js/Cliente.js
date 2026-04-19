import { Cuenta } from './Cuenta.js';
import { CuentaAhorros } from './CuentaAhorros.js';
import { CuentaCorriente } from './CuentaCorriente.js';
import { TarjetaCredito } from './TarjetaCredito.js';

export class Cliente {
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

        this.cuentas = {
            ahorros: new CuentaAhorros(id, 0),
            corriente: new CuentaCorriente(id, 0)
        };

        this.tipoCuenta = tipoCuenta === 'corriente' ? 'corriente' : 'ahorros';
        this.cuenta = this.cuentas[this.tipoCuenta];
        this.tarjetaCredito = new TarjetaCredito(id, 2000000);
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
            saldoAhorros: this.cuentas.ahorros.saldo,
            saldoCorriente: this.cuentas.corriente.saldo,
            tipoCuenta: this.tipoCuenta,
            tarjeta: {
                cupo: this.tarjetaCredito.cupo,
                deuda: this.tarjetaCredito.deuda
            }
        };
    }
}

let listaClientes = [];

export function guardarCliente() {
    localStorage.setItem('usuarios_MiPlata', JSON.stringify(listaClientes));
}

export function cargarCliente() {
    const datos = localStorage.getItem('usuarios_MiPlata');
    if (datos) {
        const crudo = JSON.parse(datos);
        listaClientes = crudo.map(c => {
            const cli = new Cliente(c.id, c.nombreCompleto, c.celular, c.usuario, c.clave, c.tipoCuenta);
            cli.cuentas.ahorros.saldo = c.saldoAhorros || 0;
            cli.cuentas.corriente.saldo = c.saldoCorriente || 0;
            cli.tipoCuenta = c.tipoCuenta || 'ahorros';
            cli.cuenta = cli.cuentas[cli.tipoCuenta];

            if (c.tarjeta) {
                cli.tarjetaCredito.cupo = c.tarjeta.cupo || 2000000;
                cli.tarjetaCredito.deuda = c.tarjeta.deuda || 0;
            }

            if (c.bloqueado) {
                cli.forzarBloqueo();
            }
            return cli;
        });
    }
}

export function registrarCliente(id, nombre, celular, usuario, clave, confirmacion, tipoSeleccionado) {
    if (clave !== confirmacion) return 'Las claves no coinciden.';

    const existe = listaClientes.find(c => c.usuario === usuario);
    if (existe) return 'El nombre de usuario ya existe.';

    const nuevo = new Cliente(id, nombre, celular, usuario, clave, tipoSeleccionado);
    listaClientes.push(nuevo);
    guardarCliente();
    return 'Registro exitoso. Ya puedes iniciar sesión.';
}

export function login(usuarioIngresado, claveIngresada) {
    const cliente = listaClientes.find(c => c.usuario === usuarioIngresado);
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

export function clientePorUsuario(usuario) {
    return listaClientes.find(c => c.usuario === usuario);
}

cargarCliente();
