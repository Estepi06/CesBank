import Cuenta from "./Cuenta.js";

class CuentaCorriente extends Cuenta {

    constructor(numeroCuenta, saldo) {
        super(numeroCuenta, saldo);
        this.sobregiro = 0.20;
    }

    realizarRetiro (monto) {

        if (monto > this.saldo * (1 + this.sobregiro)) {

            console.log("Monto a retirar excede el saldo disponible y el sobregiro permitido. no puedes retirar. 🙅‍♂️");

            return;
        }else { 
        super.realizarRetiro(monto);
        }
    }           

}

export default CuentaCorriente;


    