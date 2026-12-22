> 🇬🇧 [English](technical-reference.md) · 🇪🇸 Español

# Referencia técnica de DSAMM

Una descripción completa de lo que está construido: módulo por módulo, con tipos, funciones, contratos de API, estado
del cliente, flujos de datos, pruebas y recetas de extensión. Para entender *por qué* el modelo tiene esta forma, consulta
[maturity-model.es.md](maturity-model.es.md) y [scoring-model.es.md](scoring-model.es.md). Para la hoja de ruta y las
reglas de traspaso, consulta [`PLAN.es.md`](../PLAN.es.md).

Contenido:
1. Stack y estructura del repositorio
2. Núcleo de dominio: `src/lib/dsamm/`
3. Servicios de servidor: `src/lib/server/`
4. API HTTP
5. Utilidades de cliente: `src/lib/client/`
6. UI: páginas y componentes
7. Flujos de datos de extremo a extremo
8. Configuración y entorno
9. Pruebas
10. Recetas de extensión
11. Resumen de seguridad y privacidad
12. Limitaciones conocidas
13. Solución de problemas

---

## 1. Stack y estructura del repositorio

| Capa | Tecnología | Versión (package.json) |
|---|---|---|
| Framework | Next.js App Router, `cacheComponents: true` | 16.4.5 |
| UI | React, Tailwind CSS 4 | 19.3.0 / ^4 |
| Lenguaje | TypeScript (strict) | ^5 |
| Validación | Zod (API `z.email()`, v4) | ^4.6.7 |
| Parsing de HTML | cheerio | ^1.2.0 |
| LLM | `@anthropic-ai/sdk`, modelo `claude-opus-5-5` | ^1.5.0 |
| Pruebas | Vitest (entorno node) | ^3.2.7 |

```
.
├── PLAN.md                  traspaso entre agentes, estado, backlog
├── AGENTS.md / CLAUDE.md    instrucciones para agentes (CLAUDE.md importa AGENTS.md + PLAN.md)
├── .env.example             ANTHROPIC_API_KEY, DSAMM_LLM, LEAD_WEBHOOK_URL
├── vitest.config.mts        alias @ → src, incluye src/**/*.test.ts
├── docs/                    modelo, scoring, arquitectura, playbook, pilotos, PM, este archivo
│                            (*.es.md = versión en español de cada documento)
├── info/                    brief PRIVADO (ignorado por git)
└── src/
    ├── lib/dsamm/           núcleo de dominio puro (sin I/O): corre en el navegador y en el servidor
    ├── lib/server/          servicios solo de servidor: scraping, protección SSRF, Claude, narrativa
    ├── lib/client/          helpers solo de navegador: persistencia, solicitud de narrativa anonimizada
    ├── components/          componentes React compartidos
    └── app/                 rutas: /, /check, /discovery, /deep-dive, /library, /api/*
```

Dirección de dependencias: `app → components → lib/client → lib/dsamm`, y `app/api → lib/server → lib/dsamm`.
`lib/dsamm` no importa nada de las otras capas, y por eso el mismo scoring corre en ambos lugares.

---

## 2. Núcleo de dominio: `src/lib/dsamm/`

### 2.1 `types.ts`: vocabulario

| Tipo | Definición | Notas |
|---|---|---|
| `Stage` | `"self-check" \| "discovery" \| "deep-dive"` | Una herramienta por etapa |
| `Level` | `1 \| 2 \| 3 \| 4 \| 5` | Initial · Developing · Defined · Managed · Optimised |
| `Answer` | `Level \| null` | `null` = "Don't know" (no sé) |
| `DimensionFamily` | `"foundation" \| "architecture"` | |
| `Dimension` | `{ id, name, family, description, weight, critical }` | |
| `QuestionOption` | `{ level: Level; label: string }` | |
| `Question` | `{ id, dimensionId, stages, text, help?, weight, options, industries? }` | Si `industries` no está presente, es una pregunta core |
| `Answers` | `Record<questionId, Answer>` | Un encuestado |
| `RespondentAnswers` | `Record<respondentId, Answers>` | Deep-dive: varios stakeholders |
| `Targets` | `Record<dimensionId, Level>` | Metas To-Be |
| `RiskLevel` | `"low" \| "medium" \| "high" \| "critical"` | |
| `ReadinessBand` | `"Insufficient data" \| "Not ready" \| "Emerging" \| "Ready with caveats" \| "Ready"` | |
| `QuestionAggregate` | `{ score: number\|null, answeredBy, dontKnow, spread }` | `spread` = desviación estándar poblacional |
| `DimensionResult` | `{ dimensionId, name, score, index, coverage, risk, target, gap, priority, disagreements, reasons }` | `disagreements` contiene los textos de las preguntas |
| `AssessmentResult` | `{ stage, dimensions, overallIndex, band, capped, coverage, reasons }` | |
| `Recommendation` | `{ dimensionId, action, priority, risk }` | |
| `MiniProject` | `{ title, dimensionIds, goal, effort: "S"\|"M"\|"L", weeks, successMeasure }` | |
| `Swot` | `{ strengths, weaknesses, opportunities, threats }` (arreglos de strings) | |

