class TarjetaCredito extends window.Cuenta {

    constructor(numeroCuenta, cupo) {
        super(numeroCuenta, 0);
        this.cupo = cupo;
        this.deuda = 0;
    }

    consultarCupo() {
        return this.cupo;
    }

    consultarDeuda() {
        return this.deuda;
    }

    actualizarCupo(nuevoCupo) {
        if (nuevoCupo <= 0) {
            return {
                success: false,
                message: 'El cupo debe ser mayor a cero.'
            };
        }
        this.cupo = nuevoCupo;
        return {
            success: true,
            message: `Cupo actualizado a $${nuevoCupo.toLocaleString('es-CO')}.`
        };
    }

    realizarCompra(monto, cuotas = 1) {
        if (monto <= 0) {
            return {
                success: false,
                message: 'Ingresa un monto válido para la compra.'
            };
        }

        if (monto > this.cupo) {
            return {
                success: false,
                message: 'Compra no autorizada. Cupo insuficiente.'
            };
        }

        const cuotaMensual = this.calcularCuotaMensual(monto, cuotas);
        this.deuda += monto;
        this.cupo -= monto;

        let interesDetalle = "0% (Sin interés)";
        if (cuotas >= 7) {
            interesDetalle = "2.3% mensual";
        } else if (cuotas >= 3 && cuotas <= 6) {
            interesDetalle = "1.9% mensual";
        }

        return {
            success: true,
            message: `Compra registrada por $${monto.toLocaleString('es-CO')} en ${cuotas} cuotas. Tasa de interés aplicada: ${interesDetalle}. Cuota mensual aproximada: $${cuotaMensual.toLocaleString('es-CO')}.`,
            monto,
            cuotas,
            cuotaMensual
        };
    }

    calcularCuotaMensual(monto, cuotas) {
        if (cuotas <= 0) {
            return monto;
        }

        if (cuotas <= 2) {
            return monto / cuotas;
        }

        let tasa;
        if (cuotas >= 7) {
            tasa = 0.023;
        } else if (cuotas >= 3 && cuotas <= 6) {
            tasa = 0.019;
        }

        if (!tasa) {
            return monto / cuotas;
        }

        const cuotaMensual = (monto * tasa) / (1 - Math.pow(1 + tasa, -cuotas));
        return cuotaMensual;
    }

    realizarPago(monto) {
        if (monto <= 0) {
            return {
                success: false,
                message: 'Ingresa un monto válido para el pago.'
            };
        }

        if (monto > this.deuda) {
            return {
                success: false,
                message: 'Pago no autorizado. El monto excede la deuda actual.'
            };
        }

        this.deuda -= monto;
        this.cupo += monto;

        return {
            success: true,
            message: `Pago realizado por $${monto.toLocaleString('es-CO')}. Deuda actual: $${this.deuda.toLocaleString('es-CO')}. Cupo disponible: $${this.cupo.toLocaleString('es-CO')}.`,
            deuda: this.deuda,
            cupo: this.cupo
        };
    }
}

window.TarjetaCredito = TarjetaCredito;

