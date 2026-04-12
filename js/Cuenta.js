class Cuenta {

    #numeroCuenta;
    #saldo;

    constructor(numeroCuenta, saldo) {
        this.#numeroCuenta = numeroCuenta;
        this.#saldo = saldo;
    }

    get numeroCuenta(){return this.#numeroCuenta;}
    get saldo(){return this.#saldo;}

    set saldo(saldo){this.#saldo = saldo;}

    consultarSaldo(){ return this.#saldo;}

    realizarDeposito(monto){
        this.#saldo += monto;
    }
    realizarRetiro(monto){
        this.#saldo -= monto;
    }   


}

export default Cuenta;