### 2.2 `dimensions.ts`: el modelo

- `FOUNDATIONS: Dimension[]` (Etapas 1–2), con id, peso y flag de crítica:
  - `literacy`: 1.0
  - `data`: 1.5, crítica
  - `cyber`: 1.0, crítica
  - `compliance`: 1.0, crítica
  - `change`: 1.0
  - `strategy`: 1.5, crítica
- `ARCHITECTURE: Dimension[]` (Etapa 3), con id, peso y flag de crítica:
  - `governance`: 1.25, crítica
  - `business`: 1.25
  - `arch-data`: 1.5, crítica
  - `aiml`: 1.0
  - `cloud`: 0.75
  - `integration`: 1.0
  - `cybersecurity`: 1.0, crítica
  - `infrastructure`: 0.75
  - `application`: 0.75
  - `standards`: 0.75
  - `documentation`: 0.75
  - `lifecycle`: 0.75
  - `skills`: 1.25
  - `value`: 1.25, crítica
- `ALL_DIMENSIONS`: ambas listas, se usa para buscar pesos y nombres a partir de un `dimensionId`.
- `LEVEL_NAMES: Record<number, string>`: 1 → "Initial" … 5 → "Optimised".

La justificación de los pesos y de los flags de crítica está en [maturity-model.es.md](maturity-model.es.md).

### 2.3 `questions/`: la biblioteca

| Archivo | Export | Contenido |
|---|---|---|
| `build.ts` | `q(spec: QuestionSpec): Question` | Builder. `levels` es una tupla de 5 etiquetas, así que los niveles no se pueden numerar mal. `weight` tiene 1 por defecto |
| `foundations.ts` | `FOUNDATION_QUESTIONS: Question[]` | 17 preguntas sobre los 6 fundamentos. 9 están etiquetadas `self-check`. Las 17 son `discovery`, incluidos los complementos de industria `data-ind-retail` y `comp-ind-health` |
| `deep-dive.ts` | `DEEP_DIVE_QUESTIONS: Question[]` | 3 por dimensión de arquitectura (42) más `ad-ind-proc` (procurement). Se generan a partir de una tabla `BANK` indexada por id de dimensión |

Conteos por etapa, medidos con `getQuestions(stage)`. Las preguntas core son las que no tienen `industries`.

| Etapa | Preguntas | Core |
|---|---|---|
| self-check | 9 | 9 |
| discovery | 17 | 15 |
| deep-dive | 43 | 42 |
| total único (`getAllQuestions()`) | 60 | |

### 2.4 `library.ts`: filtrado por etapa, personalización, exportación

| Export | Firma | Comportamiento |
|---|---|---|
| `STAGES` | `Stage[]` | Lista ordenada de las tres etapas |
| `INDUSTRIES` | tupla readonly | `general, procurement, retail, manufacturing, healthcare, finance, public-sector, education, logistics` |
| `getDimensions` | `(stage: Stage) => Dimension[]` | `ARCHITECTURE` para deep-dive; en otro caso, `FOUNDATIONS` |
| `getQuestions` | `(stage: Stage) => Question[]` | Preguntas cuyo `stages` incluye `stage` (preguntas core y de industria) |
| `getAllQuestions` | `() => Question[]` | Cada pregunta una sola vez |
| `TailoringOptions` | `{ industry?: string; excludedIds?: string[] }` | |
| `tailorQuestions` | `(questions, options) => Question[]` | Mantiene las preguntas core, mantiene las de industria solo cuando `options.industry` coincide, y elimina `excludedIds` (la exclusión prevalece) |
| `toCsv` | `(questions) => string` | Columnas: `id, stages, dimension, question, industries, weight, level_1..level_5`. Las listas se unen con `\|`. Las celdas con `" , \n` van entre comillas |

### 2.5 `scoring.ts`: el motor determinista

