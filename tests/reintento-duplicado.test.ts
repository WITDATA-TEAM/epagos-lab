import { armarServicio, debito } from "./ayudas";

const cobrosDe = (debitos: string[], id: string) => debitos.filter((d) => d === id).length;

describe("US1: un solo reintento en curso por pago", () => {
  it("dos reintentos simultáneos envían un solo débito nuevo", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150097 }));

    const [primero, segundo] = await Promise.allSettled([
      servicio.reintentar(rechazado.id, "clave-1"),
      servicio.reintentar(rechazado.id, "clave-2"),
    ]);

    expect(primero.status).toBe("fulfilled");
    expect(segundo).toMatchObject({
      status: "rejected",
      reason: { codigo: "PAGO_NO_REINTENTABLE", status: 409 },
    });
    // El débito original más un solo reintento.
    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(2);
  });

  it("un reintento en curso rechaza otro sin llamar al procesador", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150097 }));

    const enCurso = servicio.reintentar(rechazado.id, "clave-3");
    await expect(servicio.reintentar(rechazado.id, "clave-4")).rejects.toMatchObject({
      codigo: "PAGO_NO_REINTENTABLE",
      status: 409,
    });
    await enCurso;

    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(2);
  });
});

describe("US2: un timeout deja el resultado desconocido", () => {
  it("tras un timeout el pago queda PENDIENTE y no se vuelve a reintentar", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150098 }));

    await expect(servicio.reintentar(rechazado.id, "clave-5")).rejects.toMatchObject({
      codigo: "PROCESADOR_SIN_RESPUESTA",
      status: 504,
    });
    expect(servicio.consultar(rechazado.id)).toMatchObject({ estado: "PENDIENTE", intentos: 2 });

    await expect(servicio.reintentar(rechazado.id, "clave-6")).rejects.toMatchObject({
      codigo: "PAGO_NO_REINTENTABLE",
      status: 409,
    });
    expect(servicio.consultar(rechazado.id)).toMatchObject({ estado: "PENDIENTE", intentos: 2 });
    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(2);
  });

  it("un reintento rechazado admite otro reintento", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150099 }));

    expect(await servicio.reintentar(rechazado.id, "clave-7")).toMatchObject({ estado: "RECHAZADO", intentos: 2 });
    expect(await servicio.reintentar(rechazado.id, "clave-8")).toMatchObject({ estado: "RECHAZADO", intentos: 3 });
    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(3);
  });

  it("un reintento que el procesador responde actualiza el estado y los intentos", async () => {
    const { servicio } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150097 }));

    expect(await servicio.reintentar(rechazado.id, "clave-9")).toMatchObject({ estado: "APROBADO", intentos: 2 });
  });
});

describe("US3: clave de idempotencia obligatoria", () => {
  it("dos reintentos simultáneos con la misma clave envían un solo débito y responden igual", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150097 }));

    const [a, b] = await Promise.all([
      servicio.reintentar(rechazado.id, "clave-1"),
      servicio.reintentar(rechazado.id, "clave-1"),
    ]);

    expect(a).toEqual(b);
    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(2);
  });

  it("repetir la misma clave después de terminar devuelve el mismo resultado sin otro débito", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150097 }));

    const primera = await servicio.reintentar(rechazado.id, "clave-1");
    const repetida = await servicio.reintentar(rechazado.id, "clave-1");

    expect(repetida).toEqual(primera);
    expect(primera).toMatchObject({ estado: "APROBADO", intentos: 2 });
    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(2);
  });

  it("sin clave responde 400 antes de revisar el pago y sin llamar al procesador", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150097 }));

    await expect(servicio.reintentar(rechazado.id, "")).rejects.toMatchObject({
      codigo: "CLAVE_IDEMPOTENCIA_REQUERIDA",
      status: 400,
    });
    await expect(servicio.reintentar("inexistente", "")).rejects.toMatchObject({
      codigo: "CLAVE_IDEMPOTENCIA_REQUERIDA",
    });
    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(1);
  });

  it("la misma clave en dos pagos distintos son dos reintentos distintos", async () => {
    const { servicio, procesador } = armarServicio();
    const uno = await servicio.crear(debito({ montoCentavos: 150097 }));
    const otro = await servicio.crear(debito({ montoCentavos: 150097, referencia: "cuota-002" }));

    await servicio.reintentar(uno.id, "clave-1");
    await servicio.reintentar(otro.id, "clave-1");

    expect(cobrosDe(procesador.debitos, uno.id)).toBe(2);
    expect(cobrosDe(procesador.debitos, otro.id)).toBe(2);
  });

  it("repetir la misma clave después de un timeout repite el 504 sin otro débito", async () => {
    const { servicio, procesador } = armarServicio();
    const rechazado = await servicio.crear(debito({ montoCentavos: 150098 }));

    await expect(servicio.reintentar(rechazado.id, "clave-1")).rejects.toMatchObject({ status: 504 });
    await expect(servicio.reintentar(rechazado.id, "clave-1")).rejects.toMatchObject({
      codigo: "PROCESADOR_SIN_RESPUESTA",
      status: 504,
    });
    expect(cobrosDe(procesador.debitos, rechazado.id)).toBe(2);
  });
});
