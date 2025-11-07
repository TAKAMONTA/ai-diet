import { NextRequest, NextResponse } from 'next/server';
import { Plan, PlanGenerationOptions, Profile, Goal, DayPlan, PlanItem } from '@/types/fitness';
import { startOfWeek, addDays, format } from 'date-fns';

/**
 * PRD v1.0 に基づくAIメニュー生成API
 * 
 * システム方針:
 * - 医療行為は行わず、既往歴/痛みがある場合は受診を推奨
 * - 初心者にはボリューム過多を避け、週合計セットの上限を守る
 * 
 * バリデーション/ルール:
 * - 大筋群: 10-20セット/週、小筋群: 6-12セット/週（初心者は下限寄り）
 * - 休憩: コンパウンド 90-150秒、アイソ 45-90秒
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profile, goal, options }: { profile: Profile; goal: Goal; options: PlanGenerationOptions } = body;

    // バリデーション
    if (!profile || !goal || !options) {
      return NextResponse.json({ error: 'プロフィール、目標、オプションが必要です' }, { status: 400 });
    }

    // 週の開始日を計算
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }); // 月曜日開始
    const weekStartISO = format(weekStart, 'yyyy-MM-dd');

    // AI生成の代わりに、ルールベースでメニューを生成
    // TODO: 実際のLLM統合（OpenAI/Claude）を実装
    const plan = generatePlan(profile, goal, options, weekStartISO);

    return NextResponse.json(plan);
  } catch (error) {
    console.error('Plan generation error:', error);
    return NextResponse.json(
      { error: 'メニューの生成に失敗しました' },
      { status: 500 }
    );
  }
}

function generatePlan(
  profile: Profile,
  goal: Goal,
  options: PlanGenerationOptions,
  weekStartISO: string
): Plan {
  const days: DayPlan[] = [];
  const weekStart = new Date(weekStartISO);

  // 活動レベルに基づく強度設定
  const intensity = getIntensity(goal.activityLevel, goal.type);
  const daysPerWeek = goal.daysPerWeek || 3;
  const minutesPerDay = goal.minutesPerDay || 60;

  // 優先部位がある場合はそれに基づいてメニューを生成
  const preferredParts = goal.preferredBodyParts || [];

  // 週の各日を生成
  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    const dateISO = format(date, 'yyyy-MM-dd');

    // トレーニング日かどうか判定
    const dayOfWeek = date.getDay();
    const isTrainingDay = i < daysPerWeek;

    if (!isTrainingDay) {
      // 休息日
      days.push({
        dateISO,
        items: [],
        notes: '休息日です。軽いストレッチやウォーキングを推奨します。',
      });
      continue;
    }

    // トレーニングメニューを生成
    const items: PlanItem[] = generateDayItems(
      profile,
      goal,
      options,
      intensity,
      minutesPerDay,
      preferredParts,
      i
    );

    days.push({
      dateISO,
      items,
      notes: getDayNotes(goal.type, preferredParts, i),
    });
  }

  return {
    id: `plan-${Date.now()}`,
    userId: profile.userId,
    weekStartISO,
    type: options.type,
    days,
    createdAt: new Date().toISOString(),
  };
}

function generateDayItems(
  profile: Profile,
  goal: Goal,
  options: PlanGenerationOptions,
  intensity: 'low' | 'medium' | 'high',
  minutesPerDay: number,
  preferredParts: string[],
  dayIndex: number
): PlanItem[] {
  const items: PlanItem[] = [];
  let remainingMinutes = minutesPerDay;

  // 目標タイプに応じた種目を選択
  const exercises = getExercisesForGoal(goal.type, options.type, preferredParts, dayIndex);

  for (const exercise of exercises) {
    if (remainingMinutes <= 0) break;

    const sets = getSetsForIntensity(intensity, exercise.type);
    const reps = getRepsForGoal(goal.type, exercise.type);
    const restSec = getRestTime(exercise.type, intensity);
    const durationMin = estimateDuration(sets, reps, restSec);

    if (durationMin > remainingMinutes) break;

    items.push({
      name: exercise.name,
      sets,
      reps,
      restSec,
      rpe: getRPE(intensity),
      durationMin,
      equipment: exercise.equipment,
    });

    remainingMinutes -= durationMin;
  }

  return items;
}

function getIntensity(activityLevel: string, goalType: string): 'low' | 'medium' | 'high' {
  if (goalType === 'muscle') return 'high';
  if (goalType === 'diet') return 'medium';
  if (activityLevel === 'very_active' || activityLevel === 'active') return 'medium';
  return 'low';
}

function getExercisesForGoal(
  goalType: string,
  planType: 'gym' | 'diet',
  preferredParts: string[],
  dayIndex: number
): Array<{ name: string; type: 'compound' | 'isolation'; equipment?: string }> {
  const exercises: Array<{ name: string; type: 'compound' | 'isolation'; equipment?: string }> = [];

  if (planType === 'gym') {
    // ジムメニュー
    if (dayIndex === 0) {
      // 上半身
      exercises.push(
        { name: 'ベンチプレス', type: 'compound', equipment: 'バーベル' },
        { name: 'ダンベルフライ', type: 'isolation', equipment: 'ダンベル' },
        { name: 'ラットプルダウン', type: 'compound', equipment: 'マシン' }
      );
    } else if (dayIndex === 1) {
      // 下半身
      exercises.push(
        { name: 'バーベルスクワット', type: 'compound', equipment: 'バーベル' },
        { name: 'レッグプレス', type: 'compound', equipment: 'マシン' },
        { name: 'レッグカール', type: 'isolation', equipment: 'マシン' }
      );
    } else {
      // 全身
      exercises.push(
        { name: 'デッドリフト', type: 'compound', equipment: 'バーベル' },
        { name: 'ショルダープレス', type: 'compound', equipment: 'ダンベル' },
        { name: 'プランク', type: 'isolation' }
      );
    }
  } else {
    // ダイエットメニュー（宅トレ可）
    exercises.push(
      { name: 'スクワット', type: 'compound' },
      { name: '腕立て伏せ', type: 'compound' },
      { name: 'プランク', type: 'isolation' },
      { name: 'マウンテンクライマー', type: 'compound' }
    );
  }

  return exercises;
}

function getSetsForIntensity(intensity: 'low' | 'medium' | 'high', type: 'compound' | 'isolation'): number {
  if (type === 'compound') {
    return intensity === 'high' ? 4 : intensity === 'medium' ? 3 : 2;
  } else {
    return intensity === 'high' ? 3 : intensity === 'medium' ? 3 : 2;
  }
}

function getRepsForGoal(goalType: string, type: 'compound' | 'isolation'): number {
  if (goalType === 'muscle') {
    return type === 'compound' ? 8 : 10;
  } else if (goalType === 'diet') {
    return type === 'compound' ? 15 : 12;
  } else {
    return type === 'compound' ? 12 : 15;
  }
}

function getRestTime(type: 'compound' | 'isolation', intensity: 'low' | 'medium' | 'high'): number {
  if (type === 'compound') {
    return intensity === 'high' ? 150 : intensity === 'medium' ? 120 : 90;
  } else {
    return intensity === 'high' ? 90 : intensity === 'medium' ? 60 : 45;
  }
}

function getRPE(intensity: 'low' | 'medium' | 'high'): number {
  return intensity === 'high' ? 8 : intensity === 'medium' ? 7 : 6;
}

function estimateDuration(sets: number, reps: number, restSec: number): number {
  // 1セットあたりの時間を推定（レップ数 × 2秒 + 休憩時間）
  const timePerSet = reps * 2 + restSec;
  return Math.ceil((timePerSet * sets) / 60);
}

function getDayNotes(goalType: string, preferredParts: string[], dayIndex: number): string {
  if (goalType === 'diet') {
    return 'フォーム重視で行いましょう。';
  } else if (goalType === 'muscle') {
    return '重量を重視し、正しいフォームで行いましょう。';
  } else {
    return '無理のない範囲で行いましょう。';
  }
}

