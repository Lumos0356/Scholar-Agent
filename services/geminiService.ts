import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MODEL_NAME, GLOBAL_SYSTEM_INSTRUCTION, AGENT_PERSONAS, STRUCTURE_INSTRUCTION } from "../constants";
import { WritingStage } from "../types";

let client: GoogleGenAI | null = null;

const getClient = (): GoogleGenAI => {
  if (!client) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY environment variable is missing.");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
};

export const generateStageContentStream = async (
  stage: WritingStage,
  mode: 'structure' | 'content',
  userInput: string,
  currentDraft: string,
  onChunk: (text: string) => void
): Promise<string> => {
  const ai = getClient();
  
  // Choose instruction based on mode
  const specificInstruction = mode === 'structure' 
    ? STRUCTURE_INSTRUCTION 
    : AGENT_PERSONAS[stage];
  
  const fullPrompt = `
${GLOBAL_SYSTEM_INSTRUCTION}

${specificInstruction}

=== CURRENT PAPER DRAFT (CONTEXT) ===
${currentDraft || "(No draft content yet)"}
=====================================

=== USER INPUT FOR THIS STAGE ===
${userInput}
=================================

INSTRUCTIONS:
${mode === 'structure' 
  ? "Ignore the draft content details, focus on the logical flow. Generate ONLY the list of subsection titles." 
  : "Refer to the Current Paper Draft to ensure consistency. Output valid Markdown/LaTeX."}
`;

  let fullResponse = "";
  
  try {
    const resultStream = await ai.models.generateContentStream({
      model: MODEL_NAME,
      contents: fullPrompt, 
      config: {
        maxOutputTokens: 8192,
        temperature: mode === 'structure' ? 0.3 : 0.5, // Lower temp for structure
      }
    });
    
    for await (const chunk of resultStream) {
      const text = chunk.text;
      if (text) {
        fullResponse += text;
        onChunk(text);
      }
    }
  } catch (error) {
    console.error("Error generating stage content:", error);
    throw error;
  }

  return fullResponse;
};