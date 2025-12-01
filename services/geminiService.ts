import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Helper to initialize the client
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Step 1: Analyze the uploaded images to generate a message and an art prompt.
 */
export const analyzeImageForBirthday = async (
  base64Images: string[], 
  personName: string,
  customMessage?: string
): Promise<AnalysisResult> => {
  const ai = getClient();
  
  // Create parts for all images
  const imageParts = base64Images.map(img => ({
    inlineData: {
      mimeType: 'image/jpeg',
      data: img.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '')
    }
  }));

  let promptText = `Analyze these images to create a personalized birthday card for ${personName || "a friend"}.
  1. Identify the main subjects and the overall vibe (e.g., fun, elegant, childish, outdoor).
  2. Create a descriptive prompt for an AI image generator to create a festive "birthday card background" that matches the vibe.
  3. Suggest a hex color code that matches the image vibe.`;

  if (customMessage && customMessage.trim()) {
    promptText += `
    4. Message: The user has provided this specific message: "${customMessage}". You MUST use this EXACT text for the 'message' field in the JSON response.`;
  } else {
    promptText += `
    4. Message: Write a short, warm, and fun birthday message (max 25 words) suitable for ${personName || "this person"}. Include the name "${personName}" in the message if provided.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          ...imageParts,
          { text: promptText }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            message: { type: Type.STRING, description: "The birthday message" },
            artPrompt: { type: Type.STRING, description: "The prompt for the background image generation" },
            themeColor: { type: Type.STRING, description: "A hex color code matching the vibe" }
          },
          required: ["message", "artPrompt", "themeColor"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing image:", error);
    throw new Error("Failed to analyze the images. Please try again.");
  }
};

/**
 * Step 2: Generate the festive background art.
 */
export const generateBirthdayArt = async (artPrompt: string): Promise<string> => {
  const ai = getClient();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Create a high-quality, festive birthday card background art based on this description: ${artPrompt}. 
            Style: Vector art or colorful illustration, happy, bright, celebration. 
            Aspect Ratio: Square (1:1). 
            Important: Do NOT include any text in the image.`
          }
        ]
      },
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image generated.");

  } catch (error) {
    console.error("Error generating art:", error);
    throw new Error("Failed to generate the card art. Please try again.");
  }
};