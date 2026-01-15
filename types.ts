
export enum ViewType {
  HOME = 'HOME',
  HISTORY = 'HISTORY',
  SETTINGS = 'SETTINGS',
  TRAINING = 'TRAINING'
}

export enum TrainingStep {
  TOPIC = 'TOPIC',
  STRATEGY = 'STRATEGY',
  SPEAKING = 'SPEAKING',
  FEEDBACK = 'FEEDBACK'
}

export interface Strategy {
  id: string;
  title: string;
  description: string;
}

export interface TrainingResult {
  scores: {
    logic: number;
    strategy: number;
    fluency: number;
    reaction: number;
    depth: number;
  };
  total_score: number;
  comment: string;
  example: string;
}

export interface HistoryItem {
  id: string;
  date: string;
  topic: string;
  strategy: string;
  result: TrainingResult;
  transcript: string;
}

export interface UserStats {
  rank: string;
  totalPractices: number;
  todayDuration: number; // in minutes
  averageScore: number;
}
