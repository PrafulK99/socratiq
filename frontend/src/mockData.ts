import type { WeakArea, Strength, AccuracyData, UserStats, PricingPlan } from './types';

export const mockWeakAreas: WeakArea[] = [
  {
    id: '1',
    name: 'Trigonometry',
    percentage: 35,
    status: 'critical',
  },
  {
    id: '2',
    name: 'Calculus - Integration',
    percentage: 52,
    status: 'warning',
  },
  {
    id: '3',
    name: 'Complex Numbers',
    percentage: 61,
    status: 'improving',
  },
];

export const mockStrengths: Strength[] = [
  {
    id: '1',
    name: 'Algebra',
    percentage: 92,
    level: 'expert',
  },
  {
    id: '2',
    name: 'Geometry',
    percentage: 85,
    level: 'expert',
  },
  {
    id: '3',
    name: 'Linear Equations',
    percentage: 88,
    level: 'expert',
  },
  {
    id: '4',
    name: 'Probability',
    percentage: 78,
    level: 'intermediate',
  },
];

export const mockAccuracyData: AccuracyData[] = [
  { topic: 'Algebra', accuracy: 92 },
  { topic: 'Geometry', accuracy: 85 },
  { topic: 'Calculus', accuracy: 71 },
  { topic: 'Trigonometry', accuracy: 35 },
  { topic: 'Statistics', accuracy: 81 },
  { topic: 'Probability', accuracy: 78 },
];

export const mockUserStats: UserStats = {
  attempts: 247,
  correctAnswers: 189,
  accuracy: 76.5,
  thinkingScore: 8.2,
  streakDays: 12,
};

export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    description: 'Perfect for getting started',
    features: [
      'Up to 50 practice questions/month',
      'Basic analytics',
      'Weak areas identification',
      'Community support',
      'Standard AI responses',
    ],
    cta: 'Get Started',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    description: 'For serious learners',
    features: [
      'Unlimited practice questions',
      'Advanced analytics with Thinking Score',
      'Personalized learning paths',
      'Real-time performance insights',
      'Priority AI responses',
      'Weekly progress reports',
      'Ad-free experience',
    ],
    cta: 'Start Free Trial',
    highlighted: true,
  },
];
