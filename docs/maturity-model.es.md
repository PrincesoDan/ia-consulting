> 🇬🇧 [English](maturity-model.md) · 🇪🇸 Español

# Modelo de madurez DSAMM

## Niveles

Cada pregunta ofrece cinco afirmaciones, cada una asociada a un nivel, además de “Don't know” (no sé).

| Nivel | Nombre | Significado |
|---|---|---|
| 1 | *Initial* (inicial) | Ad hoc, sin documentación, dependiente de personas específicas |
| 2 | *Developing* (en desarrollo) | Necesidad reconocida, esfuerzos aislados o reactivos |
| 3 | *Defined* (definido) | Documentado y aplicado en áreas clave |
| 4 | *Managed* (gestionado) | Medido, con responsables definidos y aplicado de forma consistente: la meta por defecto para estar preparado para la IA |
| 5 | *Optimised* (optimizado) | Mejorado continuamente, automatizado, estratégico |

“Don't know” nunca se puntúa como un nivel: reduce la *cobertura* (confianza) y constituye en sí mismo un hallazgo.

## Fundamentos de preparación: etapas 1 y 2

| Dimensión | Peso | Crítica | Qué pregunta |
|---|---|---|---|
| *AI Literacy* (alfabetización en IA) | 1.0 | | ¿Comprenden los líderes y el personal lo que la IA puede y no puede hacer? |
| *Data* (datos) | 1.5 | ✔ | ¿Están disponibles los datos que la IA necesita, son confiables y tienen un responsable? |
| *Cyber Security* (ciberseguridad) | 1.0 | ✔ | ¿Se pueden proteger los datos, los modelos y los procesos habilitados por IA? |
| *Compliance* (cumplimiento) | 1.0 | ✔ | ¿Existen resguardos de privacidad, regulatorios y éticos? |
| *Change Management* (gestión del cambio) | 1.0 | | ¿Puede la organización lograr que las personas adopten nuevas formas de trabajo? |
| *Strategy* (estrategia) | 1.5 | ✔ | ¿Existe un caso de negocio, un patrocinador, un presupuesto y una medida de éxito? |

## Dimensiones de arquitectura: etapa 3

| Dimensión | Peso | Crítica |
|---|---|---|
| *Enterprise / Governance* (empresa / gobernanza) | 1.25 | ✔ |
| *Business* (negocio) | 1.25 | |
| *Data* (datos) | 1.5 | ✔ |
| *AI / ML* (IA / aprendizaje automático) | 1.0 | |
| *Cloud* (nube) | 0.75 | |
| *Integration* (integración) | 1.0 | |
| *Cybersecurity* (ciberseguridad) | 1.0 | ✔ |
| *Infrastructure* (infraestructura) | 0.75 | |
| *Application* (aplicaciones) | 0.75 | |
| *Technology Standards & Platforms* (estándares y plataformas tecnológicas) | 0.75 | |
| *Repository & Documentation* (repositorio y documentación) | 0.75 | |
| *Lifecycle & Technical Debt* (ciclo de vida y deuda técnica) | 0.75 | |
| *Capability & Skills* (capacidades y competencias) | 1.25 | |
| *Measurement & Value* (medición y valor) | 1.25 | ✔ |

**Por qué estos pesos y marcas de criticidad.** Los datos y el caso de negocio (*Strategy*, *Measurement & Value*) tienen el
mayor peso porque las razones más comunes por las que se abandonan los proyectos de IA son datos que no están preparados
para la IA y un vínculo poco claro con el valor (Gartner, 2025). *Governance*, *Compliance* y *Cybersecurity* son *críticas*
porque una falla en ellas detiene un proyecto independientemente de su calidad técnica (NIST AI RMF 1.0; ISO/IEC 42001).
Los pesos son valores por defecto definidos por expertos, almacenados en `src/lib/dsamm/dimensions.ts`, y se calibrarán
después de los pilotos (ver [scoring-model.es.md](scoring-model.es.md#calibración)).

## Biblioteca de preguntas

- Fuente: `src/lib/dsamm/questions/`. Se puede explorar y exportar en `/library`.
- Las preguntas de **autoevaluación** (*Self-check*) están redactadas para que un ejecutivo C-level (CxO) las responda solo
  (9 preguntas, cubren todos los fundamentos).
- Las preguntas de **descubrimiento** (*Discovery*) agregan profundidad para la reunión de 30 minutos (15 base + complementos
  por industria).
- Las preguntas de **análisis en profundidad** (*Deep-dive*): 3 por dimensión de arquitectura (42 base + complementos por
  industria), formuladas a cada parte interesada.

### Reglas de diseño para nuevas preguntas

1. Un tema por pregunta; comportamiento observable, no opinión (“¿Se miden las líneas base?” en lugar de “¿Valoran los datos?”).
2. Cinco afirmaciones mutuamente excluyentes, ordenadas de *Initial* a *Optimised*, redactadas de modo que una persona no
   experta pueda elegir una en menos de 30 segundos.
3. El nivel 4 debe describir cómo se ve estar “preparado para la IA” en ese tema.
4. Agregar `help` cuando el entrevistador necesite contexto; agregar `weight` > 1 solo con una razón documentada.
5. Las preguntas específicas de una industria definen `industries: [...]`; las preguntas base lo dejan vacío.
6. Ejecutar `npm test`: las pruebas de la biblioteca verifican que las dimensiones sean válidas, que los ids sean únicos y
   que haya exactamente una opción por nivel.

### Adaptación por cliente

En *Discovery* y *Deep-dive*, “Tailor questions for this client” (adaptar preguntas para este cliente) permite seleccionar
una industria (lo que agrega sus preguntas) y desmarcar las preguntas que no aplican. Las preguntas excluidas no afectan
la cobertura.
