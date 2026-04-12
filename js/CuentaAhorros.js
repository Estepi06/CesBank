import Cuenta from "./Cuenta.js";

class CuentaAhorros extends Cuenta {

    constructor(numeroCuenta, saldo) {
        super(numeroCuenta, saldo);
        this.tasaInteres = 0.015;
    }

    realizarRetiro (monto) {

        if (monto > this.saldo) {
            console.log("Monto a retirar excede el saldo disponible. 🙅‍♂️");
            return;
        }else {
        let totalADescontar = monto + (monto * this.tasaInteres);
        super.realizarRetiro(totalADescontar);
        }
    }

}

export default CuentaAhorros;


