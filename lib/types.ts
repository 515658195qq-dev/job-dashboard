export type PipelineStatus =
  | 'interested'
  | 'applied'
  | 'screen'
  | 'hiring_manager'
  | 'panel'
  | 'final'
  | 'offer'
  | 'rejected';

export type Priority = 'apply_today' | 'apply_week' | 'optional' | 'avoid';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  url: string;
  description: string;
  source: 'jsearch' | 'manual';
  raw_data: string | null;
  created_at: string;
}

export interface PortfolioRec {
  project: string;
  talking_points: string[];
  portfolio_weaknesses: string[];
}

export interface Score {
  job_id: string;
  opportunity_score: number;
  fit_score: number;
  interview_probability: number;
  ats_current: number;
  ats_potential: number;
  ats_gain: number;
  sponsorship_score: number;
  roi_score: number;
  priority: Priority;
  strengths: string[];
  risks: string[];
  ats_keywords: string[];
  portfolio_rec: PortfolioRec;
  reasoning: string;
  scored_at: string;
}

export interface PipelineEntry {
  id: string;
  job_id: string;
  status: PipelineStatus;
  notes: string | null;
  updated_at: string;
}

export interface JobWithScore extends Job {
  score: Score | null;
  pipeline: PipelineEntry | null;
}
