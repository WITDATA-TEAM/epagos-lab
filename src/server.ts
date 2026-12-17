import { crearServidor } from "./http";
import { ProcesadorSimulado } from "./procesador";
import { RepositorioDePagos } from "./repositorio";
import { ServicioDePagos } from "./servicio";

const puerto = Number(process.env.PUERTO ?? 3000);
const servicio = new ServicioDePagos(new RepositorioDePagos(), new ProcesadorSimulado());

crearServidor(servicio).listen(puerto, () => {
  console.log(`epagos-lab escuchando en http://localhost:${puerto}`);
});
