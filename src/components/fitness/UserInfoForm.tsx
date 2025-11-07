
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Loader2, Upload, Sparkles, Eye, AlertCircle, Crown } from 'lucide-react';
import { upload } from '@zoerai/integration';
import { SubscriptionManager } from '@/lib/subscription-manager';
import { useRouter } from 'next/navigation';

interface UserInfoFormProps {
  onMenuGenerated: (menu: any, recipes: any) => void;
}

export default function UserInfoForm({ onMenuGenerated }: UserInfoFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [formData, setFormData] = useState({
    height: '',
    weight: '',
    age: '',
    gender: '',
    healthStatus: '',
    goal: 'diet',
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!SubscriptionManager.canUseFeature('imageUploads')) {
      toast.error('画像アップロードの上限に達しました', {
        description: 'プレミアムプランにアップグレードして無制限にご利用ください',
        action: {
          label: 'アップグレード',
          onClick: () => router.push('/subscription'),
        },
      });
      return;
    }

    try {
      setUploadProgress(0);
      const result = await upload.uploadWithPresignedUrl(file, {
        maxSize: 5 * 1024 * 1024,
        allowedExtensions: ['.jpg', '.jpeg', '.png'],
        onProgress: (progress) => setUploadProgress(progress),
      });

      if (result.success && result.url) {
        setImageUrl(result.url);
        SubscriptionManager.incrementUsage('imageUploads');
        toast.success('画像をアップロードしました');
      } else {
        toast.error(result.error || '画像のアップロードに失敗しました');
      }
    } catch (error) {
      toast.error('画像のアップロードに失敗しました');
    } finally {
      setUploadProgress(0);
    }
  };

  const loadSampleData = () => {
    setFormData({
      height: '170',
      weight: '80',
      age: '40',
      gender: 'male',
      healthStatus: '',
      goal: 'diet',
    });
    toast.success('サンプルデータを読み込みました');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.height || !formData.weight || !formData.age || !formData.gender) {
      toast.error('すべての必須項目を入力してください');
      return;
    }

    if (!SubscriptionManager.canUseFeature('menuGenerations')) {
      toast.error('メニュー生成の上限に達しました', {
        description: 'プレミアムプランにアップグレードして無制限にご利用ください',
        action: {
          label: 'アップグレード',
          onClick: () => router.push('/subscription'),
        },
      });
      return;
    }

    setLoading(true);

    try {
      const bmi = (parseFloat(formData.weight) / Math.pow(parseFloat(formData.height) / 100, 2)).toFixed(1);
      
      const menu = generateWeeklyMenu(formData, bmi);
      const recipes = generateRecipes(formData, bmi);

      const historyItem = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        userInfo: { ...formData, bmi, imageUrl },
        menu,
        recipes,
      };

      const history = JSON.parse(localStorage.getItem('fitnessHistory') || '[]');
      history.unshift(historyItem);
      if (history.length > 20) history.pop();
      localStorage.setItem('fitnessHistory', JSON.stringify(history));

      if (imageUrl) {
        const imageHistory = JSON.parse(localStorage.getItem('bodyImageHistory') || '[]');
        imageHistory.unshift({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          imageUrl,
          weight: parseFloat(formData.weight),
          bmi: parseFloat(bmi),
          goal: formData.goal,
        });
        if (imageHistory.length > 50) imageHistory.pop();
        localStorage.setItem('bodyImageHistory', JSON.stringify(imageHistory));
      }

      SubscriptionManager.incrementUsage('menuGenerations');
      onMenuGenerated(menu, recipes);
      toast.success('メニューを生成しました！');
    } catch (error) {
      toast.error('メニューの生成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const subscription = SubscriptionManager.getSubscription();
  const remainingMenus = SubscriptionManager.getRemainingUsage('menuGenerations');
  const remainingImages = SubscriptionManager.getRemainingUsage('imageUploads');

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {subscription.plan === 'free' && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>
              残り: メニュー生成 {remainingMenus}回 / 画像アップロード {remainingImages}回
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => router.push('/subscription')}
              className="ml-4"
            >
              <Crown className="h-4 w-4 mr-1" />
              プレミアムにアップグレード
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={loadSampleData} className="flex items-center gap-2">
          <Eye className="h-4 w-4" />
          サンプルデータを表示
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>上半身の画像（任意）</CardTitle>
          <CardDescription>体型を確認するための画像をアップロードできます</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Label htmlFor="image" className="cursor-pointer">
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors">
                {imageUrl ? (
                  <img src={imageUrl} alt="Uploaded" className="max-h-64 mx-auto rounded-lg" />
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">クリックして画像をアップロード（任意）</p>
                    <p className="text-xs text-muted-foreground">JPG, PNG (最大5MB)</p>
                  </div>
                )}
              </div>
              <Input
                id="image"
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleImageUpload}
                className="hidden"
              />
            </Label>
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>基本情報</CardTitle>
          <CardDescription>あなたの身体情報を入力してください</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="height">身長 (cm) *</Label>
              <Input
                id="height"
                type="number"
                placeholder="170"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">体重 (kg) *</Label>
              <Input
                id="weight"
                type="number"
                placeholder="65"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">年齢 *</Label>
              <Input
                id="age"
                type="number"
                placeholder="30"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">性別 *</Label>
              <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="選択してください" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">男性</SelectItem>
                  <SelectItem value="female">女性</SelectItem>
                  <SelectItem value="other">その他</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="healthStatus">健康状態・既往歴</Label>
            <Textarea
              id="healthStatus"
              placeholder="例：膝に軽い痛みがある、高血圧の治療中など"
              value={formData.healthStatus}
              onChange={(e) => setFormData({ ...formData, healthStatus: e.target.value })}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>目標設定</CardTitle>
          <CardDescription>達成したい目標を選択してください</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={formData.goal} onValueChange={(value) => setFormData({ ...formData, goal: value })}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="diet" id="diet" />
              <Label htmlFor="diet" className="cursor-pointer">ダイエット（体重減少）</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="muscle" id="muscle" />
              <Label htmlFor="muscle" className="cursor-pointer">筋力アップ（筋肉増強）</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="health" id="health" />
              <Label htmlFor="health" className="cursor-pointer">健康維持（体力向上）</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="tone" id="tone" />
              <Label htmlFor="tone" className="cursor-pointer">ボディメイク（引き締め）</Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            メニューを生成中...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            AIメニューを生成
          </>
        )}
      </Button>
    </form>
  );
}

