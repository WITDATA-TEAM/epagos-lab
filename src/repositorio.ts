import type { Pago } from "./dominio";

/** Repositorio en memoria: los datos se pierden al reiniciar el servicio. */
export class RepositorioDePagos {
  private readonly pagos = new Map<string, Pago>();

  guardar(pago: Pago): void {
    this.pagos.set(pago.id, { ...pago });
  }

  buscar(id: string): Pago | undefined {
    const pago = this.pagos.get(id);
    return pago ? { ...pago } : undefined;
  }

  todos(): Pago[] {
    return [...this.pagos.values()].map((pago) => ({ ...pago }));
  }
}
