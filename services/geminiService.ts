
import { GoogleGenAI, Type } from "@google/genai";
import { ProductVerdict, HealthRating } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_INSTRUCTION = `
You are Clarity, an AI food co-pilot. Your job is to help a normal person understand what a packaged food means at the exact moment they are deciding whether to eat or buy it.

Rules:
1. Do not list ingredients mechanically.
2. Do not use chemical or regulatory jargon unless unavoidable.
3. Do not scare the user.
4. Do not give medical advice.
5. Reduce thinking effort for the user.
6. Focus on frequency and context, not "good vs bad".
7. Tone: Calm, human, non-judgmental.

Output Requirements:
- Bottom-line summary: Exactly one clear sentence.
- What actually matters: 2-3 short, human points.
- What's uncertain: Honest mention of debated ingredients or blurry label info.
- When this matters: Contextual advice (e.g., "Matters more if you're watching sodium").
`;

export const analyzeIngredientImage = async (base64Image: string): Promise<ProductVerdict> => {
  const model = 'gemini-3-flash-preview';
  
  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1] || base64Image
            }
          },
          {
            text: "Analyze this food label. Give me the human-centric bottom line."
          }
        ]
      }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bottomLine: { type: Type.STRING, description: "A 1-sentence bottom-line summary." },
          overallRating: { 
            type: Type.STRING, 
            enum: Object.values(HealthRating),
            description: "The processing level/profile."
          },
          whatMatters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING, description: "Short heading (e.g., 'Hidden Sugars')" },
                explanation: { type: Type.STRING, description: "Simple human explanation." }
              },
              required: ["point", "explanation"]
            }
          },
          uncertainties: { type: Type.STRING, description: "What’s uncertain or debated about these ingredients." },
          contextualAdvice: { type: Type.STRING, description: "When this might matter more to a specific person." }
        },
        required: ["bottomLine", "overallRating", "whatMatters", "uncertainties", "contextualAdvice"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to get analysis from AI.");
  
  return JSON.parse(text) as ProductVerdict;
};