Las fórmulas completas están en [scoring-model.es.md](scoring-model.es.md). La API:

| Export | Firma | Notas |
|---|---|---|
| `SCORING` | objeto de constantes | Definido más abajo |
| `levelToIndex` | `(score: number) => number` | `(score − 1) / 4 × 100`, 1 decimal |
| `bandFor` | `(index: number \| null) => ReadinessBand` | `null` → "Insufficient data" |
| `riskFor` | `(score: number \| null, critical: boolean, coverage: number) => RiskLevel` | `null` → high. El aumento por crítica se aplica solo si el riesgo base ≠ low. El aumento por baja cobertura se aplica de forma independiente |
| `aggregateResponses` | `(responses: RespondentAnswers) => Record<string, QuestionAggregate>` | Media y desviación estándar poblacional por pregunta. Las respuestas `null` se cuentan en `dontKnow` |
| `ScoreInput` | `{ stage, questions, responses, targets? }` | |
| `scoreAssessment` | `(input: ScoreInput) => AssessmentResult` | Puntaje, cobertura, riesgo, brecha, prioridad, desacuerdos y razones por dimensión; luego el índice global ponderado, la banda, el tope del eslabón más débil y las razones globales |

Constantes de `SCORING`:
- `weakestLinkThreshold`: 2.0
- `disagreementSpread`: 1.0
- `lowCoverage`: 0.5
- `defaultTarget`: 4
- `riskFactor`: low 1, medium 2, high 3, critical 4
- `bands`: Ready ≥ 80, Ready with caveats ≥ 60, Emerging ≥ 40; en otro caso, Not ready

Garantías, fijadas por pruebas:
- Sin respuestas se obtiene `score = null`, `index = null` y la banda "Insufficient data". Nunca `NaN` ni 0.
- El tope del eslabón más débil baja solo la **banda**, nunca `overallIndex`, y fija `capped = true` con una razón.
- La prioridad es `max(0, target_eff − score) × weight × riskFactor`, donde `target_eff` es la meta acordada o 4. Una
  dimensión sin puntaje usa `target_eff − 1` como brecha.

### 2.6 `assess.ts`: punto de entrada único

| Export | Firma | Notas |
|---|---|---|
| `questionsFor` | `(input: Pick<AssessmentInput, "stage" \| "tailoring">) => Question[]` | `getQuestions` seguido de `tailorQuestions` |
| `assess` | `(input: AssessmentInput) => AssessmentResult` | Lo usan el navegador **y** `/api/narrative`, de modo que el informe siempre coincide con la pantalla |

### 2.7 `catalogue.ts` y `recommendations.ts`: acciones y mini-proyectos

- `CatalogueEntry` tiene `{ foundation, improve, optimise, project }`. `CATALOGUE: Record<dimensionId, CatalogueEntry>`
  cubre las 20 dimensiones con acciones redactadas por expertos y un mini-proyecto cada una.
- `recommendActions(result, limit = 5): Recommendation[]` toma las dimensiones con `priority > 0`, ordenadas por
  prioridad, y elige la acción según el puntaje:
  - bajo 2.5, o sin puntaje: `foundation`
  - bajo 3.5: `improve`
  - en otro caso: `optimise`
- `buildMiniProjects(result): MiniProject[]` devuelve como máximo 5 proyectos, para dimensiones con `priority > 0` y
  riesgo ≠ low.

El LLM puede reformular esto en la narrativa, pero cada recomendación se puede rastrear hasta el catálogo.

### 2.8 `swot.ts`

`buildSwot(result, externalOpportunities = []): Swot` construye cada cuadrante de forma determinista:

| Cuadrante | Origen |
|---|---|
| Strengths (fortalezas) | puntaje ≥ 3.5 |
| Weaknesses (debilidades) | puntaje < 2.5, o sin puntaje |
| Opportunities (oportunidades) | oportunidades de la investigación, más "quick wins" (0 < brecha ≤ 1.5) |
| Threats (amenazas) | riesgos críticos, dimensiones en disputa, el tope del eslabón más débil, cobertura < 0.5 |

Ningún cuadrante queda vacío nunca: cada uno tiene una frase neutra por defecto.

### 2.9 `anonymise.ts`

| Export | Firma |
|---|---|
| `TokenMapping` | `Record<token, original>` |
| `AnonymiseOptions` | `{ orgNames: string[]; personNames: string[] }` |
| `anonymise` | `(text, options, existing = {}) => { text, mapping }` |
| `deanonymise` | `(text, mapping) => string` |

