class Cliente {
  
    #id;
    #nombreCompleto;
    #celular;
    #usuario;
    #clave;
    #intentosFallidos;
    #bloqueado;

    constructor(id, nombreCompleto, celular, usuario, clave, saldoApertura) {
        this.#id = id;
        this.#nombreCompleto = nombreCompleto;
        this.#celular = celular;
        this.#usuario = usuario;
        this.#clave = clave;
        this.#intentosFallidos = 0;
        this.#bloqueado = false;
        
        
        this.cuenta = new CuentaAhorros(id, saldoApertura); 
    }

    
    get id() { return this.#id; }
    get nombreCompleto() { return this.#nombreCompleto; }
    get usuario() { return this.#usuario; }
    get bloqueado() { return this.#bloqueado; }

    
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
        return "Datos actualizados exitosamente.";
    }

    eliminarUsuario(claveConfirmacion) {
        if (claveConfirmacion !== this.#clave) {
            return "Clave incorrecta. No se pudo eliminar el usuario.";
        }

        const indice = listaClientes.findIndex(cliente => cliente.id === this.#id);
        if (indice !== -1) {
            listaClientes.splice(indice, 1);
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
            cuenta: {
                saldo: this.cuenta.saldo,
                movimientos: this.cuenta.movimientos
            }
        };
    }
}

let listaClientes = [];

function guardarCliente() {
    localStorage.setItem("usuarios_MiPlata", JSON.stringify(listaClientes));
}

function cargarCliente() {
    const datos = localStorage.getItem("usuarios_MiPlata");
    if (datos) {
        const crudo = JSON.parse(datos);
        listaClientes = crudo.map(c => {
            const cli = new Cliente(c.identificacion, c.nombreCompleto, c.celular, c.usuario, c.clave, c.saldo);
            // Restaurar estados privados si estaban bloqueados
            if (c.bloqueado) cli.autenticar("", ""); // Forzar bloqueo si ya estaba
            return cli;
            
        });
    }
}

// --- FORMULARIO DE REGISTRO ---
function registrarCliente(id, nombre, celular, usuario, clave, confirmacion, saldo) {
    if (clave !== confirmacion) return "Las claves no coinciden.";
    
    const existe = listaClientes.find(c => c.usuario === usuario);
    if (existe) return "El nombre de usuario ya existe.";

    const nuevo = new Cliente(id, nombre, celular, usuario, clave, parseFloat(saldo));
    listaClientes.push(nuevo);
    guardarEnStorage();
    return "Registro exitoso. Ya puedes iniciar sesión.";
}

// --- FORMULARIO DE INICIO DE SESIÓN ---
function login(usuarioInput, claveInput) {
    const cliente = listaClientes.find(c => c.usuario === usuarioInput);
    
    if (!cliente) return "Usuario no encontrado.";

    const resultado = cliente.autenticar(usuarioInput, claveInput);
    guardarEnStorage(); // Guardar intentos fallidos o bloqueo

    if (resultado === "EXITO") {
        sessionStorage.setItem("usuarioActivo", JSON.stringify(cliente));
        return `✅ Bienvenido ${cliente.nombreCompleto}`;
    } else if (resultado === "BLOQUEAR_AHORA" || resultado === "BLOQUEADO") {
        return "❌ Cuenta bloqueada tras 3 intentos fallidos.";
    } else {
        return `⚠️ Datos incorrectos. Intentos restantes: ${3 - cliente.intentosFallidos}`;
    }
}

// Carga inicial
cargarDesdeStorage();