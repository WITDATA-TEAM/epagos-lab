# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Servicio de pagos **ficticio** para capacitación en Claude Code y Spec-Driven Development. Guarda todo en memoria, simula el procesador y no se conecta a nada real. No usar datos reales (tarjetas, CBU/CVU, clientes, credenciales). Código, identificadores, mensajes y tests están en español: mantener esa convención.

El código tiene huecos **a propósito**; cada ticket de `tickets/` (EPL-1 a EPL-5, en orden de dificultad) describe uno. No los "arregles" de paso fuera del ticket que se está trabajando.

## Comandos

Node.js 20+.

```bash
npm install
npm test                      # todos los tests (jest + ts-jest)
npm test -- servicio          # solo archivos de test cuyo nombre contiene "servicio"
npm test -- -t "reintentar"   # solo tests cuyo nombre coincide
npm run typecheck             # tsc sobre src y tests, sin emitir
npm start                     # compila a dist/ y levanta en :3000 (variable PUERTO para cambiarlo)
```

No hay linter configurado.

## Arquitectura

Capas con inyección por constructor, cableadas en `src/server.ts`:

- `http.ts` → `crearServidor(servicio)` sobre `node:http` sin framework. Enruta con regex, lee JSON y traduce errores: cualquier `ErrorDePago` se responde con su `status` y `{ codigo, mensaje }`; el resto, 500 `ERROR_INTERNO`.
- `servicio.ts` → `ServicioDePagos(repositorio, procesador, ahora)`. Todas las reglas de negocio y validaciones. Recibe el reloj (`ahora`) inyectado para que los tests controlen el tiempo.
- `procesador.ts` → interfaz `Procesador` + `ProcesadorSimulado`. El resultado depende de los dos últimos dígitos de `montoCentavos`: `97` rechaza el primero y aprueba los siguientes; `98` rechaza el primero y en los siguientes **cobra pero lanza `TimeoutDelProcesador`** (el servicio lo convierte en 504 `PROCESADOR_SIN_RESPUESTA`); `99` rechaza siempre; otro aprueba. `procesador.debitos` registra cada débito recibido y sirve en tests para detectar cobros duplicados.
- `repositorio.ts` → `Map` en memoria; `guardar`/`buscar`/`todos` devuelven copias, así que un `Pago` se actualiza creando uno nuevo y volviendo a guardarlo.
- `dominio.ts` → tipos (`Pago`, `NuevoPago`, `MedioDePago`, `EstadoPago`) y `ErrorDePago(codigo, status, mensaje)`, el único error que debe cruzar hacia HTTP.

Flujo clave: `crear` guarda el pago en `PENDIENTE`; si el medio es `debito_automatico` llama al procesador en el momento (`intentos` += 1). QR y link quedan pendientes. `reintentar` solo acepta débitos automáticos en `RECHAZADO` (si no, 409 `PAGO_NO_REINTENTABLE`).

Montos siempre en centavos enteros (`montoCentavos`), moneda fija `ARS`.

## Tests

`tests/ayudas.ts` tiene `armarServicio()` (servicio con repositorio, `ProcesadorSimulado` con 1 ms de demora y un `reloj` mutable fijado en `FECHA_BASE`) y `debito(cambios)` para armar un `NuevoPago`. Usarlos en tests nuevos. Los tests HTTP levantan el servidor en un puerto aleatorio con `fetch` nativo.

## Buenas prácticas de desarrollo

Estas reglas valen para todo código nuevo o modificado. El código actual todavía no las cumple en todos lados, a propósito: cada ticket las aplica en la parte que le toca. No adaptar código ajeno al ticket que se está trabajando.

### Flujo de trabajo por ticket

1. **Spec:** antes de tocar código, escribir `docs/specs/EPL-N.md` con el problema, los criterios de aceptación (comportamiento observable: status HTTP, `codigo` de error, estado del pago) y los casos borde.
2. **Test que falla:** escribir los tests que cubren los criterios y verificar que fallan por el motivo esperado.
3. **Código:** hacer el cambio mínimo para que pasen, respetando las capas: las reglas van en `servicio.ts` y `http.ts` solo traduce.
4. **Terminado:** `npm test` y `npm run typecheck` en verde.

