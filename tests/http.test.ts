import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { crearServidor } from "../src/http";
import { armarServicio, debito } from "./ayudas";

let servidor: Server;
let base: string;

beforeEach(async () => {
  servidor = crearServidor(armarServicio().servicio);
  await new Promise<void>((listo) => servidor.listen(0, "127.0.0.1", listo));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

afterEach(async () => {
  await new Promise((listo) => servidor.close(listo));
});

const postear = (ruta: string, cuerpo?: unknown, headers: Record<string, string> = {}) =>
  fetch(base + ruta, { method: "POST", headers, body: cuerpo ? JSON.stringify(cuerpo) : undefined });

it("crea, consulta y reintenta un débito", async () => {
  const creado = await postear("/pagos", debito({ montoCentavos: 150097 }));
  expect(creado.status).toBe(201);
  const { id } = (await creado.json()) as { id: string };

  const reintento = await postear(`/pagos/${id}/reintentos`, undefined, { "idempotency-key": "clave-1" });
  expect(reintento.status).toBe(200);

  const consulta = await fetch(`${base}/pagos/${id}`);
  expect(await consulta.json()).toMatchObject({ id, estado: "APROBADO", intentos: 2 });
});

it("responde 400 si el cuerpo no es JSON", async () => {
  const respuesta = await fetch(`${base}/pagos`, { method: "POST", body: "{roto" });
  expect(respuesta.status).toBe(400);
  expect(await respuesta.json()).toMatchObject({ codigo: "JSON_INVALIDO" });
});

it.each([0, 1500.5])("responde 400 MONTO_INVALIDO con monto %p", async (montoCentavos) => {
  const respuesta = await postear("/pagos", debito({ montoCentavos }));
  expect(respuesta.status).toBe(400);
  expect(await respuesta.json()).toMatchObject({ codigo: "MONTO_INVALIDO" });
});

it("responde 404 en una ruta desconocida", async () => {
  expect((await fetch(`${base}/otra`)).status).toBe(404);
});

it("dos reintentos simultáneos con la misma clave responden igual", async () => {
  const creado = await postear("/pagos", debito({ montoCentavos: 150097 }));
  const { id } = (await creado.json()) as { id: string };
  const headers = { "idempotency-key": "clave-1" };

  const [a, b] = await Promise.all([
    postear(`/pagos/${id}/reintentos`, undefined, headers),
    postear(`/pagos/${id}/reintentos`, undefined, headers),
  ]);

  expect([a.status, b.status]).toEqual([200, 200]);
  expect(await a.json()).toEqual(await b.json());
  expect(await (await fetch(`${base}/pagos/${id}`)).json()).toMatchObject({ intentos: 2 });
});

it("responde 400 CLAVE_IDEMPOTENCIA_REQUERIDA si falta el encabezado", async () => {
  const creado = await postear("/pagos", debito({ montoCentavos: 150097 }));
  const { id } = (await creado.json()) as { id: string };

  const respuesta = await postear(`/pagos/${id}/reintentos`);

  expect(respuesta.status).toBe(400);
  expect(await respuesta.json()).toMatchObject({ codigo: "CLAVE_IDEMPOTENCIA_REQUERIDA" });
});