Orden de reemplazo: primero los patrones EMAIL, URL y PHONE, luego los nombres de organización y después los nombres de
personas. Los patrones van primero porque un email contiene el dominio de la organización. Los nombres se reemplazan
del más largo al más corto y sin distinguir mayúsculas de minúsculas.

Los tokens tienen la forma `[ORG_1]`, `[PERSON_2]`, `[EMAIL_1]`. Pasar `existing` mantiene la numeración consistente
entre campos. La regex de teléfono no toca años, montos ni porcentajes.

### 2.10 `schemas.ts`: contratos Zod compartidos por cliente y servidor

| Schema | Forma |
|---|---|
| `AssessmentInputSchema` | `{ stage, responses: Record<id, Record<id, 1..5 \| null>> (≤ 50 respondents), targets?, tailoring?: { industry? (≤40), excludedIds? (≤200) } }`. Los ids tienen de 1 a 64 caracteres |
| `NarrativeRequestSchema` | `AssessmentInputSchema` más `context: { orgLabel ≤80, industry? ≤40, successMeasures? ≤4000, notes? ≤8000, opportunities? ≤20 × ≤300 }` |
| `ResearchRequestSchema` | `{ url: string 3..500 }` |
| `LeadRequestSchema` | `{ name, email (z.email), company, role?, consent: true, overallIndex: 0..100 \| null, band }` |

---

## 3. Servicios de servidor: `src/lib/server/`

### 3.1 `safe-url.ts`: protección contra SSRF
- `UnsafeUrlError extends Error`
- `Resolver = (hostname) => Promise<string[]>`. El valor por defecto es `dns.lookup(..., { all: true })`. Las pruebas
  inyectan el suyo.
- `isPrivateAddress(ip): boolean` devuelve true para:
  - IPv4: 0/8, 10/8, 100.64/10 (CGNAT), 127/8, 169.254/16 (incl. metadatos de la nube), 172.16/12, 192.0.0/24,
    192.168/16, 198.18/15, 224/4, 240/4
  - IPv6: `::`, `::1`, `fc..`/`fd..`, `fe8..`–`feb..`, `ff..`, y direcciones IPv4 mapeadas
  - cualquier cosa que no sea una IP
- `assertPublicHttpUrl(raw, resolve?) => Promise<string>` verifica, en este orden:
  1. Agrega `https://` cuando no hay esquema.
  2. Exige http(s) y que no haya credenciales en la URL.
  3. Rechaza `localhost`, `*.localhost` y `*.internal`.
  4. Resuelve el DNS y rechaza si alguna dirección es privada.

  Devuelve la URL normalizada.

### 3.2 `scrape.ts`
- `ExtractedPage { url, title, siteName, description, headings, text, links }`
- `extractPage(html, baseUrl): ExtractedPage` es pura, así que se puede probar con tests unitarios.
  - Elimina `script, style, noscript, svg, iframe, nav, footer`.
  - Conserva hasta 30 encabezados y descarta palabras de navegación como "Menu" o "Skip to content".
  - Conserva como máximo 6000 caracteres de texto.
  - `links` contiene solo páginas de la empresa del mismo origen (about, services, solutions, products…).
- `scrapeSite(rawUrl): Promise<ExtractedPage[]>` obtiene la página de inicio más hasta 3 páginas de la empresa. Las
  páginas adicionales son best-effort (`Promise.allSettled`).
- La función privada `fetchHtml` usa `redirect: "manual"` y **vuelve a validar cada salto** (como máximo 3).
  - Timeout: 8 s. Límite del cuerpo: 1.5 MB. Solo se aceptan respuestas HTML.
  - User-agent: `DSAMM-Discovery/1.0`.

### 3.3 `claude.ts`
- `CLAUDE_MODEL = "claude-opus-5-5"`.
- `isLlmEnabled()` es true cuando `ANTHROPIC_API_KEY` o `ANTHROPIC_AUTH_TOKEN` está definido y `DSAMM_LLM !== "off"`.
- `LlmUnavailableError extends Error`.
- `callStructured(system, user, schema)` llama a `client.beta.messages.parse` con:
  - `max_tokens: 16000`
  - beta `server-side-fallback-2026-07-01` con `fallbacks: "default"`
  - `output_config: { effort: "medium", format: betaZodOutputFormat(schema) }`

  Lanza `LlmUnavailableError` ante `refusal`, ante `max_tokens`, o cuando no hay salida parseada.
  ⚠️ Esta ruta nunca se ha ejecutado contra la API real (ver PLAN.md, P0-1).

