import Cuenta from "./Cuenta.js";

class TarjetaCredito extends Cuenta {

    constructor(numeroCuenta, cupo) {
        super(numeroCuenta, 0);
        this.cupo = cupo;
        this.deuda = 0;
    }   

    realizarCompra(monto, cuotas) {

        if (monto > this.cupo ) {
            console.log("Compra no autorizada. Cupo insuficiente.");
            return;
        }else { 
            this.deuda += monto;
            this.cupo -= monto;
            console.log(`Compra realizada por $${monto} en ${cuotas} cuotas. Deuda actual: $${this.deuda}. Cupo restante: $${this.cupo}.`);
            this.calcularCuotaMensual(monto, cuotas)
        }
    }

    calcularCuotaMensual(monto, cuotas) {
        
        let tasa;

        if (cuotas > 7) {
            tasa = 0.023;
        } else if (cuotas >= 3 && cuotas <= 6) {
            tasa = 0.019;
        }else {
            return monto/cuotas;
        }

        let cuotaMensual = (monto * tasa) / (1-(1 + tasa)**(-cuotas)); 

        return cuotaMensual;
    }

    realizarPago(monto) {

        if (monto > this.deuda) {
            console.log("Pago no autorizado. El monto excede la deuda actual.");
            return;
        }else {
            this.deuda -= monto;
            this.cupo += monto;
            console.log(`Pago realizado por $${monto}. Deuda actual: $${this.deuda}. Cupo disponible: $${this.cupo}.`);
        }

    }

}

export default TarjetaCredito;