import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DocumentType } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const generateLegalDocument = async (
  docType: DocumentType,
  formData: Record<string, string>
): Promise<string> => {
  try {
    const inputs = Object.entries(formData)
      .map(([key, value]) => `- ${key}: ${value}`)
      .join('\n');

    const prompt = `
      Actúa como un abogado experto y redactor jurídico con amplia experiencia en legislación civil y comercial.
      
      Tu tarea es redactar un documento legal formal del tipo: "${docType}".
      
      Utiliza la siguiente información proporcionada por el usuario para completar el documento. Si falta algún dato no esencial, utiliza marcadores de posición entre corchetes (ej: [COMPLETAR DATOS]).
      
      Información de entrada:
      ${inputs}
      
      Instrucciones de formato:
      - El documento debe ser profesional, claro y legalmente válido.
      - Utiliza un lenguaje formal y preciso.
      - Estructura el documento con cláusulas numeradas claramente.
      - No incluyas explicaciones previas ni posteriores, solo el cuerpo del documento legal.
      - Usa formato Markdown (negritas para títulos, listas, etc.).
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        temperature: 0.3, // Low temperature for consistency and precision
      }
    });

    return response.text || "Hubo un error al generar el documento.";
  } catch (error) {
    console.error("Error generating document:", error);
    throw new Error("Fallo en la generación del documento con Gemini.");
  }
};

export const analyzeLegalDocument = async (text: string): Promise<string> => {
  try {
    const prompt = `
      Actúa como un abogado senior encargado de la revisión de contratos (Due Diligence).
      Analiza el siguiente texto legal y proporciona un informe detallado.
      
      Texto a analizar:
      """
      ${text}
      """
      
      Tu respuesta debe estar en formato Markdown y contener las siguientes secciones:
      1. **Resumen Ejecutivo**: Muy breve descripción del propósito del documento.
      2. **Análisis de Riesgos**: Lista de cláusulas peligrosas, ambiguas o abusivas para alguna de las partes.
      3. **Elementos Faltantes**: Qué cláusulas estándar o protecciones legales parecen faltar.
      4. **Sugerencias de Mejora**: Recomendaciones concretas de redacción.
      5. **Evaluación General**: Una calificación del 1 al 10 sobre la solidez legal del documento.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        temperature: 0.2,
      }
    });

    return response.text || "No se pudo analizar el documento.";
  } catch (error) {
    console.error("Error analyzing document:", error);
    throw new Error("Fallo en el análisis del documento.");
  }
};

export const chatWithLegalAssistant = async (
  history: { role: 'user' | 'model'; text: string }[],
  newMessage: string
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: "Eres Lexi, un asistente legal virtual inteligente. Tu objetivo es ayudar a usuarios a entender conceptos legales, explicar trámites y guiar en el uso de la plataforma. NO das consejos legales vinculantes ni representas a un abogado humano en juicio. Siempre sugiere consultar a un profesional para casos complejos. Sé conciso, profesional y amable.",
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "Lo siento, no pude procesar tu consulta.";
  } catch (error) {
    console.error("Error in chat:", error);
    throw new Error("Error en el servicio de chat.");
  }
};
