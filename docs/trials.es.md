> 🇬🇧 [English](trials.md) · 🇪🇸 Español

# Protocolo de pilotos (≥ 3 organizaciones)

## Selección

Buscar variedad: al menos una organización pequeña (< 50 personas), una mediana y una regulada o intensiva en datos.

## Por cada piloto

1. **Consentimiento**: acuerdo escrito que cubra el propósito, los datos tratados, la anonimización y la publicación en el
   informe de DATA605.
2. Ejecutar la etapa 1 con el CxO, luego la etapa 2 y después la etapa 3 (o un *deep-dive* reducido con ≥ 3 partes
   interesadas).
3. Guardar el JSON de cada etapa en la carpeta privada del piloto (nunca en este repositorio).
4. Recoger retroalimentación con el formulario de más abajo.
5. Registrar los hallazgos y cambios en el registro del sprint.

## Anonimización antes de compartir

- La aplicación tokeniza nombres de organizaciones, personas, correos electrónicos, números de teléfono y URL antes de que
  cualquier texto se envíe al LLM (`src/lib/dsamm/anonymise.ts`), pero el JSON guardado y el informe impreso contienen
  los nombres reales.
- Para un informe de muestra que se pueda compartir: reemplazar el nombre de la organización por “Organización A/B/C”,
  eliminar los nombres de las partes interesadas (manteniendo los roles), eliminar el sitio web y cualquier detalle
  identificable de la narrativa, y luego imprimir.
- Mantener la correspondencia entre tokens y nombres solo en la carpeta privada del piloto; eliminar los datos en bruto
  al término del proyecto, salvo que el consentimiento indique otra cosa.

## Formulario de retroalimentación (escala de 5 puntos + comentarios)

1. Las preguntas fueron fáciles de entender.
2. El puntaje coincidió con mi propia visión de nuestra preparación.
3. Las acciones recomendadas son pertinentes y realistas.
4. El tiempo requerido fue razonable en relación con el valor obtenido.
5. Pagaría por la siguiente etapa. (¿Por qué sí / por qué no?)
6. ¿Qué faltó? ¿Qué eliminaría?

## Evaluación

| Métrica | Meta |
|---|---|
| Tiempo de realización de la etapa 1 | ≤ 7 min (mediana) |
| Acuerdo con “el puntaje coincidió con mi visión” | ≥ 4 / 5 en promedio |
| Coincidencia consultor–herramienta en los 3 riesgos principales | ≥ 2 de 3 |
| Conversión etapa 1 → etapa 2 | hacer seguimiento; sin meta para el MVP |

Los resultados alimentan el paso de calibración en [scoring-model.es.md](scoring-model.es.md#calibración).
