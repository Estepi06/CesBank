import { Cuenta } from "./Cuenta.js"

export class CuentaAhorros extends Cuenta {

    constructor(numeroCuenta, saldo) {
        super(numeroCuenta, saldo);
        this.tasaInteres = 0.015;
    }

    realizarRetiro(monto) {
        const totalADescontar = monto + (monto * this.tasaInteres);

        if (totalADescontar > this.saldo) {
            return {
                success: false,
                message: "Monto a retirar excede el saldo disponible. 🙅‍♂️",
                total: totalADescontar
            };
        }

        super.realizarRetiro(totalADescontar);
        return {
            success: true,
            message: `Retiro exitoso. Se descontaron $${totalADescontar.toLocaleString('es-CO')} (incluye comisión).`,
            monto,
            total: totalADescontar
        };
    }

}



