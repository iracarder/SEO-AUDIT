export interface AuditSection {
  title: string;
  content: string; // Markdown content
  score?: number; // Optional granular score if we can parse it
  icon?: string;
}

export interface AuditResult {
  overallScore: number;
  summary: string;
  sections: AuditSection[];
  groundingUrls: Array<{ title: string; uri: string }>;
}

export enum LoadingState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATING_REPORT = 'GENERATING_REPORT',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface ImagePreview {
  file: File;
  url: string;
  base64: string;
}