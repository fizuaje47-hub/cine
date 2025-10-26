
export type AppState = 'idle' | 'processing' | 'success' | 'error';

export interface MovieMatch {
  title: string;
  year: number;
  synopsis: string;
  confidence: number;
}
