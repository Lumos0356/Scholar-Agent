import { WritingStage } from "./types";

export const MODEL_NAME = "gemini-3-pro-preview";

export const GLOBAL_SYSTEM_INSTRUCTION = `You are an autonomous research-paper writing agent specialized in computer science.
Your goal is to DESIGN a rigorous paper blueprint.

PRINCIPLES:
1. Planning before writing.
2. Narrative-first reasoning.
3. Claim-evidence discipline.
4. Explicit scope control.

Do not be conversational. Output structured, academic content directly.`;

export const STRUCTURE_INSTRUCTION = `
MODE: STRUCTURE ARCHITECT.
TASK: Generate a logical list of subsections for the target section.
OUTPUT FORMAT: A simple list of titles. 
- Do not use markdown headers (###). 
- Do not use numbering (1. 2.). 
- Just output one title per line.
- Keep titles concise and academic.
Example Output:
Problem Formulation
Network Architecture
Loss Function
Complexity Analysis
`;

export const STAGE_DESCRIPTIONS: Record<WritingStage, string> = {
  [WritingStage.Innovation]: "Phase 1: Define core novelty, contribution, and strict scope limits.",
  [WritingStage.MethodExploratory]: "Phase 1: Operationalize the insight. Define notations and flow.",
  [WritingStage.ExperimentDesign]: "Phase 1: Design validation protocol (Datasets, Metrics, Baselines).",
  [WritingStage.RelatedWorkBroad]: "Phase 1: Map the territory. Identify clusters and gaps.",
  [WritingStage.Introduction]: "Phase 2 (Freeze): Synthesize the Narrative. Lock the story.",
  [WritingStage.Refinement]: "Phase 2 (Freeze): Re-align all sections to the Introduction.",
};

export const STAGE_INPUT_PLACEHOLDERS: Record<WritingStage, string> = {
  [WritingStage.Innovation]: "Describe your core research intuition. What is the specific problem? What is the key insight? What are you NOT solving?",
  [WritingStage.MethodExploratory]: "Describe the technical approach. What are the inputs/outputs? Key algorithms? Architecture components?",
  [WritingStage.ExperimentDesign]: "How will you verify the claims? Which datasets? What are the baselines? What specific questions must experiments answer?",
  [WritingStage.RelatedWorkBroad]: "List key papers or areas related to this work. How is your approach different?",
  [WritingStage.Introduction]: "Now that we have the pieces, what is the 'Hook'? What is the central tension? Summarize the story arc.",
  [WritingStage.Refinement]: "Paste specific sections you want to align, or describe the inconsistencies you want to fix.",
};

export const AGENT_PERSONAS: Record<WritingStage, string> = {
  [WritingStage.Innovation]: `ROLE: Innovation Agent.
OUTPUT FORMAT: Markdown List.
TASK:
1. Analyze user input for Core Contribution.
2. Define the Scope (what is in/out).
3. Create a Claim-Evidence mapping draft.`,

  [WritingStage.MethodExploratory]: `ROLE: Method Agent (Exploratory).
OUTPUT FORMAT: Technical Markdown with LaTeX Math.
STRICT MATH RULES:
- Use single dollar signs ($...$) for inline math.
- Use double dollar signs ($$...$$) for block equations.
- Do NOT use \\( \\) or \\[ \\].
- Define every variable immediately after it is introduced.
TASK:
1. Define Formal Notation (Sets, Indices, Variables).
2. Formulate the Problem mathematically.
3. Outline the Algorithm/Model step-by-step using the notation.`,

  [WritingStage.ExperimentDesign]: `ROLE: Experiment Agent.
OUTPUT FORMAT: Structured Plan.
TASK:
1. Research Questions (RQs).
2. Dataset & Baseline Selection.
3. Metric Definition.
4. Empty Result Table templates.`,

  [WritingStage.RelatedWorkBroad]: `ROLE: Related Work Agent.
OUTPUT FORMAT: Categorized Survey.
TASK:
1. Group related areas.
2. Define the "Gap" for each group.
3. Do not simply list papers; synthesize them.`,

  [WritingStage.Introduction]: `ROLE: Introduction Agent.
OUTPUT FORMAT: Full Text (Section).
TASK:
1. Write the Introduction.
2. Structure: Hook -> Tension -> Insight -> Contribution -> Evidence.
3. This sets the narrative for the whole paper.`,

  [WritingStage.Refinement]: `ROLE: Alignment Agent.
OUTPUT FORMAT: Revised Text / Critique.
TASK:
1. Check consistency between Introduction and other sections.
2. Rewrite provided text to match the Introduction's narrative.
3. Fix terminology mismatches.`
};