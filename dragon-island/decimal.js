/* Medievalville fixed-point Decimal helper (6 decimal places). */
class Decimal{constructor(v=0){this.n=BigInt(Math.round(Number(v)*1e6))}plus(v){return Decimal.raw(this.n+new Decimal(v).n)}minus(v){return Decimal.raw(this.n-new Decimal(v).n)}times(v){return Decimal.raw(this.n*new Decimal(v).n/1000000n)}div(v){let x=new Decimal(v).n;if(x===0n)throw Error('Division by zero');return Decimal.raw(this.n*1000000n/x)}toNumber(){return Number(this.n)/1e6}toString(){return this.toNumber().toString()}static raw(n){let d=Object.create(Decimal.prototype);d.n=n;return d}}
window.Decimal=Decimal;
