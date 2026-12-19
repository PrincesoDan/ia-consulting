> 🇬🇧 [English](README.md) · 🇪🇸 Español

# DSAMM: Data Science Architecture Maturity Model

DSAMM es el MVP de un **servicio de evaluación por etapas de preparación para IA** (ERA Group × University of
Canterbury, proyecto DATA605 ERA 1). Antes de que una organización parta un proyecto de IA, DSAMM muestra dónde están
los mayores riesgos y qué acciones mejorarían más la probabilidad de éxito. Parte liviano y profundiza a medida que el
cliente ve valor.

| Etapa | Herramienta | Quién | Qué entrega |
|---|---|---|---|
| 1 | `/check`: autoevaluación de madurez | CxO, solo, 5 min | Puntaje indicativo en 6 fundamentos, los 3 primeros pasos y captura del lead |
| 2 | `/discovery`: descubrimiento inicial (As-Is vs To-Be) | Sales Consultant (consultor comercial) + CxO, 30 min | Investigación web asistida por IA, puntaje de preparación, metas To-Be, ROI/KPIs/presupuesto y borrador de informe |
| 3 | `/deep-dive`: evaluación en profundidad | Business Analyst + Data Scientist, entrevistas a stakeholders | 14 dimensiones de arquitectura, detección de desacuerdos, registro de riesgos, FODA, mini-proyectos y borrador de narrativa |
| — | `/library`: biblioteca de preguntas | Todos | 60 preguntas de selección múltiple, con filtros por etapa e industria y exportación a CSV |

## Principios

- **Los puntajes son deterministas y explicables.** Cada número sale del modelo de puntaje en
  [`src/lib/dsamm/scoring.ts`](src/lib/dsamm/scoring.ts) y viene con razones legibles. El LLM solo redacta la
  narrativa a partir del resultado ya calculado, y tiene instrucciones de no cambiar nunca un número.
- **Funciona sin IA.** Sin API key, la investigación usa palabras clave y la narrativa usa plantillas. Claude mejora la
  calidad, pero la app no depende de él.
- **Privacidad desde el diseño.** Las evaluaciones viven en el navegador del consultor (localStorage y exportación JSON);
  no hay base de datos.
  - Antes de enviar texto libre para generar la narrativa (notas, medidas de éxito, oportunidades, nombre de la
    organización), el navegador reemplaza por códigos los nombres del cliente, las personas, los emails, los teléfonos
    y las URLs. El LLM solo ve esos códigos.
  - La URL a investigar y los datos del lead de la Etapa 1 se envían tal cual, porque el servidor los necesita.
- **Costo por consumo.** Next.js serverless, sin base de datos y sin costos fijos. Ver
  [docs/architecture.es.md](docs/architecture.es.md).

## Inicio rápido

```bash
npm install
cp .env.example .env.local   # opcional: agrega ANTHROPIC_API_KEY, LEAD_WEBHOOK_URL
npm run dev                  # http://localhost:3000
```

| Comando | Para qué sirve |
|---|---|
| `npm test` / `npm run test:watch` | Tests unitarios (Vitest, 77): biblioteca, puntaje, recomendaciones, anonimización, protección SSRF, investigación, narrativa |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run build` | Build de producción |

### Variables de entorno (todas opcionales)

| Variable | Efecto |
|---|---|
| `ANTHROPIC_API_KEY` | Activa la investigación y la narrativa redactadas por Claude (`claude-opus-5-5`) |
| `DSAMM_LLM=off` | Fuerza las versiones deterministas aunque haya una key |
| `LEAD_WEBHOOK_URL` | Recibe los leads de la Etapa 1 en JSON (Make, Zapier, Power Automate, Sheets…). Si no está definida, los leads no se guardan |

Deploy: importa el repo en Vercel (o en cualquier host de Node) y configura las variables de entorno. Todavía no se ha
desplegado.

## Estado

El MVP está completo y probado: lint, chequeo de tipos y build limpios, y 77/77 tests pasando. Queda pendiente:
- Todavía no se ha probado la conexión real con Claude.
- Las rutas de la API no tienen límite de uso.
- Faltan las pruebas con 3 o más organizaciones y la calibración de los pesos.

El backlog priorizado y las notas de traspaso para agentes están en **[PLAN.es.md](PLAN.es.md)**.

## Documentación

- **[PLAN.es.md](PLAN.es.md)**: estado, reglas que no se pueden romper, cómo verificar y backlog priorizado (parte por aquí)
- **[Referencia técnica](docs/technical-reference.es.md)**: cada módulo, tipo, función, contrato de API, forma del estado y test
- [Modelo de madurez](docs/maturity-model.es.md): dimensiones, niveles y diseño de preguntas
- [Modelo de puntaje](docs/scoring-model.es.md): fórmulas, reglas de riesgo, tope por eslabón débil y plan de calibración
- [Arquitectura y costos](docs/architecture.es.md)
- [Guía del proceso](docs/process-playbook.es.md): cómo correr cada etapa, paso a paso
- [Protocolo de pruebas](docs/trials.es.md): cómo hacer las pruebas con 3 o más organizaciones y anonimizar los resultados
- [Gestión del proyecto](docs/project-management/): plan, RACI, plantilla de sprint y registro de contribuciones
- Diseño y plan original (en inglés): [`docs/superpowers/`](docs/superpowers/)

## Mapa del código

```
src/lib/dsamm/        núcleo del dominio (puro, con tests unitarios)
  dimensions.ts       6 fundamentos + 14 dimensiones de arquitectura, pesos, marcas de crítica
  questions/          biblioteca de preguntas (fundamentos, deep-dive)
  library.ts          filtro por etapa, ajuste por cliente, exportación CSV
  scoring.ts          agregación, puntaje, riesgo, brechas, prioridad, banda de preparación
  recommendations.ts  acciones y mini-proyectos desde el catálogo (catalogue.ts)
  swot.ts             borrador de FODA
  anonymise.ts        reemplazo por códigos y restauración
  schemas.ts          contratos Zod compartidos entre navegador y API
  assess.ts           punto de entrada único del puntaje (navegador + servidor)
src/lib/server/       investigación (scraping + Claude), narrativa, protección SSRF, cliente de Claude
src/lib/client/       store en localStorage, guardar/cargar JSON, solicitud de narrativa anonimizada
src/components/       lista de preguntas, barras de puntaje, informe, ajuste por cliente, metas, acciones de archivo
src/app/              páginas (check, discovery, deep-dive, library) y rutas de API (research, narrative, lead)
```
