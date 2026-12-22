> 🇬🇧 [English](PLAN.md) · 🇪🇸 Español

# PLAN: traspaso para agentes y hoja de ruta

> **Lee esto primero.** Este archivo es el punto de entrada para cualquier agente (o persona) que retome DSAMM. Registra
> lo que ya está construido, las reglas que no se pueden romper, cómo verificar el trabajo y lo que sigue.
> Mantenlo al día: cuando termines un ítem del backlog, muévelo a "Registro de lo hecho" y agrega lo nuevo que aprendiste.
> La versión canónica es [PLAN.md](PLAN.md) (inglés). Si cambias una, actualiza la otra en el mismo commit.

**Última actualización:** 2026-11-05 · **Rama:** `main` · **Remoto:** `github.com/PrincesoDan/ia-consulting` (público)

## 1. Qué es este proyecto

DSAMM (Data Science Architecture Maturity Model) es el MVP de un servicio por etapas para evaluar qué tan preparada está
una organización para la IA. Es para ERA Group, en el marco del proyecto "ERA 1" del curso DATA605 de la University of
Canterbury.

El enunciado está en `info/ERA1_DSAMM_Project_Description.md`. Esa carpeta es **privada y git la ignora**: nunca la
subas al repo ni copies su contenido en él.

Tres herramientas, un solo motor:

| Etapa | Ruta | Propósito |
|---|---|---|
| 1 | `/check` | Autoevaluación de 9 preguntas para CxO, puntaje inmediato, captura del lead |
| 2 | `/discovery` | Reunión consultor + CxO: investigación web, As-Is, To-Be, ROI/KPIs/presupuesto, informe |
| 3 | `/deep-dive` | Entrevistas a varios stakeholders sobre 14 dimensiones de arquitectura; registro de riesgos, FODA, mini-proyectos |
| — | `/library` | Explorar, filtrar y exportar la biblioteca de 60 preguntas |

## 2. Orden de lectura para un agente nuevo

1. Este archivo.
2. `AGENTS.md`: Next.js 16 trae cambios incompatibles con versiones anteriores. Lee `node_modules/next/dist/docs/`
   antes de tocar rutas o configuración.
3. `docs/technical-reference.es.md`: referencia módulo por módulo (tipos, funciones, contratos de API, estado, tests).
4. `docs/scoring-model.es.md`: las fórmulas. **Si cambias el código, cambia también este documento.**
5. `docs/superpowers/specs/2026-11-05-dsamm-mvp-design.md`: el diseño original y sus decisiones (en inglés).

## 3. Estado actual

Todo lo que sigue está implementado, con commit y push (commits `7e23d0f` → `3acc5b3`).

| Área | Estado | Evidencia |
|---|---|---|
| Modelo de madurez: 6 fundamentos + 14 dimensiones de arquitectura | ✅ | `src/lib/dsamm/dimensions.ts` |
| Biblioteca: 60 preguntas (9 self-check, 17 discovery, 43 deep-dive) | ✅ | `src/lib/dsamm/questions/` |
| Puntaje determinista, riesgo, tope por eslabón débil, desacuerdo, prioridad | ✅ | `src/lib/dsamm/scoring.ts` |
| Recomendaciones, mini-proyectos, FODA | ✅ | `recommendations.ts`, `catalogue.ts`, `swot.ts` |
| Anonimización en el navegador | ✅ | `anonymise.ts`, `src/lib/client/narrative-client.ts` |
| Investigación web con protección SSRF, Claude + respaldo por palabras clave | ✅ (no se ha probado con Claude) | `src/lib/server/{safe-url,scrape,research}.ts` |
| Narrativa: Claude + plantilla de respaldo | ✅ (no se ha probado con Claude) | `src/lib/server/narrative.ts` |
| Webhook de leads | ✅ (aún no hay webhook configurado) | `src/app/api/lead/route.ts` |
| UI de las 4 rutas, guardar/cargar JSON, imprimir a PDF | ✅ | `src/app/*`, `src/components/*` |
| Docs: modelo, puntaje, arquitectura, guía del proceso, pruebas, gestión (inglés + español) | ✅ | `docs/` |
| Tests unitarios | ✅ 77/77 pasando | `npm test` |
| Lint / tipos / build | ✅ limpios | ver §5 |
| Llamada real a la API de Claude | ❌ nunca se ha corrido (no hay `ANTHROPIC_API_KEY` en este entorno) | — |
| Deploy | ❌ no se ha desplegado | — |
| Pruebas con ≥ 3 organizaciones y calibración | ❌ trabajo humano, sin empezar | `docs/trials.es.md` |

