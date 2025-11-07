'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, startOfWeek, addDays, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { CalendarIcon, Upload, Image as ImageIcon, X, Camera, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';
import { upload } from '@zoerai/integration';
import { SubscriptionManager } from '@/lib/subscription-manager';
import { cn } from '@/lib/utils';
import WeightChart from './WeightChart';

interface ProgressRecord {
  id: string;
  dateISO: string;
  imageUrl?: string;
  weight?: number;
  bmi?: number;
  notes?: string;
}

export default function ProgressCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentRecord, setCurrentRecord] = useState<Partial<ProgressRecord>>({});
  const [viewMode, setViewMode] = useState<'calendar' | 'chart'>('calendar');

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = () => {
    const stored = localStorage.getItem('progressCalendar');
    if (stored) {
      try {
        setRecords(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load progress records:', e);
      }
    }
  };

  const saveRecords = (newRecords: ProgressRecord[]) => {
    setRecords(newRecords);
    localStorage.setItem('progressCalendar', JSON.stringify(newRecords));
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    setSelectedDate(date);
    const dateISO = format(date, 'yyyy-MM-dd');
    const existingRecord = records.find((r) => r.dateISO === dateISO);
    
    if (existingRecord) {
      setCurrentRecord(existingRecord);
    } else {
      setCurrentRecord({ dateISO });
    }
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!SubscriptionManager.canUseFeature('imageUploads')) {
      toast.error('画像アップロードの上限に達しました', {
        description: 'プレミアムプランにアップグレードして無制限にご利用ください',
      });
      return;
    }

    try {
      setUploadingImage(true);
      setUploadProgress(0);
      
      const result = await upload.uploadWithPresignedUrl(file, {
        maxSize: 5 * 1024 * 1024,
        allowedExtensions: ['.jpg', '.jpeg', '.png'],
        onProgress: (progress) => setUploadProgress(progress),
      });

      if (result.success && result.url) {
        setCurrentRecord({ ...currentRecord, imageUrl: result.url });
        SubscriptionManager.incrementUsage('imageUploads');
        toast.success('画像をアップロードしました');
      } else {
        toast.error(result.error || '画像のアップロードに失敗しました');
      }
    } catch (error) {
      toast.error('画像のアップロードに失敗しました');
    } finally {
      setUploadingImage(false);
      setUploadProgress(0);
    }
  };

  const handleSave = () => {
    if (!currentRecord.dateISO) return;

    const existingIndex = records.findIndex((r) => r.dateISO === currentRecord.dateISO);
    const newRecord: ProgressRecord = {
      id: currentRecord.id || Date.now().toString(),
      dateISO: currentRecord.dateISO,
      imageUrl: currentRecord.imageUrl,
      weight: currentRecord.weight ? parseFloat(currentRecord.weight.toString()) : undefined,
      bmi: currentRecord.bmi ? parseFloat(currentRecord.bmi.toString()) : undefined,
      notes: currentRecord.notes,
    };

    let updatedRecords: ProgressRecord[];
    if (existingIndex >= 0) {
      updatedRecords = [...records];
      updatedRecords[existingIndex] = newRecord;
    } else {
      updatedRecords = [...records, newRecord].sort((a, b) => 
        a.dateISO.localeCompare(b.dateISO)
      );
    }

    saveRecords(updatedRecords);
    
    // bodyImageHistoryにも保存（既存の進捗機能との互換性）
    if (newRecord.imageUrl && newRecord.weight) {
      const imageHistory = JSON.parse(localStorage.getItem('bodyImageHistory') || '[]');
      const existingImageIndex = imageHistory.findIndex((img: any) => img.date === newRecord.dateISO);
      const imageRecord = {
        id: newRecord.id,
        date: newRecord.dateISO,
        imageUrl: newRecord.imageUrl,
        weight: newRecord.weight,
        bmi: newRecord.bmi || (newRecord.weight ? calculateBMI(newRecord.weight) : undefined),
        goal: 'progress',
      };

      if (existingImageIndex >= 0) {
        imageHistory[existingImageIndex] = imageRecord;
      } else {
        imageHistory.unshift(imageRecord);
        imageHistory.sort((a: any, b: any) => b.date.localeCompare(a.date));
      }
      if (imageHistory.length > 50) imageHistory.pop();
      localStorage.setItem('bodyImageHistory', JSON.stringify(imageHistory));
    }

    setIsDialogOpen(false);
    setCurrentRecord({});
    toast.success('記録を保存しました');
  };

  const handleDelete = () => {
    if (!currentRecord.dateISO) return;

    const updatedRecords = records.filter((r) => r.dateISO !== currentRecord.dateISO);
    saveRecords(updatedRecords);
    
    // bodyImageHistoryからも削除
    const imageHistory = JSON.parse(localStorage.getItem('bodyImageHistory') || '[]');
    const filteredImages = imageHistory.filter((img: any) => img.date !== currentRecord.dateISO);
    localStorage.setItem('bodyImageHistory', JSON.stringify(filteredImages));

    setIsDialogOpen(false);
    setCurrentRecord({});
    toast.success('記録を削除しました');
  };

  const calculateBMI = (weight: number): number => {
    // 身長は既存のプロフィールから取得するか、デフォルト値を使用
    const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const height = profile.heightCm || 170;
    return parseFloat((weight / Math.pow(height / 100, 2)).toFixed(1));
  };

  const getRecordForDate = (date: Date): ProgressRecord | undefined => {
    const dateISO = format(date, 'yyyy-MM-dd');
    return records.find((r) => r.dateISO === dateISO);
  };

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const hasImageRecords = records.some((r) => r.imageUrl);
  const weightRecords = records.filter((r) => r.weight).sort((a, b) => 
    a.dateISO.localeCompare(b.dateISO)
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>進捗カレンダー</CardTitle>
              <CardDescription>日付ごとに画像と体重を記録して、体の変化を視覚的に確認できます</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'calendar' ? 'default' : 'outline'}
                onClick={() => setViewMode('calendar')}
              >
                カレンダー
              </Button>
              <Button
                variant={viewMode === 'chart' ? 'default' : 'outline'}
                onClick={() => setViewMode('chart')}
              >
                グラフ
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {viewMode === 'calendar' && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* 週間カレンダー */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">今週の記録</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, index) => {
                  const record = getRecordForDate(day);
                  const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                  const isSelected = selectedDate && format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');

                  return (
                    <div
                      key={index}
                      className={cn(
                        'relative aspect-square border-2 rounded-lg p-2 cursor-pointer transition-all hover:border-primary',
                        isToday && 'border-primary bg-primary/5',
                        isSelected && 'ring-2 ring-primary',
                        record?.imageUrl && 'bg-green-50 dark:bg-green-950'
                      )}
                      onClick={() => handleDateSelect(day)}
                    >
                      <div className="text-xs font-medium mb-1">
                        {format(day, 'd', { locale: ja })}
                      </div>
                      <div className="text-xs text-muted-foreground mb-1">
                        {format(day, 'E', { locale: ja })}
                      </div>
                      {record?.imageUrl && (
                        <div className="absolute bottom-1 right-1">
                          <ImageIcon className="h-3 w-3 text-green-600 dark:text-green-400" />
                        </div>
                      )}
                      {record?.weight && (
                        <div className="text-xs font-semibold mt-1">
                          {record.weight}kg
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 月間カレンダー */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">月間カレンダー</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                className="rounded-md border"
                modifiers={{
                  hasImage: (date) => {
                    const record = getRecordForDate(date);
                    return !!record?.imageUrl;
                  },
                  hasWeight: (date) => {
                    const record = getRecordForDate(date);
                    return !!record?.weight;
                  },
                }}
                modifiersClassNames={{
                  hasImage: 'bg-green-100 dark:bg-green-900',
                  hasWeight: 'font-bold',
                }}
              />
              <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-100 dark:bg-green-900 rounded" />
                  <span>画像あり</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-bold">太字</span>
                  <span>体重記録あり</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {viewMode === 'chart' && (
        <div className="space-y-6">
          {weightRecords.length > 0 ? (
            <WeightChart />
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <p>体重データがありません</p>
                <p className="text-sm mt-2">カレンダーから日付を選択して体重を記録してください</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* 画像ギャラリー */}
      {hasImageRecords && viewMode === 'calendar' && (
        <Card>
          <CardHeader>
            <CardTitle>画像ギャラリー</CardTitle>
            <CardDescription>記録した画像を時系列で確認できます</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {records
                .filter((r) => r.imageUrl)
                .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
                .map((record) => {
                  const prevRecord = records
                    .filter((r) => r.weight && r.dateISO < record.dateISO)
                    .sort((a, b) => b.dateISO.localeCompare(a.dateISO))[0];
                  
                  const weightChange = record.weight && prevRecord?.weight
                    ? record.weight - prevRecord.weight
                    : null;

                  return (
                    <Card key={record.id} className="overflow-hidden">
                      <div className="relative aspect-square">
                        <img
                          src={record.imageUrl}
                          alt={`Progress ${record.dateISO}`}
                          className="w-full h-full object-cover"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 h-6 w-6"
                          onClick={() => {
                            setSelectedDate(parseISO(record.dateISO));
                            setCurrentRecord(record);
                            setIsDialogOpen(true);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      <CardContent className="p-3 space-y-2">
                        <div className="text-xs text-muted-foreground">
                          {format(parseISO(record.dateISO), 'yyyy年MM月dd日', { locale: ja })}
                        </div>
                        {record.weight && (
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">
                              {record.weight}kg
                            </Badge>
                            {weightChange !== null && weightChange !== 0 && (
                              <div className={cn(
                                'flex items-center gap-1 text-xs',
                                weightChange < 0 ? 'text-green-600' : 'text-orange-600'
                              )}>
                                {weightChange < 0 ? (
                                  <TrendingDown className="h-3 w-3" />
                                ) : (
                                  <TrendingUp className="h-3 w-3" />
                                )}
                                {Math.abs(weightChange).toFixed(1)}kg
                              </div>
                            )}
                          </div>
                        )}
                        {record.bmi && (
                          <Badge variant="outline" className="text-xs">
                            BMI {record.bmi}
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 記録ダイアログ */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {currentRecord.dateISO
                ? format(parseISO(currentRecord.dateISO), 'yyyy年MM月dd日 (EEEE)', { locale: ja })
                : '記録を追加'}
            </DialogTitle>
            <DialogDescription>画像と体重を記録して、体の変化を追跡しましょう</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* 画像アップロード */}
            <div className="space-y-2">
              <Label>画像（任意）</Label>
              {currentRecord.imageUrl ? (
                <div className="relative">
                  <img
                    src={currentRecord.imageUrl}
                    alt="Uploaded"
                    className="w-full max-h-64 object-cover rounded-lg"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => setCurrentRecord({ ...currentRecord, imageUrl: undefined })}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Label htmlFor="image-upload" className="cursor-pointer">
                  <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors">
                    {uploadingImage ? (
                      <div className="space-y-2">
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                        <p className="text-sm text-muted-foreground">アップロード中...</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Camera className="h-12 w-12 mx-auto text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">クリックして画像をアップロード</p>
                        <p className="text-xs text-muted-foreground">JPG, PNG (最大5MB)</p>
                      </div>
                    )}
                  </div>
                  <Input
                    id="image-upload"
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </Label>
              )}
            </div>

            {/* 体重入力 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weight">体重 (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  placeholder="65.0"
                  value={currentRecord.weight || ''}
                  onChange={(e) => {
                    const weight = e.target.value ? parseFloat(e.target.value) : undefined;
                    setCurrentRecord({
                      ...currentRecord,
                      weight,
                      bmi: weight ? calculateBMI(weight) : undefined,
                    });
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bmi">BMI</Label>
                <Input
                  id="bmi"
                  type="number"
                  step="0.1"
                  placeholder="自動計算"
                  value={currentRecord.bmi || ''}
                  onChange={(e) =>
                    setCurrentRecord({
                      ...currentRecord,
                      bmi: e.target.value ? parseFloat(e.target.value) : undefined,
                    })
                  }
                  disabled
                />
              </div>
            </div>

            {/* メモ */}
            <div className="space-y-2">
              <Label htmlFor="notes">メモ（任意）</Label>
              <Input
                id="notes"
                placeholder="例: 調子が良い、少し疲れ気味など"
                value={currentRecord.notes || ''}
                onChange={(e) =>
                  setCurrentRecord({ ...currentRecord, notes: e.target.value })
                }
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">
                保存
              </Button>
              {currentRecord.id && (
                <Button variant="destructive" onClick={handleDelete}>
                  削除
                </Button>
              )}
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                キャンセル
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