function generateWeeklyMenu(formData: any, bmi: string): any {
  const { goal, healthStatus } = formData;
  const hasKneeIssue = healthStatus.toLowerCase().includes('膝');

  const baseIntensity = goal === 'muscle' ? 'high' : goal === 'diet' ? 'medium' : 'low';

  return {
    bmi,
    goal,
    weeklyPlan: [
      {
        day: '月曜日',
        focus: '上半身',
        exercises: goal === 'muscle' 
          ? [
              { name: 'ベンチプレス', sets: 4, reps: '8-10回', rest: '90秒' },
              { name: 'ダンベルフライ', sets: 3, reps: '10-12回', rest: '60秒' },
              { name: 'ショルダープレス', sets: 3, reps: '10回', rest: '60秒' },
              { name: 'ラットプルダウン', sets: 3, reps: '10-12回', rest: '60秒' },
            ]
          : [
              { name: '腕立て伏せ', sets: 3, reps: '12-15回', rest: '45秒' },
              { name: 'ダンベルカール', sets: 3, reps: '12回', rest: '45秒' },
              { name: 'ショルダープレス', sets: 3, reps: '10回', rest: '60秒' },
            ],
      },
      {
        day: '火曜日',
        focus: '有酸素運動',
        exercises: hasKneeIssue
          ? [
              { name: 'エアロバイク', sets: 1, reps: '30分', rest: '-' },
              { name: 'プールウォーキング', sets: 1, reps: '20分', rest: '-' },
            ]
          : [
              { name: 'ランニング', sets: 1, reps: '30分', rest: '-' },
              { name: 'バーピー', sets: 3, reps: '10回', rest: '60秒' },
            ],
      },
      {
        day: '水曜日',
        focus: '下半身',
        exercises: hasKneeIssue
          ? [
              { name: 'レッグプレス（軽負荷）', sets: 3, reps: '15回', rest: '60秒' },
              { name: 'レッグカール', sets: 3, reps: '12回', rest: '45秒' },
              { name: 'カーフレイズ', sets: 3, reps: '15回', rest: '45秒' },
            ]
          : goal === 'muscle'
          ? [
              { name: 'スクワット', sets: 4, reps: '8-10回', rest: '90秒' },
              { name: 'レッグプレス', sets: 3, reps: '10-12回', rest: '60秒' },
              { name: 'ルーマニアンデッドリフト', sets: 3, reps: '10回', rest: '60秒' },
              { name: 'レッグカール', sets: 3, reps: '12回', rest: '45秒' },
            ]
          : [
              { name: 'スクワット', sets: 3, reps: '15回', rest: '45秒' },
              { name: 'ランジ', sets: 3, reps: '12回/脚', rest: '45秒' },
              { name: 'カーフレイズ', sets: 3, reps: '15回', rest: '45秒' },
            ],
      },
      {
        day: '木曜日',
        focus: '休息日',
        exercises: [
          { name: 'ストレッチ', sets: 1, reps: '15分', rest: '-' },
          { name: 'ヨガ', sets: 1, reps: '20分', rest: '-' },
        ],
      },
      {
        day: '金曜日',
        focus: '全身',
        exercises: [
          { name: 'デッドリフト', sets: 3, reps: '8-10回', rest: '90秒' },
          { name: 'ベントオーバーロウ', sets: 3, reps: '10回', rest: '60秒' },
          { name: 'プランク', sets: 3, reps: '60秒', rest: '45秒' },
          { name: 'マウンテンクライマー', sets: 3, reps: '20回', rest: '45秒' },
        ],
      },
      {
        day: '土曜日',
        focus: 'コア＆有酸素',
        exercises: [
          { name: 'クランチ', sets: 3, reps: '20回', rest: '30秒' },
          { name: 'レッグレイズ', sets: 3, reps: '15回', rest: '30秒' },
          { name: 'バイシクルクランチ', sets: 3, reps: '20回', rest: '30秒' },
          { name: 'ジョギング', sets: 1, reps: '20分', rest: '-' },
        ],
      },
      {
        day: '日曜日',
        focus: '完全休息',
        exercises: [
          { name: '軽いウォーキング', sets: 1, reps: '30分', rest: '-' },
          { name: 'ストレッチ', sets: 1, reps: '15分', rest: '-' },
        ],
      },
    ],
  };
}

