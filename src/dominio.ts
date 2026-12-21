export type MedioDePago = "qr" | "link" | "debito_automatico";
export type EstadoPago = "PENDIENTE" | "APROBADO" | "RECHAZADO";

export interface Pago {
  id: string;
  comercioId: string;
  referencia: string;
  medio: MedioDePago;
  /** Monto en centavos. Nunca usar pesos con decimales. */
  montoCentavos: number;
  moneda: "ARS";
  estado: EstadoPago;
  /** Cantidad de débitos enviados al procesador. */
  intentos: number;
  creadoEn: string;
  /** Solo en links de pago. Instante ISO 8601 en UTC. */
  venceEn?: string;
}

export interface NuevoPago {
  comercioId: string;
  referencia: string;
  medio: MedioDePago;
  montoCentavos: number;
}

export class ErrorDePago extends Error {
  constructor(
    readonly codigo: string,
    readonly status: number,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ErrorDePago";
  }
}
