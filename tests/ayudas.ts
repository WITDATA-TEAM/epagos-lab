import type { NuevoPago } from "../src/dominio";
import { ProcesadorSimulado } from "../src/procesador";
import { RepositorioDePagos } from "../src/repositorio";
import { ServicioDePagos } from "../src/servicio";

export const FECHA_BASE = new Date("2030-01-15T12:00:00.000Z");

export function debito(cambios: Partial<NuevoPago> = {}): NuevoPago {
  return {
    comercioId: "comercio-demo",
    referencia: "cuota-001",
    medio: "debito_automatico",
    montoCentavos: 150000,
    ...cambios,
  };
}

export function armarServicio() {
  const reloj = { ahora: FECHA_BASE };
  const repositorio = new RepositorioDePagos();
  const procesador = new ProcesadorSimulado(1);
  const servicio = new ServicioDePagos(repositorio, procesador, () => reloj.ahora);
  return { servicio, repositorio, procesador, reloj };
}
