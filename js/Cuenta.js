class Cuenta {

    #numeroCuenta;
    #saldo;

    constructor(numeroCuenta, saldo) {
        this.#numeroCuenta = numeroCuenta;
        this.#saldo = saldo;
    }

    get numeroCuenta() {
        return this.#numeroCuenta;
    }

    get saldo() {
        return this.#saldo;
    }

    set saldo(saldo) {
        this.#saldo = saldo;
    }

    consultarSaldo() {
        return this.#saldo;
    }

    realizarDeposito(monto) {
        this.#saldo += monto;
        return {
            success: true,
            message: `Consignación exitosa de $${monto.toLocaleString('es-CO')}.`
        };
    }

    realizarConsignacion(monto) {
        return this.realizarDeposito(monto);
    }

    realizarRetiro(monto) {
        this.#saldo -= monto;
        return {
            success: true,
            message: `Retiro exitoso. Se descontaron $${monto.toLocaleString('es-CO')}.`
        };
    }
}

window.Cuenta = Cuenta;
