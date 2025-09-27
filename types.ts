export type ConfidenceLevel = 'Alta' | 'Moderada' | 'Baja' | 'No Concluyente';

export interface AuthorComparison {
  authorName: string;
  justification: string;
  similarityScore: number; // A score from 0 to 1
}

export interface AttributionReport {
  executiveSummary: string;
  methodology: {
    description: string;
    techniques: string[];
  };
  mostLikelyAuthor: string;
  confidenceLevel: ConfidenceLevel;
  comparativeAnalysis: AuthorComparison[];
}
