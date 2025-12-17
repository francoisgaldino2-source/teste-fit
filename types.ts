export enum Gender {
  MALE = 'Masculino',
  FEMALE = 'Feminino',
  OTHER = 'Outro'
}

export enum ActivityLevel {
  SEDENTARY = 'Sedentário',
  LIGHT = 'Levemente Ativo',
  MODERATE = 'Moderadamente Ativo',
  VERY = 'Muito Ativo',
  EXTRA = 'Extremamente Ativo'
}

export enum Goal {
  LOSE = 'Perder Peso',
  MAINTAIN = 'Manter Peso',
  GAIN = 'Ganhar Massa'
}

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface UserProfile {
  name: string;
  age: number;
  height: number; // cm
  weight: number; // current kg
  startWeight: number; // starting kg
  targetWeight: number; // kg
  weightHistory: WeightEntry[];
  gender: Gender;
  activityLevel: ActivityLevel;
  goal: Goal;
  dietaryRestrictions: string;
  tdee: number; // Total Daily Energy Expenditure
  targetCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface MacroData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MealLog {
  id: string;
  timestamp: number;
  name: string;
  description?: string;
  imageUrl?: string;
  macros: MacroData;
  feedback: string;
  suggestions: string[];
  isHealthy: boolean;
}

export interface Exercise {
  id: string; // Added ID for tracking
  name: string;
  duration: string; // e.g., "30s" or "10 reps"
  type: string;
  instructions: string;
  isCompleted?: boolean; // New field
}

export interface WorkoutPlan {
  id: string;
  date: string; // ISO Date string
  intensity: 'Leve' | 'Moderado' | 'Intenso';
  duration: 'Curto' | 'Médio' | 'Longo';
  exercises: Exercise[];
  rationale: string; // Why AI chose this
  isCompleted?: boolean; // New field
}

export type Screen = 'onboarding' | 'dashboard' | 'meal-log' | 'workout-tab' | 'profile' | 'progress';