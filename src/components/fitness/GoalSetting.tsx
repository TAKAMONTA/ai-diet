'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Goal, ActivityLevel, BodyPart } from '@/types/fitness';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GoalSettingProps {
  initialGoal?: Partial<Goal>;
  onSubmit: (goal: Goal) => void;
}

const ACTIVITY_LEVELS: { value: ActivityLevel; label: string; description: string }[] = [
  { value: 'sedentary', label: 'ほとんど運動しない', description: 'デスクワーク中心' },
  { value: 'light', label: '軽い運動', description: '週1-3回の軽い運動' },
  { value: 'moderate', label: '中程度の運動', description: '週3-5回の中程度の運動' },
  { value: 'active', label: '活発な運動', description: '週6-7回の活発な運動' },
  { value: 'very_active', label: '非常に活発', description: '毎日激しい運動' },
];

const BODY_PARTS: { value: BodyPart; label: string }[] = [
  { value: 'chest', label: '胸' },
  { value: 'back', label: '背中' },
  { value: 'legs', label: '脚' },
  { value: 'shoulders', label: '肩' },
  { value: 'core', label: '体幹' },
  { value: 'arms', label: '腕' },
];

export default function GoalSetting({ initialGoal, onSubmit }: GoalSettingProps) {
  const [goalType, setGoalType] = useState<Goal['type']>(initialGoal?.type || 'diet');
  const [target, setTarget] = useState(initialGoal?.target || '');
  const [deadline, setDeadline] = useState<Date | undefined>(
    initialGoal?.deadline ? new Date(initialGoal.deadline) : undefined
  );
  const [kcalTarget, setKcalTarget] = useState(initialGoal?.kcalTarget?.toString() || '');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    initialGoal?.activityLevel || 'moderate'
  );
  const [preferredBodyParts, setPreferredBodyParts] = useState<BodyPart[]>(
    initialGoal?.preferredBodyParts || []
  );
  const [minutesPerDay, setMinutesPerDay] = useState(initialGoal?.minutesPerDay?.toString() || '60');
  const [daysPerWeek, setDaysPerWeek] = useState(initialGoal?.daysPerWeek?.toString() || '3');
  const [availableEquipment, setAvailableEquipment] = useState(
    initialGoal?.availableEquipment?.join(', ') || ''
  );

  const handleBodyPartToggle = (part: BodyPart) => {
    setPreferredBodyParts((prev) =>
      prev.includes(part) ? prev.filter((p) => p !== part) : [...prev, part]
    );
  };

  const handleSubmit = () => {
    if (!deadline) {
      alert('期限を選択してください');
      return;
    }

    const goal: Goal = {
      userId: 'current-user', // TODO: 実際のユーザーIDを取得
      type: goalType,
      target: target || getDefaultTarget(goalType),
      deadline: deadline.toISOString(),
      kcalTarget: kcalTarget ? parseInt(kcalTarget) : undefined,
      activityLevel,
      preferredBodyParts: preferredBodyParts.length > 0 ? preferredBodyParts : undefined,
      minutesPerDay: minutesPerDay ? parseInt(minutesPerDay) : undefined,
      daysPerWeek: daysPerWeek ? parseInt(daysPerWeek) : undefined,
      availableEquipment:
        availableEquipment.trim() !== '' ? availableEquipment.split(',').map((e) => e.trim()) : undefined,
    };

    onSubmit(goal);
  };

  const getDefaultTarget = (type: Goal['type']): string => {
    const defaults: Record<Goal['type'], string> = {
      diet: '体脂肪-3%/8週間',
      muscle: 'ベンチ+10kg/8週間',
      health: '体力向上/12週間',
      tone: '引き締め/8週間',
    };
    return defaults[type];
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>目標タイプ</CardTitle>
          <CardDescription>達成したい目標を選択してください</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={goalType} onValueChange={(value) => setGoalType(value as Goal['type'])}>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="diet" id="diet" />
                <Label htmlFor="diet" className="cursor-pointer">
                  ダイエット（体重減少・体脂肪減少）
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="muscle" id="muscle" />
                <Label htmlFor="muscle" className="cursor-pointer">
                  筋力アップ（筋肉増強・挙上重量向上）
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="health" id="health" />
                <Label htmlFor="health" className="cursor-pointer">
                  健康維持（体力向上・健康増進）
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="tone" id="tone" />
                <Label htmlFor="tone" className="cursor-pointer">
                  ボディメイク（引き締め・体型改善）
                </Label>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>目標設定</CardTitle>
          <CardDescription>具体的な目標と期限を設定してください</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="target">目標（例: 体脂肪-3%/8週間、ベンチ+10kg/8週間）</Label>
            <Input
              id="target"
              placeholder={getDefaultTarget(goalType)}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>期限</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !deadline && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {deadline ? format(deadline, 'yyyy年MM月dd日') : '期限を選択'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={deadline}
                  onSelect={setDeadline}
                  initialFocus
                  disabled={(date) => date < new Date()}
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>栄養目標（任意）</CardTitle>
          <CardDescription>カロリー目標を設定できます</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="kcalTarget">1日のカロリー目標 (kcal)</Label>
            <Input
              id="kcalTarget"
              type="number"
              placeholder="2000"
              value={kcalTarget}
              onChange={(e) => setKcalTarget(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>活動レベル</CardTitle>
          <CardDescription>現在の活動レベルを選択してください</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={activityLevel} onValueChange={(value) => setActivityLevel(value as ActivityLevel)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACTIVITY_LEVELS.map((level) => (
                <SelectItem key={level.value} value={level.value}>
                  <div>
                    <div className="font-medium">{level.label}</div>
                    <div className="text-xs text-muted-foreground">{level.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>トレーニング設定</CardTitle>
          <CardDescription>トレーニングの頻度と時間を設定してください</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="daysPerWeek">週の回数</Label>
              <Input
                id="daysPerWeek"
                type="number"
                min="1"
                max="7"
                value={daysPerWeek}
                onChange={(e) => setDaysPerWeek(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minutesPerDay">1回あたりの時間（分）</Label>
              <Input
                id="minutesPerDay"
                type="number"
                min="15"
                max="180"
                value={minutesPerDay}
                onChange={(e) => setMinutesPerDay(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>優先したい部位（複数選択可）</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {BODY_PARTS.map((part) => (
                <div key={part.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={part.value}
                    checked={preferredBodyParts.includes(part.value)}
                    onCheckedChange={() => handleBodyPartToggle(part.value)}
                  />
                  <Label htmlFor={part.value} className="cursor-pointer text-sm">
                    {part.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="equipment">利用可能な器具（カンマ区切り）</Label>
            <Input
              id="equipment"
              placeholder="例: バーベル, ダンベル, マシン"
              value={availableEquipment}
              onChange={(e) => setAvailableEquipment(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSubmit} size="lg" className="w-full">
        目標を設定
      </Button>
    </div>
  );
}

