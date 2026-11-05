# Lista de lectura — DSAMM (ERA 1)

Orden sugerido: primero **A** (cómo construir el modelo), luego **B** (qué medir), luego **C** (cómo puntuar y validar).
✅ = PDF + versión `.md` en esta carpeta (convertida con pymupdf4llm; para descargas manuales nuevas, reconvertir) · ⬇️ = descargar a mano desde el navegador (el sitio bloquea descargas automáticas) y guardarlo con el nombre indicado.

## A. Cómo se construye un modelo de madurez (método)

| # | Paper | Por qué leerlo | Estado |
|---|---|---|---|
| 12 | Becker, Knackstedt & Pöppelbuß (2009). *Developing Maturity Models for IT Management.* BISE 1(3), 213–222. doi:10.1007/s12599-009-0044-5 | Procedimiento estándar para diseñar un maturity model; es la metodología a citar. | ⬇️ [Springer PDF (OA)](https://link.springer.com/content/pdf/10.1007/s12599-009-0044-5.pdf) → `12_Becker2009_Developing_Maturity_Models.pdf` |
| 05 | de Bruin, Rosemann, Freeze & Kulkarni (2005). *Understanding the Main Phases of Developing a Maturity Assessment Model.* ACIS. | Fases scope → design → populate → test → deploy → maintain. Útil para el plan. | ✅ |

## B. Qué dimensiones medir (AI readiness / maturity)

| # | Paper | Por qué leerlo | Estado |
|---|---|---|---|
| 01 | Jöhnk, Weißert & Wyrtki (2021). *Ready or Not, AI Comes — An Interview Study of Organizational AI Readiness Factors.* BISE. doi:10.1007/s12599-020-00676-7 | **Lectura #1.** 5 categorías, factores de readiness y 58 indicadores reutilizables como preguntas. Advierte sesgo de autoevaluación. | ⬇️ [Springer PDF (OA)](https://link.springer.com/content/pdf/10.1007/s12599-020-00676-7.pdf) → `01_Johnk2021_Ready_or_Not_AI_Readiness.pdf` |
| 02 | Sadiq, Safie, Abd Rahman & Goudarzi (2021). *Artificial intelligence maturity model: a systematic literature review.* PeerJ CS 7:e661. | Panorama de AI maturity models; tendencia a 5 niveles, grilla, representación continua. | ⬇️ [PeerJ](https://peerj.com/articles/cs-661/) o [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8409328/) → `02_Sadiq2021_AI_Maturity_Model_SLR.pdf` |
| 03 | MITRE (2023). *The MITRE AI Maturity Model and Organizational Assessment Tool Guide.* | Modelo práctico: 6 pilares, 20 dimensiones, 5 niveles, cuestionario de alternativas que genera score. El más parecido a lo que pide ERA. | ⬇️ [MITRE PDF](https://www.mitre.org/sites/default/files/2023-11/PR-22-1879-MITRE-AI-Maturity-Model-and-Organizational-Assessment-Tool-Guide.pdf) → `03_MITRE2023_AI_Maturity_Model_Guide.pdf` |
| 04 | NIST (2023). *AI Risk Management Framework (AI RMF 1.0)*, NIST AI 100-1. | Referencia del enunciado; base para dimensiones de gobernanza/riesgo. | ✅ |
| 07 | Sawang & Sornlertlamvanich (2026). *AI Maturity in SMEs: A Framework of Internalized and Ecosystem-Embedded Capabilities.* arXiv:2603.08728 | 8 dimensiones, 5 niveles, maturity no lineal; relevante si los clientes piloto son pymes. | ✅ |
| 08 | Nikiforova et al. (2025). *Responsible AI Adoption in the Public Sector: A Data-Centric Taxonomy of AI Adoption Challenges.* arXiv:2510.09634 | 13 desafíos de datos (TOE), validados con 21 expertos. Insumo para la dimensión Data. | ✅ |
| 10 | Übellacker (2025). *Making Sense of AI Limitations: How Individual Perceptions Shape Organizational Readiness for AI Adoption.* arXiv:2502.15870 | 49 pp (estudio cualitativo). Dimensión Literacy / Change Management. | ✅ |
| 11 | *Development and Evaluation of a Maturity Model for AI Deployment Capability of Manufacturing Companies* (2024). Information Systems Management. doi:10.1080/10580530.2024.2319041 | Compara 11 AI maturity models y muestra una matriz de indicadores **con pesos** (Data 32%, Strategy 24%…). Ejemplo concreto de scoring. | ⬇️ [T&F PDF (OA)](https://www.tandfonline.com/doi/pdf/10.1080/10580530.2024.2319041?download=true) → `11_Manufacturing2024_AI_Deployment_Maturity.pdf` |

## C. Cómo puntuar y validar el score

| # | Paper | Por qué leerlo | Estado |
|---|---|---|---|
| 06 | Albous & Anouze (2025). *From Vision to Validation: A Theory- and Data-Driven Construction of a GCC-Specific AI Adoption Index.* arXiv:2509.05474 | Construye un índice compuesto y lo valida con PCA, clustering y PLS-SEM. Modelo de cómo validar estadísticamente. | ✅ |
| 09 | Hou et al. (2026). *Assessing the AI Readiness of Construction Datasets: A Multidimensional Operational Framework.* arXiv:2610.25499 | Scoring por atributo, *applicability screening* y verificación automática vs manual (90,5% de acuerdo). Idea útil para Stage 2 con IA. | ✅ |

## Pendientes / por buscar
- Pöppelbuß & Röglinger (2011), *What makes a useful maturity model?* (ECIS) — principios de diseño, incluye cómo definir reglas de nivel.
- Métodos de pesos por expertos (AHP / Delphi) aplicados a maturity models — no verificado aún, buscar un paper de referencia.
- Hallazgos de ScholarAI aún sin revisar: Eliseo et al. (2025, CLEI) maturity model para AI adoption en Industria 4.0; da Silva Baptista & Fontes (2026, IEEE) herramienta de evaluación de madurez de IA.
