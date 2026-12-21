import { armarServicio, debito } from "./ayudas";

describe("vencimiento de links", () => {
  it("CA-1: informa el vencimiento 24 horas después de crear el link", async () => {
    const { servicio } = armarServicio();
    const pago = await servicio.crear(debito({ medio: "link" }));
    expect(pago.venceEn).toBe("2030-01-16T12:00:00.000Z");
  });
});
