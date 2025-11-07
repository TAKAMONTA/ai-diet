'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plan, DayPlan, PlanItem } from '@/types/fitness';
import { format, parseISO, startOfWeek, addDays } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Calendar as CalendarIcon, Edit2, RefreshCw, Clock, Repeat, Activity, Dumbbell } from 'lucide-react';
import { toast } from 'sonner';

interface WeeklyCalendarProps {
  plan: Plan;
  onPlanUpdate?: (updatedPlan: Plan) => void;
  onRegenerate?: () => void;
}

export default function WeeklyCalendar({ plan, onPlanUpdate, onRegenerate }: WeeklyCalendarProps) {
  const [editingDay, setEditingDay] = useState<DayPlan | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const weekStart = parseISO(plan.weekStartISO);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const handleDayClick = (dayPlan: DayPlan) => {
    setEditingDay(dayPlan);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingDay) return;

    const updatedPlan: Plan = {
      ...plan,
      days: plan.days.map((d) => (d.dateISO === editingDay.dateISO ? editingDay : d)),
    };

    onPlanUpdate?.(updatedPlan);
    setIsEditDialogOpen(false);
    setEditingDay(null);
    toast.success('メニューを更新しました');
  };

  const handleItemEdit = (itemIndex: number, field: keyof PlanItem, value: string | number) => {
    if (!editingDay) return;

    const updatedItems = editingDay.items.map((item, idx) =>
      idx === itemIndex ? { ...item, [field]: value } : item
    );

    setEditingDay({ ...editingDay, items: updatedItems });
  };

  const handleItemRemove = (itemIndex: number) => {
    if (!editingDay) return;

    const updatedItems = editingDay.items.filter((_, idx) => idx !== itemIndex);
    setEditingDay({ ...editingDay, items: updatedItems });
  };

  const formatRestTime = (seconds: number): string => {
    if (seconds < 60) return `${seconds}秒`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 ? `${minutes}分${remainingSeconds}秒` : `${minutes}分`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">週間トレーニングカレンダー</CardTitle>
              <CardDescription>
                {format(weekStart, 'yyyy年MM月dd日', { locale: ja })} 〜{' '}
                {format(addDays(weekStart, 6), 'yyyy年MM月dd日', { locale: ja })}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {onRegenerate && (
                <Button variant="outline" onClick={onRegenerate}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  再生成
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4">
        {weekDays.map((day, index) => {
          const dayPlan = plan.days.find((d) => {
            const dayDate = parseISO(d.dateISO);
            return format(dayDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
          });

          if (!dayPlan) {
            return (
              <Card key={index} className="opacity-50">
                <CardHeader>
                  <CardTitle>{format(day, 'EEEE', { locale: ja })}</CardTitle>
                  <CardDescription>メニューなし</CardDescription>
                </CardHeader>
              </Card>
            );
          }

          const totalDuration = dayPlan.items.reduce(
            (sum, item) => sum + (item.durationMin || 0),
            0
          );

          return (
            <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader className="bg-muted/50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">
                      {format(parseISO(dayPlan.dateISO), 'EEEE', { locale: ja })}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {format(parseISO(dayPlan.dateISO), 'yyyy年MM月dd日', { locale: ja })}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDayClick(dayPlan)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {dayPlan.items.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">メニューがありません</p>
                ) : (
                  <div className="space-y-4">
                    {dayPlan.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="border-l-4 border-primary pl-4 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-bold text-lg mb-2">{item.name}</h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                              <div className="flex items-center gap-1">
                                <Repeat className="h-4 w-4 text-muted-foreground" />
                                <span className="font-semibold">{item.sets}</span>
                                <span className="text-muted-foreground">セット</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Activity className="h-4 w-4 text-muted-foreground" />
                                <span className="font-semibold">{item.reps}</span>
                                <span className="text-muted-foreground">レップ</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span className="font-semibold">{formatRestTime(item.restSec)}</span>
                                <span className="text-muted-foreground">休憩</span>
                              </div>
                              {item.rpe && (
                                <div className="flex items-center gap-1">
                                  <span className="font-semibold">RPE {item.rpe}</span>
                                </div>
                              )}
                            </div>
                            {item.durationMin && (
                              <div className="mt-2 text-sm text-muted-foreground">
                                所要時間: {item.durationMin}分
                              </div>
                            )}
                            {item.equipment && (
                              <Badge variant="outline" className="mt-2">
                                <Dumbbell className="h-3 w-3 mr-1" />
                                {item.equipment}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {totalDuration > 0 && (
                      <div className="pt-2 border-t text-sm text-muted-foreground">
                        合計所要時間: 約{totalDuration}分
                      </div>
                    )}
                    {dayPlan.notes && (
                      <div className="pt-2 border-t">
                        <p className="text-sm text-muted-foreground italic">{dayPlan.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>メニューを編集</DialogTitle>
            <DialogDescription>
              {editingDay && format(parseISO(editingDay.dateISO), 'yyyy年MM月dd日 (EEEE)', { locale: ja })}
            </DialogDescription>
          </DialogHeader>

          {editingDay && (
            <div className="space-y-4">
              {editingDay.items.map((item, itemIndex) => (
                <Card key={itemIndex}>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>種目名</Label>
                          <Input
                            value={item.name}
                            onChange={(e) => handleItemEdit(itemIndex, 'name', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>セット数</Label>
                          <Input
                            type="number"
                            value={item.sets}
                            onChange={(e) => handleItemEdit(itemIndex, 'sets', parseInt(e.target.value) || 0)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>レップ数</Label>
                          <Input
                            type="number"
                            value={item.reps}
                            onChange={(e) => handleItemEdit(itemIndex, 'reps', parseInt(e.target.value) || 0)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>休憩時間（秒）</Label>
                          <Input
                            type="number"
                            value={item.restSec}
                            onChange={(e) => handleItemEdit(itemIndex, 'restSec', parseInt(e.target.value) || 0)}
                          />
                        </div>
                        {item.rpe !== undefined && (
                          <div className="space-y-2">
                            <Label>RPE</Label>
                            <Input
                              type="number"
                              min="1"
                              max="10"
                              value={item.rpe}
                              onChange={(e) => handleItemEdit(itemIndex, 'rpe', parseInt(e.target.value) || 0)}
                            />
                          </div>
                        )}
                        {item.durationMin !== undefined && (
                          <div className="space-y-2">
                            <Label>所要時間（分）</Label>
                            <Input
                              type="number"
                              value={item.durationMin}
                              onChange={(e) => handleItemEdit(itemIndex, 'durationMin', parseInt(e.target.value) || 0)}
                            />
                          </div>
                        )}
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleItemRemove(itemIndex)}
                      >
                        この種目を削除
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <div className="flex gap-2">
                <Button onClick={handleSaveEdit}>保存</Button>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  キャンセル
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

