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
