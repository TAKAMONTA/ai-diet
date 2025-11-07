/**
 * PRD v1.0 に基づく型定義
 */

export type PlanType = "gym" | "diet";

export type GoalType = "diet" | "muscle" | "health" | "tone";

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";

export type BodyPart = "chest" | "back" | "legs" | "shoulders" | "core" | "arms";

export interface PlanItem {
  name: string;
  sets: number;
  reps: number;
  restSec: number;
  rpe?: number;
  durationMin?: number;
  equipment?: string;
}

export interface DayPlan {
  dateISO: string;
  items: PlanItem[];
  notes?: string;
}

export interface Plan {
  id: string;
  userId: string;
  weekStartISO: string;
  type: PlanType;
  days: DayPlan[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RecipeIngredient {
  name: string;
  amount: number;
  unit: string;
}

export interface Nutrition {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface Meal {
  title: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  nutrition: Nutrition;
}

export interface Recipe {
  id: string;
  dateISO: string;
  meals: Meal[];
  createdAt?: string;
}

export interface Profile {
  userId: string;
  heightCm: number;
  weightKg: number;
  age: number;
  sex: "male" | "female" | "other";
  healthNotes?: string;
  imageUrl?: string;
}

export interface Goal {
  userId: string;
  type: GoalType;
  target: string; // 例: "体脂肪-3%/8週間", "ベンチ+10kg/8週間"
  deadline: string; // ISO date string
  kcalTarget?: number;
  macros?: {
    protein: number;
    fat: number;
    carbs: number;
  };
  activityLevel: ActivityLevel;
  preferredBodyParts?: BodyPart[];
  minutesPerDay?: number;
  daysPerWeek?: number;
  availableEquipment?: string[];
}

export interface HistoryItem {
  id: string;
  userId: string;
  planId: string;
  plan?: Plan;
  recipes?: Recipe[];
  createdAt: string;
  favorite: boolean;
  tags?: string[];
}

export interface Subscription {
  userId: string;
  stripeCustomerId?: string;
  stripeSubId?: string;
  plan: "free" | "supporter" | "premium";
  status: "active" | "canceled" | "expired";
  currentPeriodEnd?: string;
}

export interface PlanGenerationOptions {
  type: PlanType;
  preferredBodyParts?: BodyPart[];
  difficulty?: "beginner" | "intermediate" | "advanced";
  availableEquipment?: string[];
  minutesPerDay?: number;
}

export interface RecipeGenerationOptions {
  kcalTarget: number;
  macros?: {
    protein: number;
    fat: number;
    carbs: number;
  };
  dislikes?: string[];
  allergies?: string[];
  cookingTimeMax?: number; // minutes
}