### 3.4 `research.ts`
- `ResearchSchema` es lo que Claude debe devolver:
  - `profile { name, summary, industry, offerings[], aiSignals[] }`
  - `opportunities[] { title, rationale, impact: low|medium|high, foundations: foundation id[] }`
  - `meetingQuestions[]`
- `Research` es `ResearchSchema` más `{ sources[], generatedBy: "claude" | "heuristic", warnings[] }`.
- `heuristicResearch(pages, url): Research` es el fallback por palabras clave:
  - **Oportunidades:** 9 reglas regex (atención al cliente, facturas, procurement, inventario, marketing, contratos,
    ventas, mantenimiento, salud). Siempre devuelve al menos 2; "Internal knowledge assistant" es el relleno.
  - **Nombre:** `og:site_name`; si no, el segmento del título que contiene la etiqueta del dominio; si no, el primer
    segmento del título; si no, el hostname.
  - **Industria:** la regex con más coincidencias. Education se revisa primero, y el valor por defecto es `general`.
- `researchCompany(url)` hace scraping, construye el resultado heurístico y, si el LLM está habilitado, le consulta a
  Claude. El contenido del sitio web va envuelto en `<website_content>` y se le indica al modelo que use solo ese
  contenido. Ante cualquier error del LLM, devuelve el resultado heurístico con una advertencia.

### 3.5 `narrative.ts`
- `NarrativeSchema`: `{ executiveSummary, keyFindings[], dimensionNarratives[{ dimensionId, text }], suggestedActions[] }`.
- `Narrative` es `NarrativeSchema` más `{ generatedBy: "claude" | "template", warnings[] }`.
- `NarrativeContext`: `{ orgLabel (already tokenised), industry?, successMeasures?, notes?, opportunities? }`
  (`orgLabel` ya viene tokenizado).
- `fallbackNarrative(result, context)` es la plantilla. Produce:
  - un resumen con el índice, la banda y las 3 áreas de mayor prioridad;
  - el área más fuerte, solo cuando los puntajes no son planos;
  - una nota sobre el tope del eslabón más débil;
  - una línea por dimensión;
  - acciones a partir de `recommendActions`.
- `generateNarrative(result, context)` **nunca lanza excepciones**.
  - Le envía a Claude el resultado, 8 recomendaciones y los mini-proyectos dentro de `<assessment>`.
  - El system prompt prohíbe cambiar los números y exige mantener los tokens tal cual. La salida es en inglés de
    Nueva Zelanda/británico.
  - Si la llamada falla, devuelve la plantilla con una advertencia.

### 3.6 `http.ts`
- `Parsed<T> = { ok: true; data } | { ok: false; response }`
- `parseJson(request, schema)` devuelve una respuesta 400 lista para usar ante JSON inválido, o ante un desajuste con
  el schema con hasta 10 issues de Zod.

---

## 4. API HTTP

Todas las rutas son `POST`, reciben un cuerpo JSON y devuelven JSON. Ninguna requiere autenticación (ver §12).

### `POST /api/research` (`src/app/api/research/route.ts`, `maxDuration = 60`)
| | |
|---|---|
| Cuerpo | `{ "url": "acme.co.nz" }` |
| 200 | `Research` (ver 3.4) |
| 400 | Cuerpo inválido, o `UnsafeUrlError` (`{ error }`) |
| 502 | Falla al obtener o parsear (`{ error }`) |

### `POST /api/narrative` (`src/app/api/narrative/route.ts`, `maxDuration = 60`)
| | |
|---|---|
| Cuerpo | `NarrativeRequestSchema`: respuestas en bruto más contexto tokenizado |
| 200 | `{ result: AssessmentResult, narrative: Narrative }`. `result` se **recalcula en el servidor** |
| 400 | Cuerpo inválido |

### `POST /api/lead` (`src/app/api/lead/route.ts`)
| | |
|---|---|
| Cuerpo | `LeadRequestSchema` (no incluye respuestas individuales) |
| 200 | `{ stored: true }`: se reenvía a `LEAD_WEBHOOK_URL` (timeout de 8 s) agregando `source: "dsamm-self-check"` y `receivedAt` |
| 202 | `{ stored: false, message }`: no hay webhook configurado |
| 400 | Cuerpo inválido (p. ej., `consent` distinto de `true`, email incorrecto) |
| 502 | El webhook falló |

