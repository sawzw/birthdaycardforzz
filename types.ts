export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATING_ART = 'GENERATING_ART',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface CardData {
  originalImages: string[];
  personName: string;
  generatedMessage: string;
  generatedArt: string;
  theme: string;
}

export interface AnalysisResult {
  message: string;
  artPrompt: string;
  themeColor: string;
}