## 4. Reglas que no se pueden romper

1. **Los puntajes son deterministas.** Nada de lo que produce el LLM fija ni cambia un puntaje, riesgo, banda o
   prioridad. El LLM solo redacta texto a partir de un `AssessmentResult` ya calculado.
2. **El servidor recalcula.** `/api/narrative` llama a `assess()` con las respuestas originales y descarta cualquier
   puntaje que mande el cliente.
3. **Funciona sin IA.** Toda función con LLM tiene una versión determinista de respaldo (`heuristicResearch`,
   `fallbackNarrative`). `generateNarrative` y `researchCompany` no pueden lanzar errores por culpa del LLM.
4. **No se guardan datos del cliente en el servidor.** No hay base de datos. El estado vive en el navegador
   (`localStorage`) y en los archivos JSON que guarda el consultor. No agregues persistencia sin una decisión explícita.
5. **Anonimiza antes del LLM.** El navegador reemplaza por códigos el texto libre (notas, medidas de éxito, oportunidades,
   nombre de la organización) en `requestNarrative`, antes de enviarlo con POST.
6. **Protección SSRF en todo fetch** a una URL ingresada por un usuario (`assertPublicHttpUrl`, que se repite en cada
   redirección).
7. **Zod en el body de cada ruta** (`src/lib/dsamm/schemas.ts` + `parseJson`).
8. **Una sola fuente para los parámetros ajustables.** Las constantes del puntaje viven en `SCORING`; los pesos y las
   marcas de dimensión crítica, en `dimensions.ts`.
9. Estilo de código:
   - TypeScript estricto, sin `any` (usa `unknown` y acota el tipo).
   - Tipos explícitos en todos los parámetros.
   - Conventional commits.
   - Nada de secretos en git: git ignora `.env*`, salvo `.env.example`.
10. **La documentación es bilingüe.** Cada documento `X.md` (inglés) tiene su gemelo `X.es.md` (español chileno, nunca
    voseo). Si cambias uno, actualiza el otro en el mismo commit. La excepción es `docs/superpowers/`, que guarda
    registros históricos y queda solo en inglés. Si las versiones no coinciden, manda la versión en inglés.

## 5. Cómo verificar

```bash
npm install
npm test            # 77 tests, ~1 s
npm run lint
npm run typecheck
npm run build
npm run dev         # http://localhost:3000; prueba /check, /discovery, /deep-dive, /library
```

Revisiones manuales que vale la pena repetir después de cambios en la UI o en la API:
- En `/discovery`, "Research website" con un dominio sin `https://` (por ejemplo `canterbury.ac.nz`) devuelve un perfil,
  no "Invalid URL".
- `curl -X POST localhost:3000/api/research -H 'content-type: application/json' -d '{"url":"http://localhost"}'`
  devuelve **400**.
- En `/deep-dive`, si dos stakeholders responden una pregunta con 1 y 5, la pregunta aparece como disputada.
- Sin key, las narrativas muestran "template" y no hay errores en la consola.

## 6. Backlog (priorizado)

Cada ítem trae primero el **porqué** y después el criterio de "terminado". Toma desde arriba, salvo que el usuario diga
otra cosa.

### P0: antes de mostrárselo a un cliente real

1. **Probar la conexión real con Claude.** Las llamadas al SDK compilan, pero nunca se han ejecutado.
   - *Terminado cuando:* con `ANTHROPIC_API_KEY` definida, una llamada de investigación y una de narrativa devuelven
     `generatedBy: "claude"`.
   - Anota el uso de tokens y el costo por llamada en `docs/architecture.md` y en `docs/architecture.es.md`.
   - Si se rechaza el helper de parseo o los flags beta, corrige `src/lib/server/claude.ts` revisando el SDK instalado
     (`node_modules/@anthropic-ai/sdk`). No adivines.
2. **Limitar el uso de las rutas que cuestan plata.** `/api/research` y `/api/narrative` no piden autenticación y cada
   una puede gatillar una llamada al LLM, así que cualquiera con la URL puede gastar el presupuesto de la API.
   - *Terminado cuando:* hay un límite por IP (o una clave compartida para consultores, definida en una variable de
     entorno) en ambas rutas, con tests.
   - Documenta la decisión en "Security" de `docs/architecture.md` y en su versión en español.