Ejemplo:
```bash
curl -s localhost:3000/api/narrative -H 'content-type: application/json' -d '{
  "stage":"self-check",
  "responses":{"cxo":{"lit-1":3}},
  "context":{"orgLabel":"[ORG_1]"}
}'
```
(Los ids de las preguntas están listados en `/library` o en la exportación CSV.)

---

## 5. Utilidades de cliente: `src/lib/client/`

### `persistent-store.ts`
- `createPersistentStore<T>(key, initial): PersistentStore<T>` devuelve `{ subscribe, getSnapshot, getServerSnapshot, set, reset }`.
  - Lee `localStorage[key]` de forma diferida y lo combina sobre `initial`.
  - Cada acceso al almacenamiento va envuelto en try/catch (modo privado, almacenamiento bloqueado), así que la app
    sigue funcionando en memoria.
- `usePersistentStore(store): [T, set]` envuelve `useSyncExternalStore`. Esto lo hace seguro para SSR: el servidor
  renderiza `initial`.
- `downloadFile(filename, content, type?)` y `readJsonFile(file)` permiten guardar y cargar JSON.

Claves de almacenamiento:

| Clave | Dueño | Estado |
|---|---|---|
| `dsamm.check.v1` | `/check` | `{ answers, submitted }` |
| `dsamm.discovery.v1` | `/discovery` | `DiscoveryState`: `kind: "dsamm-discovery"`, `version: 1`, `client { name, url, industry, cxoName, consultant }`, `research`, `answers`, `targets`, `success { roi, kpis, budget }`, `notes`, `excludedIds`, `narrative` |
| `dsamm.deep-dive.v1` | `/deep-dive` | `DeepDiveState`: `kind: "dsamm-deep-dive"`, `version: 1`, `client { name, industry, analyst, dataScientist, salesManager }`, `stakeholders[{ id, name, role }]`, `activeStakeholder`, `responses`, `targets`, `excludedIds`, `notes`, `narrative` |

El archivo JSON guardado contiene exactamente este estado. Al cargarlo se verifican `kind` y `version`, y luego el
archivo se combina sobre `INITIAL`.

### `narrative-client.ts`
- `requestNarrative(input, text, names): Promise<Narrative>`:
  1. Tokeniza la etiqueta de la organización, las medidas de éxito, las notas y las oportunidades con un único mapping
     compartido.
  2. Hace POST a `/api/narrative`.
  3. Ejecuta `deanonymise` sobre cada campo de texto de la respuesta.
- El mapping nunca sale del navegador.

---

## 6. UI: páginas y componentes

| Ruta | Archivos | Pestañas y comportamiento |
|---|---|---|
| `/` | `app/page.tsx` | Landing: las tres etapas y la biblioteca |
| `/check` | `check/page.tsx` → `SelfCheck.tsx` | 9 preguntas → índice, banda, barras, 3 primeros pasos principales → formulario de lead (`/api/lead`) |
| `/discovery` | `discovery/page.tsx` → `Discovery.tsx` | **Client & research** (cliente e investigación; `/api/research`; adopta la industria sugerida solo si está en `INDUSTRIES`) · **As-Is questions** (preguntas As-Is; personalización + preguntas) · **To-Be & success** (To-Be y éxito; metas, ROI/KPIs/presupuesto, notas) · **Report** (informe) |
| `/deep-dive` | `deep-dive/page.tsx` → `DeepDive.tsx` | **Setup & stakeholders** (configuración y stakeholders) · **Interviews** (entrevistas; elegir el stakeholder activo) · **Scores & To-Be** (puntajes y To-Be; preguntas en disputa, cobertura, metas, notas) · **Report** (SWOT y mini-proyectos) |
| `/library` | `library/page.tsx` → `LibraryBrowser.tsx` | Filtro por etapa e industria, descarga CSV |

Cada `page.tsx` es un server component que solo exporta `metadata`. La parte interactiva es un client component.

| Componente | Responsabilidad |
|---|---|
| `ui.tsx` | Primitivas de diseño: `Card`, `Button`, `RiskChip`, `riskBarClass`, `OverallBadge`, `Field`, `inputClass`, `Tabs` |
| `QuestionList.tsx` | Preguntas agrupadas por dimensión, opciones de nivel más "Don't know", ayuda opcional |
| `ScoreBars.tsx` | Una barra por dimensión (índice, color de riesgo); razones opcionales |
| `Tailoring.tsx` | Selector de industria y checkboxes de exclusión por pregunta |
| `TargetsEditor.tsx` | Nivel To-Be por dimensión |
| `Report.tsx` | Informe imprimible. Props: `title, clientName, preparedBy, result, narrative, opportunities?, successMeasures?, showSwot?, showMiniProjects?` |
| `FileActions.tsx` | Save JSON · Load JSON (`onLoad` devuelve un string de error o `null`) · Print / PDF · New (pide confirmación) |

