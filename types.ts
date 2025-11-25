export enum DocumentType {
  ARRIENDO = 'Contrato de Arriendo',
  PODER_SIMPLE = 'Poder Simple',
  NDA = 'Acuerdo de Confidencialidad (NDA)',
  CONTRATO_TRABAJO = 'Contrato de Trabajo',
  PROMESA_COMPRAVENTA = 'Promesa de Compraventa',
  CARTA_RENUNCIA = 'Carta de Renuncia'
}

export interface GenerationField {
  id: string;
  label: string;
  placeholder: string;
  type: 'text' | 'date' | 'number' | 'textarea';
}

export interface DocumentSchema {
  type: DocumentType;
  description: string;
  fields: GenerationField[];
}

export interface AnalysisResult {
  summary: string;
  risks: string[];
  suggestions: string[];
  score: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
