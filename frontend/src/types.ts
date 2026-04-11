// Learning insights types
export interface WeakArea {
  id: string;
  name: string;
  percentage: number;
  status: 'critical' | 'warning' | 'improving';
}

export interface Strength {
  id: string;
  name: string;
  percentage: number;
  level: 'beginner' | 'intermediate' | 'expert';
}

export interface AccuracyData {
  topic: string;
  accuracy: number;
}

export interface UserStats {
  attempts: number;
  correctAnswers: number;
  accuracy: number;
  thinkingScore?: number; // Pro feature
  streakDays: number;
}

export interface PricingPlan {
  id: string;
  name: 'Free' | 'Pro';
  price: number;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

export type PageType = 'login' | 'dashboard' | 'pricing';
