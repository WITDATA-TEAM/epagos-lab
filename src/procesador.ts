import type { Pago } from "./dominio";

export type ResultadoDebito = "APROBADO" | "RECHAZADO";

/** El procesador no respondió a tiempo: no sabemos si el débito se hizo o no. */
export class TimeoutDelProcesador extends Error {
  constructor() {
    super("El procesador no respondió a tiempo");
    this.name = "TimeoutDelProcesador";
  }
}

export interface Procesador {
  debitar(pago: Pago): Promise<ResultadoDebito>;
}

/**
 * Procesador simulado. El resultado depende de los dos últimos dígitos del monto:
 *   97 → rechaza el primer débito y aprueba los siguientes
 *   98 → rechaza el primer débito; en los siguientes cobra, pero no responde (timeout)
 *   99 → rechaza siempre
 *   otro → aprueba
 */
export class ProcesadorSimulado implements Procesador {
  /** Ids de pago de cada débito recibido, en orden. Sirve para detectar cobros de más. */
  readonly debitos: string[] = [];

  constructor(private readonly demoraMs = 5) {}

  async debitar(pago: Pago): Promise<ResultadoDebito> {
    const esPrimero = !this.debitos.includes(pago.id);
    this.debitos.push(pago.id);
    await new Promise((listo) => setTimeout(listo, this.demoraMs));

    const terminacion = pago.montoCentavos % 100;
    if (terminacion === 99) return "RECHAZADO";
    if (terminacion === 97) return esPrimero ? "RECHAZADO" : "APROBADO";
    if (terminacion === 98) {
      if (esPrimero) return "RECHAZADO";
      throw new TimeoutDelProcesador();
    }
    return "APROBADO";
  }
}
