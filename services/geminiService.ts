import { GoogleGenAI, Type } from "@google/genai";
import { AttributionReport, ConfidenceLevel } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const reportSchema = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: { type: Type.STRING },
    methodology: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
        techniques: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['description', 'techniques'],
    },
    mostLikelyAuthor: { type: Type.STRING },
    confidenceLevel: {
      type: Type.STRING,
      enum: ['Alta', 'Moderada', 'Baja', 'No Concluyente'] as ConfidenceLevel[],
    },
    comparativeAnalysis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          authorName: { type: Type.STRING },
          justification: { type: Type.STRING },
          similarityScore: { type: Type.NUMBER },
        },
        required: ['authorName', 'justification', 'similarityScore'],
      },
    },
  },
  required: ['executiveSummary', 'methodology', 'mostLikelyAuthor', 'confidenceLevel', 'comparativeAnalysis'],
};

export const identifyAuthor = async (anonymousText: string, authorSamples: { name: string, text: string }[]): Promise<AttributionReport> => {
  const authorSamplesString = authorSamples
    .map(sample => `
--- MUESTRA DE AUTOR: "${sample.name}" ---
${sample.text}
--- FIN DE MUESTRA ---
`)
    .join('\n');

  const prompt = `
    Eres un experto en lingüística forense y estilometría. Tu tarea es realizar un análisis de atribución de autoría. Se te proporcionará un texto anónimo y varias muestras de texto de autores conocidos. Debes determinar cuál de los autores conocidos es el más probable autor del texto anónimo.

    El informe completo y todo su contenido DEBE ESTAR EN ESPAÑOL.

    1.  **Analiza el Texto Anónimo:** Identifica sus características estilísticas clave (léxico, sintaxis, puntuación, idiosincrasias).
    2.  **Compara con cada Autor Conocido:** Compara sistemáticamente el estilo del texto anónimo con el de cada muestra de autor. Cuantifica la similitud y proporciona una justificación detallada para cada comparación, destacando similitudes y diferencias.
    3.  **Concluye:** Basado en tu análisis comparativo, declara al autor más probable y asigna un nivel de confianza (Alta, Moderada, Baja, No Concluyente).
    4.  **Genera el Informe:** Devuelve tus hallazgos como un único objeto JSON que se adhiera estrictamente al esquema proporcionado. El tono debe ser formal y objetivo.

    --- TEXTO ANÓNIMO ---
    ${anonymousText}
    --- FIN TEXTO ANÓNIMO ---

    ${authorSamplesString}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: reportSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    
    const startIndex = jsonText.indexOf('{');
    const endIndex = jsonText.lastIndexOf('}');

    if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
      console.error("Respuesta de la IA no contenía un objeto JSON válido:", jsonText);
      throw new Error("La respuesta de la IA no contenía un objeto JSON válido.");
    }
    
    const jsonString = jsonText.substring(startIndex, endIndex + 1);
    const reportData = JSON.parse(jsonString);
    
    if (!reportData.executiveSummary || !reportData.mostLikelyAuthor) {
        console.error("Se recibió una estructura de informe no válida de la IA. Datos recibidos:", reportData);
        throw new Error("Se recibió una estructura de informe no válida de la IA.");
    }

    return reportData as AttributionReport;

  } catch (error) {
    console.error("Error al generar o analizar el informe estilométrico:", error);
    throw new Error("No se pudo obtener un análisis válido del modelo de IA.");
  }
};