Estilos: los design tokens y el modo oscuro están en `app/globals.css`. El CSS de impresión oculta los elementos
`.no-print`.

---

## 7. Flujos de datos de extremo a extremo

**Self-check**
respuestas → `assess({ stage: "self-check" })` (en el navegador) → resultado en pantalla → el formulario de lead hace
POST de nombre, email, empresa, cargo, consentimiento, índice y banda → el webhook.

**Discovery**
1. URL → `/api/research`
2. → `assertPublicHttpUrl` → `scrapeSite` → `heuristicResearch`, y Claude si está habilitado
3. → briefing (perfil, oportunidades, preguntas para la reunión)
4. Las respuestas As-Is y las metas se puntúan en vivo en el navegador.
5. Informe → `requestNarrative` (tokenizar) → `/api/narrative` → `assess()` de nuevo en el servidor → `generateNarrative`
6. → des-tokenizar → `Report` → imprimir a PDF y guardar JSON.

**Deep-dive**
1. Las respuestas de cada stakeholder se guardan en `responses[stakeholderId]`.
2. `aggregateResponses` calcula la media y la dispersión por pregunta, lo que determina el flag de pregunta en disputa.
3. Puntajes, registro de riesgos, SWOT (`buildSwot`), mini-proyectos (`buildMiniProjects`), y luego la narrativa como
   en Discovery.

---

## 8. Configuración y entorno

| Variable | Valor por defecto | Efecto |
|---|---|---|
| `ANTHROPIC_API_KEY` (o `ANTHROPIC_AUTH_TOKEN`) | sin definir | Habilita la investigación y la narrativa con Claude |
| `DSAMM_LLM` | sin definir | `off` fuerza los fallbacks deterministas |
| `LEAD_WEBHOOK_URL` | sin definir | Adónde se reenvían los leads de la Etapa 1. Sin definir → 202, no se almacena |

Ponlas en `.env.local` en local y en la configuración de entorno del hosting cuando esté desplegado. `.env*` está
ignorado por git, excepto `.env.example`.

Para cambiar el modelo o el perfil de costo, edita `CLAUDE_MODEL` y el valor de `effort` en `src/lib/server/claude.ts`.

---

## 9. Pruebas

`npm test` ejecuta Vitest: 7 archivos, 77 pruebas, alrededor de 1 s, en un entorno node sin red.

| Archivo | Suites | Qué queda fijado |
|---|---|---|
| `dsamm/__tests__/library.test.ts` | question library, `tailorQuestions`, `toCsv` | Referencias de dimensión válidas, ids únicos, exactamente una opción por nivel, todas las dimensiones cubiertas, tamaño del self-check, reglas de personalización, escape de CSV |
| `dsamm/__tests__/scoring.test.ts` | `levelToIndex`, `bandFor`, `riskFor`, `aggregateResponses`, `scoreAssessment` | Matemática del índice, bordes de las bandas, aumentos de riesgo (incl. el caso crítico 5/5), sin NaN con entrada vacía, tope del eslabón más débil, desacuerdo, orden de prioridad |
| `dsamm/__tests__/insights.test.ts` | `recommendActions`, `buildMiniProjects`, `buildSwot` | Orden, límites, exclusión de riesgo bajo, cuadrantes no vacíos |
| `dsamm/__tests__/anonymise.test.ts` | `anonymise` | Tokens de email, URL, teléfono, organización y persona; años y montos se conservan; ida y vuelta |
| `server/__tests__/safe-url.test.ts` | `isPrivateAddress`, `assertPublicHttpUrl` | Rangos privados, IPv6, IPv4 mapeada, esquemas, credenciales, DNS que resuelve a privada |
| `server/__tests__/content.test.ts` | `extractPage`, `heuristicResearch`, narrative | Eliminación de scripts, links de empresa del mismo origen, deducción del nombre (incl. `og:site_name`) y de la industria, dominio sin más, narrativa de plantilla, puntajes planos, fallback sin clave |
| `client/__tests__/narrative-client.test.ts` | `requestNarrative` | Ningún nombre, email ni teléfono real llega al cuerpo de la solicitud; los nombres se restauran en el resultado |

Aún sin cobertura: componentes React, flujos completos en el navegador y la llamada real a Claude. Ver PLAN.md, P0-1 y
P1-6.

