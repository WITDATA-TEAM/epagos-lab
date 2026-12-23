> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# RFC-001 — Arquitectura del servicio de pagos
Estado: aceptado · Autor: equipo de Pagos

## Contexto
Necesitamos un servicio chico, fácil de testear y de entender, que permita crear pagos, consultarlos y reintentar débitos rechazados. En esta etapa no hay base de datos ni procesador real.

## Opciones consideradas
1. Framework web completo con ORM. Descartado: demasiada superficie para el tamaño actual.
2. `node:http` sin framework, capas con inyección por constructor. Elegido.
3. Funciones serverless por endpoint. Descartado por ahora: complica los tests locales.

## Diseño
Capas: `http.ts` enruta y traduce errores; `servicio.ts` concentra reglas y validaciones; `procesador.ts` define la interfaz del procesador y un simulador; `repositorio.ts` guarda en memoria y devuelve copias; `dominio.ts` tiene tipos y el error de dominio.

El servicio recibe el reloj inyectado para que los tests controlen el tiempo. El único error que cruza a HTTP es `ErrorDePago`, con código y status; cualquier otro es 500.

## Endpoints
- `POST /pagos` crea. Si es débito automático, debita en el momento.
- `GET /pagos/:id` consulta.
- `POST /pagos/:id/reintentos` reintenta un débito rechazado.

## Simulador
El resultado depende de los últimos dos dígitos del monto: 97 rechaza y después aprueba, 98 rechaza y después cobra sin responder, 99 rechaza siempre, el resto aprueba.

## Consecuencias
Los datos se pierden al reiniciar. Antes de producción hay que definir persistencia y el procesador real.
