<!--
Copiá este archivo como specs/[TICKET]_[nombre-corto].md y completá todas las secciones.
Si una no aplica, escribí "No aplica" y el motivo. No la borres: el vacío también es información.
-->

# Spec: [título corto que describa el resultado]

| Campo | Valor |
|---|---|
| Ticket | [ID o link] |
| Estado | Borrador / En revisión / Aprobada / Implementada |
| Responsable | [quién decide ante una duda] |

## 1. Objetivo

<!-- Dos o tres oraciones: qué problema se resuelve, para quién y cómo se nota que se resolvió. -->

## 2. Alcance

<!-- Lista de lo que cambia. -->

## 3. Fuera de alcance

<!-- Lo que alguien podría suponer que está incluido y no lo está. -->

## 4. Contratos y API

<!-- Endpoints, eventos o funciones públicas: entrada, salida, códigos de error. Un ejemplo por caso. -->

## 5. Reglas de negocio

<!-- Numeradas (RN-1, RN-2). Una regla por línea, con valores concretos. -->

## 6. Casos borde

<!-- Revisá al menos: pedido repetido, pedidos simultáneos, timeout, monto inválido, redondeo,
     estado incorrecto, límite exacto de fecha, dato inexistente. -->

| Caso | Comportamiento esperado |
|---|---|
| | |

## 7. Criterios de aceptación

<!-- Numerados (CA-1, CA-2). Formato: dado / cuando / entonces. Cada uno se responde con sí o no.
     "Que sea rápido" no es verificable. "Responde 409 y no llama al procesador" sí. -->

- **CA-1:** Dado [situación], cuando [acción], entonces [resultado observable].

## 8. Plan de tests

<!-- Qué test cubre cada criterio y con qué comando se corren. -->

| Criterio | Test | Nivel |
|---|---|---|
| CA-1 | | Unitario / Integración |

## 9. Preguntas abiertas

<!-- Con responsable. Una spec con preguntas abiertas no se aprueba. -->
