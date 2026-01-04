export enum WritingStage {
  Innovation = 'Innovation',
  MethodExploratory = 'Method (Exploratory)',
  ExperimentDesign = 'Experiment (Design)',
  RelatedWorkBroad = 'Related Work (Broad)',
  Introduction = 'Introduction (Narrative)',
  Refinement = 'Alignment & Polish',
}

export interface PaperSection {
  id: string;
  title: string;
  content: string;
  placeholder?: string;
}

export interface AgentResponse {
  stage: WritingStage;
  content: string;
  timestamp: number;
}
