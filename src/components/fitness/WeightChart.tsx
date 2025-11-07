
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingDown, TrendingUp, Weight } from 'lucide-react';

interface WeightData {
  date: string;
  weight: number;
  bmi: number;
}

export default function WeightChart() {
  const [weightData, setWeightData] = useState<WeightData[]>([]);
  const [stats, setStats] = useState({
    currentWeight: 0,
    startWeight: 0,
    change: 0,
    changePercent: 0,
  });

  useEffect(() => {
    loadWeightData();
  }, []);

  const loadWeightData = () => {
    // 進捗カレンダーとbodyImageHistoryの両方からデータを読み込む
    const calendarData = localStorage.getItem('progressCalendar');
    const imageHistory = localStorage.getItem('bodyImageHistory');
    
    const allRecords: Array<{ date: string; weight: number; bmi: number }> = [];
    
    // 進捗カレンダーから読み込み
    if (calendarData) {
      try {
        const calendar = JSON.parse(calendarData);
        calendar
          .filter((item: any) => item.weight)
          .forEach((item: any) => {
            allRecords.push({
              date: item.dateISO,
              weight: item.weight!,
              bmi: item.bmi || 0,
            });
          });
      } catch (e) {
        console.error('Failed to parse calendar data:', e);
      }
    }
    
    // bodyImageHistoryから読み込み（重複を避ける）
    if (imageHistory) {
      try {
        const history = JSON.parse(imageHistory);
        history.forEach((item: any) => {
          // 既にカレンダーデータに含まれていない場合のみ追加
          if (!allRecords.find((r) => r.date === item.date)) {
            allRecords.push({
              date: item.date,
              weight: item.weight,
              bmi: parseFloat(item.bmi) || 0,
            });
          }
        });
      } catch (e) {
        console.error('Failed to parse image history:', e);
      }
    }
    
    // 日付でソート
    const sortedRecords = allRecords.sort((a, b) => a.date.localeCompare(b.date));
    
    const data = sortedRecords.map((item) => ({
      date: new Date(item.date).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' }),
      weight: item.weight,
      bmi: item.bmi,
    }));

    setWeightData(data);

    if (data.length > 0) {
      const current = data[data.length - 1].weight;
      const start = data[0].weight;
      const change = current - start;
      const changePercent = ((change / start) * 100);

      setStats({
        currentWeight: current,
        startWeight: start,
        change,
        changePercent,
      });
    }
  };

  if (weightData.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <Weight className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>体重データがありません</p>
          <p className="text-sm mt-2">画像をアップロードすると、体重の推移が表示されます</p>
        </CardContent>
      </Card>
    );
  }

  const isWeightDecreasing = stats.change < 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">現在の体重</p>
              <p className="text-3xl font-bold">{stats.currentWeight.toFixed(1)}kg</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">開始時の体重</p>
              <p className="text-3xl font-bold">{stats.startWeight.toFixed(1)}kg</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">体重変化</p>
              <div className="flex items-center justify-center gap-2">
                {isWeightDecreasing ? (
                  <TrendingDown className="h-5 w-5 text-green-500" />
                ) : (
                  <TrendingUp className="h-5 w-5 text-orange-500" />
                )}
                <p className={`text-3xl font-bold ${isWeightDecreasing ? 'text-green-500' : 'text-orange-500'}`}>
                  {isWeightDecreasing ? '' : '+'}
                  {stats.change.toFixed(1)}kg
                </p>
              </div>
              <p className={`text-sm mt-1 ${isWeightDecreasing ? 'text-green-500' : 'text-orange-500'}`}>
                ({isWeightDecreasing ? '' : '+'}
                {stats.changePercent.toFixed(1)}%)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>体重推移グラフ</CardTitle>
          <CardDescription>時系列での体重とBMIの変化を視覚的に確認できます</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={450}>
            <LineChart 
              data={weightData} 
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted opacity-50" />
              <XAxis 
                dataKey="date" 
                className="text-xs"
                tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                yAxisId="left"
                className="text-xs"
                tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                label={{ 
                  value: '体重 (kg)', 
                  angle: -90, 
                  position: 'insideLeft', 
                  fill: 'hsl(var(--foreground))',
                  style: { textAnchor: 'middle' }
                }}
                domain={['dataMin - 2', 'dataMax + 2']}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                className="text-xs"
                tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                label={{ 
                  value: 'BMI', 
                  angle: 90, 
                  position: 'insideRight', 
                  fill: 'hsl(var(--foreground))',
                  style: { textAnchor: 'middle' }
                }}
                domain={['dataMin - 1', 'dataMax + 1']}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                labelStyle={{ 
                  color: 'hsl(var(--foreground))',
                  fontWeight: 'bold',
                  marginBottom: '8px'
                }}
                formatter={(value: number, name: string) => {
                  if (name === '体重 (kg)') {
                    return [`${value.toFixed(1)}kg`, name];
                  }
                  return [value.toFixed(1), name];
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                iconType="line"
              />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="weight" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                name="体重 (kg)"
                dot={{ fill: 'hsl(var(--primary))', r: 6, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                activeDot={{ r: 8, strokeWidth: 2, stroke: 'hsl(var(--primary))' }}
                animationDuration={1000}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="bmi" 
                stroke="#10b981" 
                strokeWidth={2.5}
                name="BMI"
                dot={{ fill: '#10b981', r: 5, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                activeDot={{ r: 7, strokeWidth: 2, stroke: '#10b981' }}
                strokeDasharray="5 5"
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {weightData.length >= 2 && (
        <Card>
          <CardHeader>
            <CardTitle>詳細データ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {weightData.slice().reverse().map((data, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">{data.date}</span>
                  <div className="flex gap-4">
                    <span className="text-sm">
                      体重: <span className="font-bold">{data.weight.toFixed(1)}kg</span>
                    </span>
                    <span className="text-sm">
                      BMI: <span className="font-bold">{data.bmi.toFixed(1)}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
