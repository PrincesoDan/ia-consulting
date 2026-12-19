> 🇬🇧 [English](process-playbook.md) · 🇪🇸 Español

# Manual de proceso DSAMM

Una guía paso a paso para ejecutar el servicio por etapas. No se requiere formación en ciencia de datos para las etapas 1–2.

## Etapa 1: Autoevaluación de madurez (generador de leads)

**Quién:** CxO, por su cuenta · **Tiempo:** 5 minutos · **Herramienta:** `/check`

1. Comparte el enlace (sitio web, LinkedIn, firma de correo, eventos).
2. El CxO responde 9 preguntas; el resultado es inmediato: índice, banda, barras por fundamento y los tres primeros pasos
   principales.
3. El CxO puede agendar una sesión de descubrimiento; el lead (nombre, correo, organización, puntaje; *no* las respuestas
   individuales) se envía al webhook configurado.
4. **Seguimiento dentro de 2 días hábiles**: haz referencia a su fundamento más débil en el contacto.

## Etapa 2: Descubrimiento inicial (As-Is vs To-Be)

**Quién:** Consultor de ventas + CxO · **Tiempo:** reunión de 30 minutos + 15 minutos de preparación · **Herramienta:** `/discovery`

**Antes de la reunión (15 min)**
1. Pestaña *Client & research* (cliente e investigación): ingresa la organización, el sitio web y los nombres. Haz clic en
   **Research website** (investigar sitio web).
2. Lee el perfil, las potenciales oportunidades de IA y las preguntas sugeridas para la reunión. Elige 1–2 oportunidades
   para conversar.

**En la reunión (30 min)**

| Minutos | Actividad |
|---|---|
| 0–5 | Propósito, el enfoque por etapas, confidencialidad |
| 5–20 | Pestaña *As-Is questions* (preguntas de situación actual): revisen juntos las preguntas (“Don't know” es una respuesta válida) |
| 20–27 | Pestaña *To-Be & success* (situación deseada y éxito): acuerden el nivel meta por fundamento; registren ROI, KPI (línea base → meta) y presupuesto |
| 27–30 | Mostrar el puntaje; acordar el siguiente paso (propuesta de *deep-dive*) |

**Después de la reunión**
1. Pestaña *Report* (informe): **Draft narrative** (redactar narrativa), revisa y edita la redacción donde sea necesario,
   **Print / PDF** (imprimir / PDF).
2. **Save JSON** (guardar JSON) en la carpeta del cliente (este es el registro oficial; la copia del navegador es solo una
   comodidad).

## Etapa 3: Análisis en profundidad (As-Is vs To-Be)

**Quién:** Analista de negocio + Científico de datos (+ Gerente de ventas para el informe final) · **Tiempo:** normalmente 1–2 semanas · **Herramienta:** `/deep-dive`

1. *Setup & stakeholders* (configuración y partes interesadas): datos del proyecto; agrega 4–8 partes interesadas (dueño
   del negocio, TI, datos, seguridad, finanzas, operaciones); adapta las preguntas según la industria y desmarca las que no
   sean pertinentes.
2. *Interviews* (entrevistas): selecciona la parte interesada y formula las preguntas (45–60 min cada una). El analista de
   negocio (BA) conduce; el científico de datos (DS) indaga en la evidencia (“muéstrame el diccionario de datos”).
3. *Scores & To-Be* (puntajes y situación deseada): revisa los puntajes, las **preguntas en disputa** (las partes
   interesadas no coinciden) y las dimensiones con baja cobertura; define las metas To-Be con el patrocinador; agrega notas
   del analista.
4. *Report* (informe): redacta la narrativa y luego, con el Gerente de ventas, finaliza los hallazgos clave, el FODA y los
   miniproyectos. Imprime a PDF.
5. Presenta; acuerden qué miniproyectos iniciar. Guarda el JSON.

## Lista de verificación de calidad antes de que cualquier informe salga de ERA

- [ ] Cobertura ≥ 70 % (de lo contrario, indicarlo explícitamente en el informe)
- [ ] Cada dimensión con riesgo crítico tiene una acción o un miniproyecto
- [ ] Narrativa revisada por una persona; ninguna afirmación que vaya más allá de la evidencia
- [ ] Consentimiento del cliente obtenido para cualquier uso fuera del proyecto; informes de pilotos anonimizados (ver [trials.es.md](trials.es.md))
