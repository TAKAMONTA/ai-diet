
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, Download, Upload, Trash2, Info } from 'lucide-react';
import { toast } from 'sonner';

export default function DataManager() {
  const [stats, setStats] = useState({
    historyCount: 0,
    imageCount: 0,
    storageSize: 0,
  });

  useEffect(() => {
    updateStats();
  }, []);

  const updateStats = () => {
    const history = JSON.parse(localStorage.getItem('fitnessHistory') || '[]');
    const images = JSON.parse(localStorage.getItem('bodyImageHistory') || '[]');
    
    let totalSize = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        totalSize += localStorage[key].length + key.length;
      }
    }

    setStats({
      historyCount: history.length,
      imageCount: images.length,
      storageSize: Math.round(totalSize / 1024),
    });
  };

  const exportData = () => {
    const data = {
      fitnessHistory: JSON.parse(localStorage.getItem('fitnessHistory') || '[]'),
      bodyImageHistory: JSON.parse(localStorage.getItem('bodyImageHistory') || '[]'),
      subscription: JSON.parse(localStorage.getItem('subscription') || '{}'),
      exportDate: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitness-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('データをエクスポートしました');
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        if (data.fitnessHistory) {
          localStorage.setItem('fitnessHistory', JSON.stringify(data.fitnessHistory));
        }
        if (data.bodyImageHistory) {
          localStorage.setItem('bodyImageHistory', JSON.stringify(data.bodyImageHistory));
        }
        if (data.subscription) {
          localStorage.setItem('subscription', JSON.stringify(data.subscription));
        }

        updateStats();
        toast.success('データをインポートしました');
        window.location.reload();
      } catch (error) {
        toast.error('データの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = () => {
    if (confirm('すべてのデータを削除しますか？この操作は取り消せません。')) {
      localStorage.removeItem('fitnessHistory');
      localStorage.removeItem('bodyImageHistory');
      localStorage.removeItem('subscription');
      updateStats();
      toast.success('すべてのデータを削除しました');
      window.location.reload();
    }
  };

  const loadSampleData = () => {
    const sampleHistory = [
      {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        userInfo: {
          height: '170',
          weight: '75',
          age: '35',
          gender: 'male',
          goal: 'diet',
          bmi: '25.9',
          healthStatus: '',
        },
        menu: {
          bmi: '25.9',
          goal: 'diet',
          weeklyPlan: [
            {
              day: '月曜日',
              focus: '上半身',
              exercises: [
                { name: '腕立て伏せ', sets: 3, reps: '12-15回', rest: '45秒' },
                { name: 'ダンベルカール', sets: 3, reps: '12回', rest: '45秒' },
              ],
            },
          ],
        },
        recipes: [
          {
            name: '鶏胸肉のグリル with サラダ',
            category: '昼食',
            calories: 350,
            protein: '45g',
            carbs: '15g',
            fat: '12g',
            ingredients: ['鶏胸肉 150g', 'ミックスサラダ 100g'],
            steps: ['鶏胸肉に塩コショウで下味をつける', 'フライパンで両面を焼く'],
          },
        ],
      },
    ];

    localStorage.setItem('fitnessHistory', JSON.stringify(sampleHistory));
    updateStats();
    toast.success('サンプルデータを読み込みました');
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            データ管理
          </CardTitle>
          <CardDescription>
            ローカルストレージに保存されているデータを管理します
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              このアプリケーションはデータベースを使用せず、すべてのデータをブラウザのlocalStorageに保存しています。
              ブラウザのキャッシュをクリアするとデータが失われるため、定期的にエクスポートすることをおすすめします。
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-1">メニュー履歴</p>
                  <p className="text-3xl font-bold">{stats.historyCount}</p>
                  <p className="text-xs text-muted-foreground mt-1">件</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-1">画像履歴</p>
                  <p className="text-3xl font-bold">{stats.imageCount}</p>
                  <p className="text-xs text-muted-foreground mt-1">件</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-1">使用容量</p>
                  <p className="text-3xl font-bold">{stats.storageSize}</p>
                  <p className="text-xs text-muted-foreground mt-1">KB</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2 flex-wrap">
              <Button onClick={exportData} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                データをエクスポート
              </Button>

              <Button variant="outline" className="flex items-center gap-2" asChild>
                <label htmlFor="import-file">
                  <Upload className="h-4 w-4" />
                  データをインポート
                  <input
                    id="import-file"
                    type="file"
                    accept=".json"
                    onChange={importData}
                    className="hidden"
                  />
                </label>
              </Button>

              <Button
                variant="outline"
                onClick={loadSampleData}
                className="flex items-center gap-2"
              >
                <Info className="h-4 w-4" />
                サンプルデータを読み込む
              </Button>
            </div>

            <Button
              variant="destructive"
              onClick={clearAllData}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              すべてのデータを削除
            </Button>
          </div>

          {stats.historyCount === 0 && stats.imageCount === 0 && (
            <Alert>
              <AlertDescription>
                データが空です。「情報入力」タブからメニューを生成するか、「サンプルデータを読み込む」ボタンでテストデータを追加できます。
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
