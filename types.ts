
export enum HealthRating {
  BALANCED = 'BALANCED',
  MINIMALLY_PROCESSED = 'MINIMALLY_PROCESSED',
  MODERATELY_PROCESSED = 'MODERATELY_PROCESSED',
  HIGHLY_PROCESSED = 'HIGHLY_PROCESSED'
}

export interface WhatMattersPoint {
  point: string;
  explanation: string;
}

export interface ProductVerdict {
  bottomLine: string;
  overallRating: HealthRating;
  whatMatters: WhatMattersPoint[];
  uncertainties: string;
  contextualAdvice: string;
}

export interface AppState {
  view: 'HOME' | 'SCANNING' | 'RESULTS';
  imageData: string | null;
  analysis: ProductVerdict | null;
  loading: boolean;
  error: string | null;
}
