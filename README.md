# epagos-lab

Servicio de pagos **ficticio** para la capacitación de Claude Code y Spec-Driven Development. Guarda los datos en memoria, simula el procesador y no se conecta a ningún sistema real.

> No cargues datos reales: ni tarjetas, ni CBU/CVU, ni clientes, ni credenciales.

## Levantarlo

Requisitos: Node.js 20 o superior y Git.

```bash
npm install
npm test
npm start
```

`npm start` deja el servicio en `http://localhost:3000`. Para usar otro puerto, definí la variable `PUERTO`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm test` | Corre todos los tests |
| `npm test -- servicio` | Corre solo los tests cuyo archivo contiene "servicio" |
| `npm run typecheck` | Revisa los tipos sin compilar |
| `npm start` | Compila y levanta el servicio |

## Endpoints

| Método y ruta | Qué hace |
|---|---|
| `POST /pagos` | Crea un pago. Los débitos automáticos se envían al procesador en el momento |
| `GET /pagos/:id` | Consulta un pago |
| `POST /pagos/:id/reintentos` | Reintenta un débito automático rechazado |

Cuerpo de `POST /pagos`:

```json
{
  "comercioId": "comercio-demo",
  "referencia": "cuota-001",
  "medio": "debito_automatico",
  "montoCentavos": 150000
}
```

`medio` puede ser `qr`, `link` o `debito_automatico`. Los montos van siempre en centavos.

## Procesador simulado

El resultado del débito depende de los dos últimos dígitos del monto:

| Termina en | Resultado |
|---|---|
| `97` | Rechaza el primer débito y aprueba los siguientes |
| `98` | Rechaza el primero; en los siguientes cobra, pero no responde (timeout) |
| `99` | Rechaza siempre |
| Otro | Aprueba |

## Código

| Archivo | Responsabilidad |
|---|---|
| `src/dominio.ts` | Tipos y errores del dominio |
| `src/servicio.ts` | Reglas de negocio |
| `src/procesador.ts` | Contrato del procesador y simulador |
| `src/repositorio.ts` | Almacenamiento en memoria |
| `src/http.ts` | Rutas y respuestas |

## Tickets de práctica

Están en `tickets/`, en orden de dificultad. El código tiene huecos a propósito: son los que resuelven los tickets.
