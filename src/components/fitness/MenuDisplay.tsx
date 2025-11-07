
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plan } from '@/types/fitness';
import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import WeeklyCalendar from './WeeklyCalendar';

interface MenuDisplayProps {
  menu: Plan | any; // 後方互換性のためanyも許可
}

export default function MenuDisplay({ menu }: MenuDisplayProps) {
  // 後方互換性: 古い形式のメニューを新しい形式に変換
  const plan: Plan = convertLegacyMenu(menu);

  return <WeeklyCalendar plan={plan} />;
}

function convertLegacyMenu(menu: any): Plan {
  // 新しい形式（Plan型）の場合はそのまま返す
  if (menu.id && menu.weekStartISO && menu.days) {
    return menu as Plan;
  }

  // 古い形式の場合は変換
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1); // 月曜日開始
  const weekStartISO = format(weekStart, 'yyyy-MM-dd');

  const days = (menu.weeklyPlan || []).map((day: any, index: number) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    const dateISO = format(date, 'yyyy-MM-dd');

    return {
      dateISO,
      items: (day.exercises || []).map((ex: any) => ({
        name: ex.name,
        sets: typeof ex.sets === 'number' ? ex.sets : parseInt(ex.sets) || 3,
        reps: typeof ex.reps === 'number' ? ex.reps : parseInt(ex.reps.replace(/[^0-9]/g, '')) || 10,
        restSec: ex.rest === '-' ? 0 : parseRestTime(ex.rest || '60秒'),
        equipment: ex.equipment,
      })),
      notes: day.focus ? `${day.focus}の日` : undefined,
    };
  });

  return {
    id: menu.id || `plan-${Date.now()}`,
    userId: menu.userId || 'current-user',
    weekStartISO,
    type: menu.type || (menu.goal === 'diet' ? 'diet' : 'gym'),
    days,
    createdAt: menu.createdAt || new Date().toISOString(),
  };
}

function parseRestTime(rest: string): number {
  // "90秒" -> 90, "1分30秒" -> 90, "2分" -> 120
  const minutesMatch = rest.match(/(\d+)分/);
  const secondsMatch = rest.match(/(\d+)秒/);
  const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;
  const seconds = secondsMatch ? parseInt(secondsMatch[1]) : 0;
  return minutes * 60 + seconds;
}
