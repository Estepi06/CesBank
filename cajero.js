class Cliente {
    constructor(nombreCompleto, usuario, clave, saldoApertura) {
        this.nombreCompleto = nombreCompleto; 
        this.usuario = usuario; 
        this.clave = clave; 
        this.intentosFallidos = 0; 
        this.bloqueado = false; 
        
        this.cuenta = new CuentaAhorros(saldoApertura); 
    }

    autenticar(usuarioIngresado, claveIngresada) {
        if (this.bloqueado) {
            return "🚨 Cuenta bloqueada. Por favor, comunicate con tu banco."; // 
        }

        if (this.usuario === usuarioIngresado && this.clave === claveIngresada) {
            this.intentosFallidos = 0; 
            
            return `✅ Bienvenido/a, ${this.nombreCompleto}. Saldo actual: $${this.cuenta.saldo}`;
        } else {
            this.intentosFallidos++; 
            
            if (this.intentosFallidos >= 3) {
                this.bloqueado = true; 
                return "❌ Cuenta bloqueada tras 3 intentos fallidos.";
            }
            
            
            return `⚠️ Usuario o contraseña incorrectos. Intentos restantes: ${3 - this.intentosFallidos}`;
        }
    }
}