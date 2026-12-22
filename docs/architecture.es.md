> 🇬🇧 [English](architecture.md) · 🇪🇸 Español

# Arquitectura y costos

```
Navegador (consultor / CxO)                    Funciones serverless (Vercel o cualquier host Node)
┌───────────────────────────────┐            ┌──────────────────────────────────────────┐
│ Páginas Next.js (estáticas)   │  POST      │ /api/research  → extrae sitio público    │
│ • motor de puntuación (mismo  │──────────▶ │                  (con protección SSRF)   │
│   código que el servidor)     │            │                → Claude (opcional)       │
│ • localStorage + export JSON  │            │ /api/narrative → repuntúa con respuestas │
│ • anonimiza antes de enviar   │            │                → Claude (opcional)       │
└───────────────────────────────┘            │ /api/lead      → webhook (opcional)      │
                                             └──────────────────────────────────────────┘
```

| Decisión | Por qué |
|---|---|
| Páginas estáticas + 3 rutas serverless | Se paga por solicitud; el costo en reposo es cero. |
| Sin base de datos | Nada que alojar, asegurar ni pagar; los datos del cliente quedan en manos del consultor (archivos JSON que él controla). |
| La puntuación se ejecuta en el navegador *y* se recalcula en el servidor | Retroalimentación instantánea; el servidor nunca confía en un puntaje enviado por el cliente. |
| LLM opcional con alternativa determinista | El servicio sigue funcionando si la API está caída, no está configurada o se excedió el presupuesto. |
| Captura de leads vía webhook | Se usa el CRM o la planilla que ERA ya tiene (Make, Zapier, Power Automate, Sheets), sin costo de implementación. |

## Modelo de costos (referencial)

| Ítem | Factor de costo | Típico |
|---|---|---|
| Hosting (Vercel Hobby/Pro, Netlify, Azure Static Web Apps) | Solicitudes / tiempo de ejecución de funciones | $0–20 / mes para este volumen |
| Claude (`claude-opus-5-5`, $4 / $20 por millón de tokens de entrada/salida) | Por cada llamada de investigación o narrativa | ~10–20k tokens de entrada + ~2–4k tokens de salida por llamada ≈ **$0.10–0.20 por llamada** |
| Automatización con webhook | Por lead | Los planes gratuitos suelen ser suficientes |

Un descubrimiento completo (1 investigación + 1–2 narrativas) cuesta bastante menos de $1 en uso de IA. Para reducirlo
aún más, configura un modelo más económico en `src/lib/server/claude.ts`, o desactiva el LLM con `DSAMM_LLM=off`.

## Seguridad

- **SSRF:** `/api/research` solo obtiene contenido de hosts públicos http(s); los nombres de host se resuelven y se
  rechazan las direcciones privadas, de enlace local (*link-local*) y de metadatos; cada salto de redirección se vuelve a
  validar; las respuestas tienen límites de tamaño y de tiempo.
- **Validación de entradas:** todos los cuerpos de las rutas se validan con esquemas Zod (`src/lib/dsamm/schemas.ts`).
- **Seguridad de prompts:** el contenido del sitio web se encapsula como datos; se instruye al modelo para que use
  únicamente ese contenido. Los puntajes nunca los produce el modelo.
- **Secretos:** solo mediante variables de entorno (`.env.example`); `.env*` está ignorado por git.
- **Rechazos:** la alternativa del lado del servidor está habilitada; cualquier falla del LLM degrada a la salida
  determinista con una advertencia visible.
