> 🇬🇧 [English](scoring-model.md) · 🇪🇸 Español

# Modelo de puntuación DSAMM

Implementado en `src/lib/dsamm/scoring.ts`; todas las constantes ajustables están en el objeto `SCORING`. Probado en
`src/lib/dsamm/__tests__/scoring.test.ts`.

Objetivos de diseño (derivados de las preguntas de investigación): **confiable** (mismas respuestas → mismo puntaje, sin
intervención de un LLM), **explicable** (cada número va acompañado de sus razones), **comparable** (índice de 0 a 100 en
una escala fija y con dimensiones fijas).

## 1. Puntaje por pregunta

Cada opción respondida entrega su nivel `L ∈ {1..5}`. “Don't know” (no sé) se excluye.

Con varios encuestados (*deep-dive*), el puntaje de la pregunta es la **media** de los niveles de los encuestados, y la
desviación estándar poblacional se guarda como `spread`. Un `spread ≥ 1.0` marca la pregunta como **en disputa**: que las
partes interesadas discrepen en un nivel completo o más es un riesgo en sí mismo y un tema para la entrevista.

## 2. Puntaje por dimensión

```
score_d    = Σ (q_score × q_weight) / Σ q_weight        sobre las preguntas respondidas en d
coverage_d = preguntas respondidas / preguntas en d
index_d    = (score_d − 1) / 4 × 100                      (0–100)
```

Sin respuestas → `score = null`, `index = null` (nunca 0, nunca NaN).

## 3. Nivel de riesgo

| puntaje | riesgo base |
|---|---|
| < 2.0 | *critical* (crítico) |
| < 2.75 | *high* (alto) |
| < 3.5 | *medium* (medio) |
| ≥ 3.5 | *low* (bajo) |

Ajustes (cada uno sube el riesgo un nivel, con *critical* como máximo):
- **Dimensión crítica** y el riesgo base no es *low*: una debilidad en ella basta por sí sola para hundir un proyecto de IA.
- **Cobertura < 50 %**: no podemos responder por lo que no escuchamos.
- Sin ninguna respuesta → **high**.

## 4. Brecha y prioridad

```
gap_d      = meta To-Be − score_d                         (solo cuando se acordó una meta)
priority_d = max(0, target_eff − score_d) × weight_d × riskFactor
riskFactor = low 1 · medium 2 · high 3 · critical 4
target_eff = meta acordada, o 4 (Managed) por defecto
```

La prioridad determina el orden de las recomendaciones, los miniproyectos y el registro de riesgos.

## 5. Índice general y banda

```
overall = Σ (index_d × weight_d) / Σ weight_d             sobre las dimensiones con puntaje
```

| Índice | Banda |
|---|---|
| — | *Insufficient data* (datos insuficientes) |
| 0–39 | *Not ready* (no preparado) |
| 40–59 | *Emerging* (emergente) |
| 60–79 | *Ready with caveats* (preparado con salvedades) |
| 80–100 | *Ready* (preparado) |

**Tope por eslabón más débil:** si alguna dimensión crítica obtiene un puntaje menor a 2.0, la banda queda limitada a
**Emerging** (el índice en sí no se modifica, para que las comparaciones sigan siendo honestas) y se registra una razón.
Fundamento: una excelente plataforma en la nube no compensa la ausencia de datos ni la falta de un caso de negocio.

## 6. Explicabilidad

Cada resultado por dimensión incluye `reasons` (promedio y cantidad de evidencias, marca de criticidad, baja confianza,
disputas, brecha), y el resultado general incluye razones para el índice, el tope y la prioridad principal. Estas se
muestran en pantalla y en los informes.

## 7. Comparabilidad entre organizaciones

- Mismas dimensiones y pesos para todos los clientes de una etapa; la adaptación solo agrega o quita preguntas *dentro*
  de una dimensión.
- Informar el índice junto con la **cobertura**; comparar solo resultados con cobertura ≥ 70 %.
- Las etapas 1 y 2 comparten la escala de fundamentos, por lo que una autoevaluación se puede comparar con el
  descubrimiento posterior del mismo cliente.

## Calibración

Los pesos y umbrales son valores por defecto definidos por expertos. Después de los pilotos:
1. Registrar, para cada organización piloto, los puntajes y el juicio independiente del consultor (y, más adelante, el
   resultado del proyecto).
2. Verificar la consistencia interna por dimensión (α de Cronbach ≥ 0.7 entre encuestados); revisar las preguntas que no
   se correlacionan.
3. Ajustar `SCORING` y los pesos de las dimensiones; cada cambio es un commit revisado, con su evidencia en el PR.
