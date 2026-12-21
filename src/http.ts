import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { ErrorDePago, type NuevoPago } from "./dominio";
import type { ServicioDePagos } from "./servicio";

const RUTA_PAGO = /^\/pagos\/([^/]+)$/;
const RUTA_REINTENTOS = /^\/pagos\/([^/]+)\/reintentos$/;

export function crearServidor(servicio: ServicioDePagos): Server {
  return createServer(async (req, res) => {
    try {
      await enrutar(servicio, req, res);
    } catch (error) {
      if (error instanceof ErrorDePago) {
        responder(res, error.status, { codigo: error.codigo, mensaje: error.message });
        return;
      }
      console.error(error);
      responder(res, 500, { codigo: "ERROR_INTERNO", mensaje: "Error inesperado" });
    }
  });
}

async function enrutar(
  servicio: ServicioDePagos,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");

  if (req.method === "POST" && pathname === "/pagos") {
    const datos = (await leerJson(req)) as NuevoPago;
    return responder(res, 201, await servicio.crear(datos));
  }

  const consulta = RUTA_PAGO.exec(pathname);
  if (req.method === "GET" && consulta?.[1]) {
    return responder(res, 200, servicio.consultar(consulta[1]));
  }

  const reintento = RUTA_REINTENTOS.exec(pathname);
  if (req.method === "POST" && reintento?.[1]) {
    return responder(res, 200, await servicio.reintentar(reintento[1], String(req.headers["idempotency-key"] ?? "")));
  }

  throw new ErrorDePago("RUTA_NO_ENCONTRADA", 404, `${req.method} ${pathname} no existe`);
}

async function leerJson(req: IncomingMessage): Promise<object> {
  const partes: Buffer[] = [];
  for await (const parte of req) partes.push(parte as Buffer);
  try {
    const cuerpo: unknown = JSON.parse(Buffer.concat(partes).toString("utf8"));
    if (typeof cuerpo === "object" && cuerpo !== null) return cuerpo;
  } catch {
    // Cae en el mismo error que un cuerpo que no es un objeto.
  }
  throw new ErrorDePago("JSON_INVALIDO", 400, "El cuerpo debe ser un objeto JSON");
}

function responder(res: ServerResponse, status: number, cuerpo: unknown): void {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(cuerpo));
}