---

## 10. Recetas de extensión

**Agregar una pregunta**
1. Agrega una entrada `q({...})` a `questions/foundations.ts` o al `BANK` en `questions/deep-dive.ts`.
2. Sigue las reglas de diseño de [maturity-model.es.md](maturity-model.es.md): entrega exactamente 5 etiquetas ordenadas
   del nivel 1 al 5, y usa un id único.
3. Define `industries: [...]` solo para un complemento de industria.
4. Ejecuta `npm test`. Las pruebas de la biblioteca hacen cumplir la estructura.

**Agregar una industria**
1. Agrégala a `INDUSTRIES` en `library.ts`.
2. Opcionalmente, agrega una regex a `INDUSTRIES` en `research.ts`, para que la investigación pueda sugerirla.
3. Agrega al menos una pregunta complementaria etiquetada con ella.

**Agregar o reponderar una dimensión**
1. Edita `dimensions.ts`.
2. Agrega una entrada en `CATALOGUE`, que `recommendActions` y `buildMiniProjects` necesitan.
3. Agrega ≥ 1 pregunta.
4. Actualiza las tablas en `maturity-model.md`.
5. Explica la evidencia en el commit.

**Cambiar una regla de scoring**
1. Cambia `SCORING`, o la función en `scoring.ts`.
2. Agrega una prueba.
3. Actualiza `scoring-model.md` en el mismo commit.

Recuerda que los resultados guardados de clientes cambiarán cuando se vuelvan a puntuar.

**Cambiar la forma del estado guardado**
1. Incrementa `version` y el sufijo de la clave de almacenamiento.
2. Agrega una migración en el `onLoad` de la página, para que los archivos JSON antiguos se sigan cargando.

---

## 11. Resumen de seguridad y privacidad

| Amenaza | Control | Dónde |
|---|---|---|
| SSRF a través de la investigación | Verificación de IP privada con resolución DNS, repetida en cada redirección; límites de tamaño y de tiempo | `safe-url.ts`, `scrape.ts` |
| Entrada malformada o de tamaño excesivo | Schemas Zod con topes de largo y de cantidad | `schemas.ts`, `http.ts` |
| Prompt injection desde sitios web | Contenido envuelto como datos; "usar solo el contenido entregado"; el LLM no puede cambiar los puntajes | `research.ts`, `narrative.ts` |
| Filtración de datos del cliente al LLM | Tokenización en el navegador; el mapping se queda en local | `narrative-client.ts`, `anonymise.ts` |
| Datos en reposo | Sin almacenamiento en el servidor; localStorage y JSON en poder del consultor | `persistent-store.ts` |
| Secretos | Solo variables de entorno; `.env*` ignorado por git | `.gitignore`, `.env.example` |

Dos salvedades:
- La URL de investigación y los datos del lead se envían al servidor en texto claro, porque se necesitan allí.
- El JSON guardado y los informes impresos contienen nombres reales. Anonimízalos antes de compartirlos (ver
  [trials.es.md](trials.es.md)).

---

## 12. Limitaciones conocidas

- La ruta real de Claude nunca se ha ejercitado.
- Las rutas de la API no requieren autenticación y no tienen rate limiting.
- La importación de JSON solo verifica `kind` y `version`.
- No hay pruebas de componentes ni E2E.
- Solo existen 3 preguntas complementarias de industria.
- Los pesos y umbrales son valores por defecto de expertos sin calibrar.
- La UI está solo en inglés.

El plan priorizado está en [`PLAN.es.md`](../PLAN.es.md) §6.

## 13. Solución de problemas

| Síntoma | Causa / solución |
|---|---|
| La narrativa dice "template" | No hay API key, `DSAMM_LLM=off`, o hubo un error del LLM. Revisa `narrative.warnings` |
| Investigación: "Host could not be resolved" / "Private or internal addresses…" | Falla de DNS, o la protección SSRF rechazó la dirección. Es lo esperado para sitios de intranet |
| Investigación: "… is not an HTML page" / HTTP 4xx | El sitio bloquea bots o devuelve contenido que no es HTML. Haz la reunión sin investigación |
| "Not a DSAMM discovery file." al cargar | Tipo de archivo incorrecto, o `kind`/`version` no coinciden |
| Se pierde el estado entre sesiones | El navegador bloquea el almacenamiento (modo privado). Usa Save JSON |
| Error de build sobre el export `runtime` | No está permitido con `cacheComponents`. Usa solo `maxDuration` |
