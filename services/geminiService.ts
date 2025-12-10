import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const solveMathWithGemini = async (prompt: string): Promise<{ result: string, explanation: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a helpful mathematical assistant. 
      Solve the following math problem or question: "${prompt}".
      
      Return the response in JSON format with two fields:
      1. "result": The final numerical or short text answer (e.g., "42" or "x = 5").
      2. "explanation": A brief, step-by-step explanation of how you solved it (max 2 sentences).
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            result: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["result", "explanation"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      result: "Error",
      explanation: "Failed to process the request. Please try again."
    };
  }
};