3. **Decidir la visibilidad del repo.** El repo en GitHub es público. Lo decide el usuario: no lo cambies sin que te lo
   pida.
4. **Deploy** (Vercel u otro) con `ANTHROPIC_API_KEY` y `LEAD_WEBHOOK_URL` configuradas.
   - *Terminado cuando:* la URL está en ambos README y las cuatro rutas responden 200.

### P1: calidad del producto

5. **Webhook de leads.** Configura `LEAD_WEBHOOK_URL` (Make, Zapier o Sheets) y verifica que `/api/lead` devuelva
   `{stored:true}`.
6. **Tests de componentes y E2E.** Hoy solo la lógica pura tiene tests unitarios. Agrega Playwright (o Testing Library)
   para los tres asistentes:
   - responder → puntaje → informe;
   - guardar y cargar el JSON sin pérdidas;
   - vista de impresión.
7. **Validación estricta al importar JSON.** `isDiscoveryState` e `isDeepDiveState` solo revisan `kind` y `version`, y
   después mezclan el archivo sobre `INITIAL`. Valida la forma completa con Zod, para que un archivo editado a mano no
   rompa la pantalla.
8. **Migraciones de estado.** Las claves de almacenamiento son `dsamm.check.v1`, `dsamm.discovery.v1` y
   `dsamm.deep-dive.v1`. Cualquier cambio en la forma del estado necesita subir `version` y una migración, para que los
   JSON guardados antes se sigan pudiendo cargar.
9. **Más preguntas por industria.** Hoy solo existen `data-ind-retail`, `comp-ind-health` y `ad-ind-proc`, mientras que
   `INDUSTRIES` lista 9 industrias.

### P2: después de las pruebas (requiere datos reales)

10. **Calibración** según la sección "Calibration" de `docs/scoring-model.md`:
    - α de Cronbach por dimensión;
    - revisión de pesos y umbrales en `SCORING` y en `dimensions.ts`;
    - la evidencia queda registrada en el PR.
11. **Informes de muestra anonimizados** para el informe de DATA605 (ver `docs/trials.es.md`).
12. Opcional: textos de la UI en español o en maorí. Hoy la UI está en inglés porque el cliente y el socio están en
    Nueva Zelanda.

## 7. Lo que hemos aprendido

- **Next.js 16.4 con `cacheComponents: true`.**
  - No se permite `export const runtime` en los segmentos de ruta. `maxDuration` sí.
  - Las páginas que leen `localStorage` son componentes de cliente. Las envuelve un `page.tsx` de servidor que solo
    define `metadata`.
- **No confíes en los conteos de preguntas por etapa.** Discovery incluye las preguntas del self-check, así que cuenta
  los ids únicos con `getAllQuestions()`.
- **El aumento de riesgo por dimensión crítica solo aplica si el riesgo base no es `low`.** Si no, una dimensión crítica
  con 5/5 mostraría riesgo medio.
- **`fallbackNarrative` solo nombra un "área más fuerte" cuando los puntajes no están empatados.**
- **Heurística de la investigación.**
  - El nombre sale de `og:site_name`; si no hay, del segmento del título que coincide con el dominio; y si no, del
    primer segmento.
  - La industria es la expresión regular con más coincidencias, no la primera que calza.
  - `hostnameOf` normaliza los dominios escritos sin `https://`.
- **Discovery solo adopta la industria que sugiere la investigación si está en `INDUSTRIES`.**
- `next dev` reescribe el bloque de `AGENTS.md`. Haz commit de ese bloque tal como queda.

## 8. Registro de lo hecho

| Fecha | Qué | Commit |
|---|---|---|
| 2026-11-05 | Scaffold Next.js 16 + Tailwind + Vitest | `7e23d0f` |
| 2026-11-05 | Núcleo del dominio: modelo, biblioteca, puntaje, recomendaciones, anonimización | `4634c12` |
| 2026-11-05 | API: investigación (con protección SSRF), narrativa, leads | `02cc93b` |
| 2026-11-05 | UI: check, discovery, deep-dive, library | `966cad0` |
| 2026-11-05 | Docs: modelo, puntaje, arquitectura, guía del proceso, pruebas, gestión | `3acc5b3` |
| 2026-11-05 | Traspaso para agentes (`PLAN.md`, `CLAUDE.md`), referencia técnica, README actualizado | (sin commit) |
| 2026-11-05 | Versiones en español (`*.es.md`) del README, el PLAN y todos los docs fuera de `docs/superpowers/` | (sin commit) |
