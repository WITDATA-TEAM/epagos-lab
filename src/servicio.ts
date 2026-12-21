import { randomUUID } from "node:crypto";
import { ErrorDePago, type MedioDePago, type NuevoPago, type Pago } from "./dominio";
import { type Procesador, TimeoutDelProcesador } from "./procesador";
import type { RepositorioDePagos } from "./repositorio";

const MEDIOS: readonly MedioDePago[] = ["qr", "link", "debito_automatico"];

export class ServicioDePagos {
  /** Resultado de cada reintento aceptado, por `idPago:clave`. En memoria, igual que los pagos. */
  private readonly reintentos = new Map<string, Promise<Pago>>();

  constructor(
    private readonly repositorio: RepositorioDePagos,
    private readonly procesador: Procesador,
    private readonly ahora: () => Date = () => new Date(),
  ) {}

  async crear(datos: NuevoPago): Promise<Pago> {
    this.validar(datos);
    const pago: Pago = {
      id: randomUUID(),
      comercioId: datos.comercioId,
      referencia: datos.referencia,
      medio: datos.medio,
      montoCentavos: datos.montoCentavos,
      moneda: "ARS",
      estado: "PENDIENTE",
      intentos: 0,
      creadoEn: this.ahora().toISOString(),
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

  async reintentar(id: string, clave: string): Promise<Pago> {
    if (!clave) {
      throw new ErrorDePago(
        "CLAVE_IDEMPOTENCIA_REQUERIDA",
        400,
        "El encabezado Idempotency-Key es obligatorio",
      );
    }
    const pago = this.consultar(id);

    // La clave se revisa antes que el estado: repetirla devuelve la respuesta de la primera vez.
    const registro = `${id}:${clave}`;
    const anterior = this.reintentos.get(registro);
    if (anterior) return anterior;

    this.verificarReintentable(pago);
    // Se marca PENDIENTE antes de llamar al procesador: mientras dure el débito, otro reintento ve 409.
    const enCurso: Pago = { ...pago, estado: "PENDIENTE" };
    this.repositorio.guardar(enCurso);
    const resultado = this.debitar(enCurso);
    this.reintentos.set(registro, resultado);
    return resultado;
  }

  private verificarReintentable(pago: Pago): void {
    if (pago.medio !== "debito_automatico" || pago.estado !== "RECHAZADO") {
      throw new ErrorDePago(
        "PAGO_NO_REINTENTABLE",
        409,
        "Solo se reintentan débitos automáticos rechazados",
      );
    }
  }

  private async debitar(pago: Pago): Promise<Pago> {
    try {
      const resultado = await this.procesador.debitar(pago);
      const actualizado: Pago = { ...pago, estado: resultado, intentos: pago.intentos + 1 };
      this.repositorio.guardar(actualizado);
      return actualizado;
    } catch (error) {
      if (!(error instanceof TimeoutDelProcesador)) throw error;
      // El procesador pudo haber cobrado: el resultado es desconocido, así que queda PENDIENTE (no reintentable).
      this.repositorio.guardar({ ...pago, estado: "PENDIENTE", intentos: pago.intentos + 1 });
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
    if (!Number.isSafeInteger(datos.montoCentavos) || datos.montoCentavos <= 0) {
      throw new ErrorDePago("MONTO_INVALIDO", 400, "montoCentavos debe ser un entero positivo");
    }
  }
}