**Decisiones de negocio:** si el ticket no define una regla, como la duración de un link, los estados nuevos o qué devolver en un caso borde, frenar y preguntar al responsable de pagos. No inventar reglas de negocio ni elegir valores "razonables" por cuenta propia.

### Git

- Una rama por ticket: `tipo/EPL-N-descripcion`, por ejemplo `fix/EPL-3-reintento-duplicado` o `feat/EPL-4-devolucion-total`.
- Los commits empiezan con el ticket: `EPL-3: bloquear reintentos concurrentes`.
- Nunca commitear directo a `main`.

### Reglas del procesamiento de pagos

**Dinero**
- Montos siempre en centavos enteros (`montoCentavos`); nunca `number` con decimales ni pesos. Moneda `ARS`.

**Idempotencia: nunca cobrar dos veces.** Toda operación que mueve dinero (crear un débito, reintentar, devolver) cumple las dos condiciones siguientes:
- Exige el header `Idempotency-Key`. Si la clave se repite, el servicio devuelve la respuesta original sin volver a llamar al procesador. Si se repite con otro cuerpo, responde 409.
- Pasa el pago a un estado intermedio (`EN_PROCESO`) **antes** de llamar al procesador. Mientras el pago está en ese estado, cualquier otra operación sobre él se rechaza con 409, así no hay dos débitos en paralelo.

**Timeout del procesador**
- Un timeout no es un rechazo: no sabemos si se cobró. El pago pasa a `PENDIENTE_CONFIRMACION`.
- Un pago en `PENDIENTE_CONFIRMACION` **no se puede reintentar**. Se resuelve consultando al procesador o conciliando (EPL-5).
- Nunca dejar un pago en `RECHAZADO` si el procesador no respondió.

**Estados y transiciones**
- Las transiciones permitidas se definen en un solo lugar, una tabla en `dominio.ts` o `servicio.ts`, y todo cambio de estado pasa por esa validación. Si no se permite, responde 409.
- No asignar `estado` a mano en otros lugares del código.

**Historial de eventos**
- Cada intento de débito, cambio de estado, timeout y devolución deja un evento con fecha (tomada de `ahora()`), tipo, estado anterior y estado nuevo. Sirve para auditoría y conciliación.
- Los eventos no se editan ni se borran.

**Datos sensibles y errores**
- No loguear datos de clientes ni de medios de pago. Para correlacionar, alcanza con el `id` del pago y el `codigo` de error.
- Al cliente solo se le devuelve `{ codigo, mensaje }`: nunca stack traces, mensajes internos ni respuestas crudas del procesador.
- Solo `ErrorDePago` cruza hacia HTTP. Cualquier otro error termina en 500 `ERROR_INTERNO`.

## Cómo responder preguntas sobre el código

Cuando alguien pregunte qué hace el servicio, qué pasa en un caso o dónde está algo, la tarea es solo de lectura: no modificar archivos, no instalar nada y no correr comandos que cambien el repo.

- Antes de responder, leer `README.md`, `src/` y `tickets/`. Cada afirmación tiene que salir del código, no de memoria ni de suposiciones. Si algo no se puede saber desde el código, decirlo.
- Responder en español rioplatense, claro y directo. Sin introducciones, resúmenes repetidos ni ofertas de hacer otras cosas.
- Si la pregunta tiene varias partes, contestar cada una con su propio título numerado (`## 1.`, `## 2.`, …), en el mismo orden.
- **Vista general:** describir las capas (http → servicio → procesador / repositorio), los endpoints y las reglas de negocio importantes.
- **"¿Qué pasa si…?":** contar el flujo paso a paso en una lista numerada, desde dónde se origina el evento hasta qué recibe quien llamó a la API (status HTTP y cuerpo JSON). Incluir siempre:
  - en qué estado queda el dato guardado (¿se actualizó o no?),
  - la **consecuencia** para el negocio o el cliente final,
  - el ticket de `tickets/` que corresponde, si coincide con uno de los huecos (ej.: EPL-3),
  - cualquier matiz donde el código no hace lo que el nombre sugiere (ej.: un "timeout" sin tiempo de espera real).
- **"¿Dónde está en el código?":** listar referencias `archivo:línea` o `archivo:línea-línea`, cada una con una frase sobre qué pasa ahí y por qué importa para la respuesta.
- Usar negrita solo para la conclusión clave.
