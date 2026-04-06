import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function solveMathProblem(base64Image: string, mimeType: string) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are an expert mathematics tutor. 
    Analyze the provided image of a math problem.
    1. Identify the problem clearly.
    2. Provide a step-by-step solution.
    3. Explain the reasoning for each step.
    4. Provide the final answer clearly at the end.
    
    Format your response using Markdown. Use LaTeX for mathematical notation where appropriate (e.g., $x^2 + y^2 = r^2$).
    Be encouraging and clear.
  `;

  const imagePart = {
    inlineData: {
      data: base64Image.split(',')[1] || base64Image,
      mimeType: mimeType,
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: [{ parts: [imagePart, { text: prompt }] }],
    });

    return response.text;
  } catch (error) {
    console.error("Error solving math problem:", error);
    throw new Error("Failed to solve the problem. Please make sure the image is clear and try again.");
  }
}
