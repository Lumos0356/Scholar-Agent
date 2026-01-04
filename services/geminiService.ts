import OpenAI from "openai";
import { MODEL_NAME, GLOBAL_SYSTEM_INSTRUCTION, AGENT_PERSONAS, STRUCTURE_INSTRUCTION } from "../constants";
import { WritingStage } from "../types";

let client: OpenAI | null = null;

const getClient = (): OpenAI => {
  if (!client) {
    // Priority: Process env > Hardcoded fallback (as requested by user)
    const apiKey = process.env.API_KEY || "sk-Jj10LfyRU4O67oVuCjbB8OufZmKPn3BRvoldNJLD70iibHfh";
    
    client = new OpenAI({
      apiKey: apiKey,
      baseURL: "https://yinli.one/v1",
      dangerouslyAllowBrowser: true // Required for client-side usage
    });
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
  const openai = getClient();
  
  // Choose instruction based on mode
  const specificInstruction = mode === 'structure' 
    ? STRUCTURE_INSTRUCTION 
    : AGENT_PERSONAS[stage];

  const systemPrompt = `
${GLOBAL_SYSTEM_INSTRUCTION}

${specificInstruction}

INSTRUCTIONS:
${mode === 'structure' 
  ? "Ignore the draft content details, focus on the logical flow. Generate ONLY the list of subsection titles." 
  : "Refer to the Current Paper Draft to ensure consistency. Output valid Markdown/LaTeX."}
`;

  const userPrompt = `
=== CURRENT PAPER DRAFT (CONTEXT) ===
${currentDraft || "(No draft content yet)"}
=====================================

=== USER INPUT FOR THIS STAGE ===
${userInput}
=================================
`;
  
  let fullResponse = "";
  
  try {
    const stream = await openai.chat.completions.create({
      model: MODEL_NAME,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      stream: true,
      temperature: mode === 'structure' ? 0.3 : 0.5,
      max_tokens: 8192,
    });
    
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || "";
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