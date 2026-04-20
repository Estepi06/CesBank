class CuentaCorriente extends window.Cuenta {

    constructor(numeroCuenta, saldo) {
        super(numeroCuenta, saldo);
        this.sobregiro = 0.20;
    }

    realizarRetiro(monto) {
        const saldoDisponible = Math.max(this.saldo, 0);
        const limite = saldoDisponible * (1 + this.sobregiro);

        if (monto > limite) {
            return {
                success: false,
                message: `Monto a retirar excede el saldo disponible y el sobregiro permitido. Limite: $${limite.toLocaleString('es-CO')}. 🙅‍♂️`,
                limite
            };
        }

        super.realizarRetiro(monto);
        return {
            success: true,
            message: `Retiro exitoso. Se descontaron $${monto.toLocaleString('es-CO')}.`,
            monto
        };
    }

}

window.CuentaCorriente = CuentaCorriente;


    