function generateRecipes(formData: any, bmi: string): any {
  const { goal } = formData;

  const recipes = {
    diet: [
      {
        name: '鶏胸肉のグリル with サラダ',
        category: '昼食',
        calories: 350,
        protein: '45g',
        carbs: '15g',
        fat: '12g',
        ingredients: [
          '鶏胸肉 150g',
          'ミックスサラダ 100g',
          'トマト 1個',
          'オリーブオイル 大さじ1',
          'レモン汁 適量',
          '塩コショウ 適量',
        ],
        steps: [
          '鶏胸肉に塩コショウで下味をつける',
          'フライパンで両面を焼く（中火で各5分）',
          'サラダとトマトを盛り付ける',
          'オリーブオイルとレモン汁をかけて完成',
        ],
      },
      {
        name: '豆腐とわかめの味噌汁',
        category: '夕食',
        calories: 120,
        protein: '8g',
        carbs: '10g',
        fat: '4g',
        ingredients: [
          '絹豆腐 100g',
          'わかめ 10g',
          '味噌 大さじ1',
          'だし汁 300ml',
          'ネギ 適量',
        ],
        steps: [
          'だし汁を温める',
          '豆腐とわかめを加える',
          '味噌を溶かし入れる',
          'ネギを散らして完成',
        ],
      },
      {
        name: 'オートミールとベリーのボウル',
        category: '朝食',
        calories: 280,
        protein: '12g',
        carbs: '45g',
        fat: '6g',
        ingredients: [
          'オートミール 50g',
          '無糖アーモンドミルク 200ml',
          'ミックスベリー 50g',
          'ギリシャヨーグルト 50g',
          'はちみつ 小さじ1',
        ],
        steps: [
          'オートミールとアーモンドミルクを混ぜる',
          '電子レンジで2分加熱',
          'ベリーとヨーグルトをトッピング',
          'はちみつをかけて完成',
        ],
      },
    ],
    muscle: [
      {
        name: 'サーモンのステーキ with 玄米',
        category: '昼食',
        calories: 550,
        protein: '42g',
        carbs: '55g',
        fat: '18g',
        ingredients: [
          'サーモン 200g',
          '玄米 150g（炊いたもの）',
          'ブロッコリー 100g',
          'オリーブオイル 大さじ1',
          'にんにく 1片',
          '塩コショウ 適量',
        ],
        steps: [
          'サーモンに塩コショウで下味をつける',
          'フライパンでにんにくを炒める',
          'サーモンを両面焼く（各4分）',
          'ブロッコリーを茹でて、玄米と一緒に盛り付ける',
        ],
      },
      {
        name: 'プロテインパンケーキ',
        category: '朝食',
        calories: 420,
        protein: '35g',
        carbs: '48g',
        fat: '10g',
        ingredients: [
          'プロテインパウダー 30g',
          'オートミール 40g',
          '卵 2個',
          'バナナ 1本',
          'ベーキングパウダー 小さじ1',
          'はちみつ 適量',
        ],
        steps: [
          'すべての材料をミキサーで混ぜる',
          'フライパンで両面を焼く',
          'はちみつをかけて完成',
        ],
      },
      {
        name: '牛肉と野菜の炒め物',
        category: '夕食',
        calories: 480,
        protein: '38g',
        carbs: '35g',
        fat: '20g',
        ingredients: [
          '牛もも肉 150g',
          'パプリカ 1個',
          '玉ねぎ 1/2個',
          'にんにく 1片',
          '醤油 大さじ1',
          'ごま油 大さじ1',
        ],
        steps: [
          '牛肉を一口大に切る',
          '野菜を食べやすい大きさに切る',
          'ごま油で牛肉を炒める',
          '野菜を加えて炒め、醤油で味付けして完成',
        ],
      },
    ],
    health: [
      {
        name: '野菜たっぷり鍋',
        category: '夕食',
        calories: 320,
        protein: '25g',
        carbs: '30g',
        fat: '10g',
        ingredients: [
          '白菜 200g',
          '豆腐 100g',
          'しいたけ 3個',
          '鶏もも肉 100g',
          'だし汁 500ml',
          'ポン酢 適量',
        ],
        steps: [
          '野菜と豆腐を食べやすい大きさに切る',
          'だし汁を沸かす',
          '鶏肉と野菜を入れて煮る',
          'ポン酢でいただく',
        ],
      },
      {
        name: '納豆ご飯と焼き魚',
        category: '朝食',
        calories: 380,
        protein: '28g',
        carbs: '52g',
        fat: '8g',
        ingredients: [
          'ご飯 150g',
          '納豆 1パック',
          '焼き鮭 1切れ',
          '味噌汁 1杯',
          '海苔 適量',
        ],
        steps: [
          '鮭を焼く',
          'ご飯に納豆をかける',
          '味噌汁と一緒に盛り付けて完成',
        ],
      },
      {
        name: 'キヌアサラダボウル',
        category: '昼食',
        calories: 340,
        protein: '15g',
        carbs: '42g',
        fat: '12g',
        ingredients: [
          'キヌア 50g',
          'アボカド 1/2個',
          'ミニトマト 5個',
          'きゅうり 1/2本',
          'レモン汁 大さじ1',
          'オリーブオイル 大さじ1',
        ],
        steps: [
          'キヌアを茹でる',
          '野菜を切る',
          'すべてを混ぜ合わせる',
          'レモン汁とオリーブオイルで味付けして完成',
        ],
      },
    ],
    tone: [
      {
        name: '鶏ささみのレモンペッパー焼き',
        category: '昼食',
        calories: 280,
        protein: '38g',
        carbs: '12g',
        fat: '8g',
        ingredients: [
          '鶏ささみ 150g',
          'レモン 1/2個',
          'ブラックペッパー 適量',
          'アスパラガス 5本',
          'オリーブオイル 小さじ1',
        ],
        steps: [
          'ささみにレモン汁とペッパーで下味をつける',
          'フライパンで焼く',
          'アスパラガスを茹でて添える',
        ],
      },
      {
        name: 'ギリシャヨーグルトパフェ',
        category: '朝食',
        calories: 250,
        protein: '18g',
        carbs: '32g',
        fat: '6g',
        ingredients: [
          'ギリシャヨーグルト 150g',
          'グラノーラ 30g',
          'ブルーベリー 50g',
          'はちみつ 小さじ1',
          'アーモンド 10g',
        ],
        steps: [
          'グラスにヨーグルトを入れる',
          'グラノーラとベリーを重ねる',
          'はちみつとアーモンドをトッピングして完成',
        ],
      },
      {
        name: '豆腐ハンバーグ',
        category: '夕食',
        calories: 320,
        protein: '22g',
        carbs: '28g',
        fat: '12g',
        ingredients: [
          '木綿豆腐 150g',
          '鶏ひき肉 100g',
          '玉ねぎ 1/4個',
          'パン粉 大さじ2',
          '卵 1個',
          '大根おろし 適量',
        ],
        steps: [
          '豆腐の水を切る',
          'すべての材料を混ぜてハンバーグ型に成形',
          'フライパンで両面を焼く',
          '大根おろしを添えて完成',
        ],
      },
    ],
  };

  return recipes[goal as keyof typeof recipes] || recipes.health;
}
