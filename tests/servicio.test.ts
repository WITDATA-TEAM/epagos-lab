import type { MedioDePago } from "../src/dominio";
import { armarServicio, debito, FECHA_BASE } from "./ayudas";

describe("crear pago", () => {
  it("aprueba un débito automático", async () => {
    const { servicio } = armarServicio();
    const pago = await servicio.crear(debito());
    expect(pago).toMatchObject({ estado: "APROBADO", intentos: 1, montoCentavos: 150000 });
    expect(pago.creadoEn).toBe(FECHA_BASE.toISOString());
  });

  it.each<MedioDePago>(["qr", "link"])("deja pendiente un pago por %s", async (medio) => {
    const { servicio, procesador } = armarServicio();
    const pago = await servicio.crear(debito({ medio }));
    expect(pago).toMatchObject({ estado: "PENDIENTE", intentos: 0 });
    expect(procesador.debitos).toHaveLength(0);
  });

  it("rechaza un medio de pago desconocido", async () => {
    const { servicio } = armarServicio();
    await expect(servicio.crear(debito({ medio: "cheque" as MedioDePago }))).rejects.toMatchObject({
      codigo: "MEDIO_INVALIDO",
      status: 400,
    });
  });

  it.each<[string, unknown]>([
    ["cero", 0],
    ["negativo", -1],
    ["con decimales", 1500.5],
    ["menor a un centavo", 0.5],
    ["un string", "1500"],
    ["ausente", undefined],
    ["fuera del rango seguro", Number.MAX_SAFE_INTEGER + 1],
  ])("rechaza un monto %s sin guardar ni debitar", async (_caso, monto) => {
    const { servicio, repositorio, procesador } = armarServicio();
    await expect(
      servicio.crear(debito({ montoCentavos: monto as number })),
    ).rejects.toMatchObject({ codigo: "MONTO_INVALIDO", status: 400 });
    expect(repositorio.todos()).toHaveLength(0);
    expect(procesador.debitos).toHaveLength(0);
  });

  it("acepta el monto mínimo de un centavo", async () => {
    const { servicio } = armarServicio();
    const pago = await servicio.crear(debito({ montoCentavos: 1 }));
    expect(pago).toMatchObject({ estado: "APROBADO", montoCentavos: 1 });
  });
});

describe("consultar pago", () => {
  it("devuelve el pago guardado", async () => {
    const { servicio } = armarServicio();
    const pago = await servicio.crear(debito());
    expect(servicio.consultar(pago.id)).toEqual(pago);
  });

  it("falla si el pago no existe", () => {
    const { servicio } = armarServicio();
    expect(() => servicio.consultar("inexistente")).toThrow("No existe el pago");
  });
});

describe("reintentar débito", () => {
  it("aprueba en el segundo intento", async () => {
    const { servicio } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150097 }));
    expect(rechazado.estado).toBe("RECHAZADO");
    expect(await servicio.reintentar(rechazado.id, "clave-1")).toMatchObject({ estado: "APROBADO", intentos: 2 });
  });

  it("no reintenta un pago aprobado", async () => {
    const { servicio } = armarServicio();
    const aprobado = await servicio.crear(debito());
    await expect(servicio.reintentar(aprobado.id, "clave-1")).rejects.toMatchObject({
      codigo: "PAGO_NO_REINTENTABLE",
      status: 409,
    });
  });
});
