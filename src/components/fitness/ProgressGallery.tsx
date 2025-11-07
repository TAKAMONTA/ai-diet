
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, TrendingDown, TrendingUp, Image as ImageIcon, Calendar, LineChart } from 'lucide-react';
import { toast } from 'sonner';
import WeightChart from './WeightChart';

interface ImageRecord {
  id: string;
  date: string;
  imageUrl: string;
  weight: number;
  bmi: number;
  goal: string;
}

export default function ProgressGallery() {
  const [imageHistory, setImageHistory] = useState<ImageRecord[]>([]);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedImage1, setSelectedImage1] = useState<string>('');
  const [selectedImage2, setSelectedImage2] = useState<string>('');

  useEffect(() => {
    loadImageHistory();
  }, []);

  const loadImageHistory = () => {
    const stored = localStorage.getItem('bodyImageHistory');
    if (stored) {
      setImageHistory(JSON.parse(stored));
    }
  };

  const deleteImage = (id: string) => {
    const updated = imageHistory.filter((item) => item.id !== id);
    setImageHistory(updated);
    localStorage.setItem('bodyImageHistory', JSON.stringify(updated));
    toast.success('画像を削除しました');
  };

  const getWeightChange = () => {
    if (imageHistory.length < 2) return null;
    const latest = imageHistory[0];
    const oldest = imageHistory[imageHistory.length - 1];
    const change = latest.weight - oldest.weight;
    return {
      value: Math.abs(change).toFixed(1),
      isDecrease: change < 0,
    };
  };

  const getBMIChange = () => {
    if (imageHistory.length < 2) return null;
    const latest = imageHistory[0];
    const oldest = imageHistory[imageHistory.length - 1];
    const change = latest.bmi - oldest.bmi;
    return {
      value: Math.abs(change).toFixed(1),
      isDecrease: change < 0,
    };
  };

  const weightChange = getWeightChange();
  const bmiChange = getBMIChange();

  const image1Data = imageHistory.find((img) => img.id === selectedImage1);
  const image2Data = imageHistory.find((img) => img.id === selectedImage2);

  if (imageHistory.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>まだ画像がありません</p>
          <p className="text-sm mt-2">画像をアップロードすると、ここに表示されます</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>進捗ギャラリー</CardTitle>
          <CardDescription>体型の変化を時系列で確認できます</CardDescription>
        </CardHeader>
        <CardContent>
          {imageHistory.length >= 2 && (
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">体重変化</p>
                      <p className="text-2xl font-bold flex items-center gap-2">
                        {weightChange?.isDecrease ? (
                          <>
                            <TrendingDown className="h-5 w-5 text-green-500" />
                            <span className="text-green-500">-{weightChange.value}kg</span>
                          </>
                        ) : (
                          <>
                            <TrendingUp className="h-5 w-5 text-orange-500" />
                            <span className="text-orange-500">+{weightChange?.value}kg</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">BMI変化</p>
                      <p className="text-2xl font-bold flex items-center gap-2">
                        {bmiChange?.isDecrease ? (
                          <>
                            <TrendingDown className="h-5 w-5 text-green-500" />
                            <span className="text-green-500">-{bmiChange.value}</span>
                          </>
                        ) : (
                          <>
                            <TrendingUp className="h-5 w-5 text-orange-500" />
                            <span className="text-orange-500">+{bmiChange?.value}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <Tabs defaultValue="gallery" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="gallery">ギャラリー</TabsTrigger>
              <TabsTrigger value="chart" className="flex items-center gap-2">
                <LineChart className="h-4 w-4" />
                グラフ
              </TabsTrigger>
              <TabsTrigger value="compare">比較</TabsTrigger>
            </TabsList>

            <TabsContent value="gallery" className="mt-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {imageHistory.map((record) => (
                  <Card key={record.id} className="overflow-hidden">
                    <div className="relative aspect-square">
                      <img
                        src={record.imageUrl}
                        alt="Progress"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8"
                        onClick={() => deleteImage(record.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(record.date).toLocaleDateString('ja-JP')}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          {record.weight}kg
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          BMI {record.bmi}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="chart" className="mt-6">
              <WeightChart />
            </TabsContent>

            <TabsContent value="compare" className="mt-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">比較画像1</label>
                    <Select value={selectedImage1} onValueChange={setSelectedImage1}>
                      <SelectTrigger>
                        <SelectValue placeholder="画像を選択" />
                      </SelectTrigger>
                      <SelectContent>
                        {imageHistory.map((record) => (
                          <SelectItem key={record.id} value={record.id}>
                            {new Date(record.date).toLocaleDateString('ja-JP')} - {record.weight}kg
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">比較画像2</label>
                    <Select value={selectedImage2} onValueChange={setSelectedImage2}>
                      <SelectTrigger>
                        <SelectValue placeholder="画像を選択" />
                      </SelectTrigger>
                      <SelectContent>
                        {imageHistory.map((record) => (
                          <SelectItem key={record.id} value={record.id}>
                            {new Date(record.date).toLocaleDateString('ja-JP')} - {record.weight}kg
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {selectedImage1 && selectedImage2 && image1Data && image2Data && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">
                          {new Date(image1Data.date).toLocaleDateString('ja-JP')}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <img
                          src={image1Data.imageUrl}
                          alt="Before"
                          className="w-full aspect-square object-cover rounded-lg"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">体重</p>
                            <p className="text-xl font-bold">{image1Data.weight}kg</p>
                          </div>
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">BMI</p>
                            <p className="text-xl font-bold">{image1Data.bmi}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">
                          {new Date(image2Data.date).toLocaleDateString('ja-JP')}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <img
                          src={image2Data.imageUrl}
                          alt="After"
                          className="w-full aspect-square object-cover rounded-lg"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">体重</p>
                            <p className="text-xl font-bold">{image2Data.weight}kg</p>
                            {image1Data.weight !== image2Data.weight && (
                              <p className={`text-sm ${image2Data.weight < image1Data.weight ? 'text-green-500' : 'text-orange-500'}`}>
                                {image2Data.weight < image1Data.weight ? '-' : '+'}
                                {Math.abs(image2Data.weight - image1Data.weight).toFixed(1)}kg
                              </p>
                            )}
                          </div>
                          <div className="text-center p-3 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">BMI</p>
                            <p className="text-xl font-bold">{image2Data.bmi}</p>
                            {image1Data.bmi !== image2Data.bmi && (
                              <p className={`text-sm ${image2Data.bmi < image1Data.bmi ? 'text-green-500' : 'text-orange-500'}`}>
                                {image2Data.bmi < image1Data.bmi ? '-' : '+'}
                                {Math.abs(image2Data.bmi - image1Data.bmi).toFixed(1)}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {(!selectedImage1 || !selectedImage2) && (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>2つの画像を選択して比較してください</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
