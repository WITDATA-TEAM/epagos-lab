import { randomUUID } from "node:crypto";
import { ErrorDePago, type MedioDePago, type NuevoPago, type Pago } from "./dominio";
import { type Procesador, TimeoutDelProcesador } from "./procesador";
import type { RepositorioDePagos } from "./repositorio";

const MEDIOS: readonly MedioDePago[] = ["qr", "link", "debito_automatico"];
const MS_POR_HORA = 60 * 60 * 1000;

export class ServicioDePagos {
  constructor(
    private readonly repositorio: RepositorioDePagos,
    private readonly procesador: Procesador,
    private readonly ahora: () => Date = () => new Date(),
    private readonly vigenciaLinkHoras = 24,
  ) {}

  async crear(datos: NuevoPago): Promise<Pago> {
    this.validar(datos);
    const creado = this.ahora();
    const pago: Pago = {
      id: randomUUID(),
      comercioId: datos.comercioId,
      referencia: datos.referencia,
      medio: datos.medio,
      montoCentavos: datos.montoCentavos,
      moneda: "ARS",
      estado: "PENDIENTE",
      intentos: 0,
      creadoEn: creado.toISOString(),
      ...(datos.medio === "link" && {
        venceEn: new Date(creado.getTime() + this.vigenciaLinkHoras * MS_POR_HORA).toISOString(),
      }),
    };
    this.repositorio.guardar(pago);

    // QR y link quedan pendientes hasta que paga el cliente. El débito se envía en el momento.
    return pago.medio === "debito_automatico" ? this.debitar(pago) : pago;
  }

  consultar(id: string): Pago {
    const pago = this.repositorio.buscar(id);
    if (!pago) throw new ErrorDePago("PAGO_NO_ENCONTRADO", 404, `No existe el pago ${id}`);
    return pago;
  }

  async reintentar(id: string): Promise<Pago> {
    const pago = this.consultar(id);
    if (pago.medio !== "debito_automatico" || pago.estado !== "RECHAZADO") {
      throw new ErrorDePago(
        "PAGO_NO_REINTENTABLE",
        409,
        "Solo se reintentan débitos automáticos rechazados",
      );
    }
    return this.debitar(pago);
  }

  private async debitar(pago: Pago): Promise<Pago> {
    try {
      const resultado = await this.procesador.debitar(pago);
      const actualizado: Pago = { ...pago, estado: resultado, intentos: pago.intentos + 1 };
      this.repositorio.guardar(actualizado);
      return actualizado;
    } catch (error) {
      if (!(error instanceof TimeoutDelProcesador)) throw error;
      throw new ErrorDePago("PROCESADOR_SIN_RESPUESTA", 504, error.message);
    }
  }

  private validar(datos: NuevoPago): void {
    if (!datos.comercioId || !datos.referencia) {
      throw new ErrorDePago("DATOS_INVALIDOS", 400, "comercioId y referencia son obligatorios");
    }
    if (!MEDIOS.includes(datos.medio)) {
      throw new ErrorDePago("MEDIO_INVALIDO", 400, `medio debe ser uno de: ${MEDIOS.join(", ")}`);
    }
    if (typeof datos.montoCentavos !== "number" || datos.montoCentavos < 0) {
      throw new ErrorDePago("MONTO_INVALIDO", 400, "montoCentavos debe ser un número positivo");
    }
  }
}
