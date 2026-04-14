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
              
       if (tipoCuenta === "ahorros") {
            this.cuenta = new CuentaAhorros(id, 0);
        } else if (tipoCuenta === "corriente") {
            this.cuenta = new CuentaCorriente(id, 0);
        } else {
            
            this.cuenta = new CuentaAhorros(id, 0);
        }
    
    }

    get id() { return this.#id; }
    get nombreCompleto() { return this.#nombreCompleto; }
    get usuario() { return this.#usuario; }
    get bloqueado() { return this.#bloqueado; }

    
    forzarBloqueo() {
        this.#bloqueado = true;
        this.#intentosFallidos = 3;
    }

    autenticar(usuarioIngresado, claveIngresada) {
        if (this.#bloqueado) {
            return "🚨 Cuenta bloqueada. Por favor, comunicate con tu banco.";
        }

        if (this.#usuario === usuarioIngresado && this.#clave === claveIngresada) {
            this.#intentosFallidos = 0;
            return `✅ Bienvenido/a, ${this.#nombreCompleto}. Saldo actual: $${this.cuenta.saldo}`;
        } else {
            this.#intentosFallidos++;
            if (this.#intentosFallidos >= 3) {
                this.#bloqueado = true;
                return "❌ Cuenta bloqueada tras 3 intentos fallidos.";
            }
            return `⚠️ Usuario o contraseña incorrectos. Intentos restantes: ${3 - this.#intentosFallidos}`;
        }
    }

    editarPerfil(nuevoNombre, nuevoCelular) {
        this.#nombreCompleto = nuevoNombre;
        this.#celular = nuevoCelular;
        guardarCliente(); 
        return "Datos actualizados exitosamente.";
    }

    eliminarUsuario(claveConfirmacion) {
        if (claveConfirmacion !== this.#clave) {
            return "Clave incorrecta. No se pudo eliminar el usuario.";
        }

        const indice = listaClientes.findIndex(cliente => cliente.id === this.#id);
        if (indice !== -1) {
            listaClientes.splice(indice, 1);
            guardarCliente();   
            return "Usuario eliminado exitosamente.";
        }
        return "Usuario no encontrado.";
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
            saldo: this.cuenta.saldo,
            tipoCuenta: this.cuenta instanceof CuentaAhorros ? "ahorros" : "corriente"
            
        };
    }
}


let listaClientes = [];

export function guardarCliente() {
    localStorage.setItem("usuarios_MiPlata", JSON.stringify(listaClientes));
}

export function cargarCliente() {
    const datos = localStorage.getItem("usuarios_MiPlata");
    if (datos) {
        const crudo = JSON.parse(datos);
        listaClientes = crudo.map(c => {
            const cli = new Cliente(c.id, c.nombreCompleto, c.celular, c.usuario, c.clave, c.tipoCuenta);
           
            cli.cuenta.saldo = c.saldoActual || 0;
            if (c.bloqueado) {
                cli.forzarBloqueo(); 
            }
            return cli;
        });
    }
}

export function registrarCliente(id, nombre, celular, usuario, clave, confirmacion, tipoSeleccionado) {
    if (clave !== confirmacion) return "Las claves no coinciden.";
    
   
    const existe = listaClientes.find(c => c.usuario === usuario);
    if (existe) return "El nombre de usuario ya existe.";

    const nuevo = new Cliente(id, nombre, celular, usuario, clave, tipoSeleccionado);
    listaClientes.push(nuevo);
    guardarCliente();
    return "Registro exitoso. Ya puedes iniciar sesión.";
}

export function login(usuarioIngresado, claveIngresada) {
    const cliente = listaClientes.find(c => c.usuario === usuarioIngresado);
    
    if (!cliente) {
        return "❌ El usuario no existe.";
    }

    const resultado = cliente.autenticar(usuarioIngresado, claveIngresada);
    
    if (resultado.includes("✅")) {
        sessionStorage.setItem("usuarioActivo", JSON.stringify(cliente));
    }
    
    guardarCliente(); 
    return resultado;
}

export function clientePorUsuario(usuario) {
    return listaClientes.find(c => c.usuario === usuario);
}

cargarCliente();
