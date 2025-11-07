
'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import UserInfoForm from '@/components/fitness/UserInfoForm';
import MenuDisplay from '@/components/fitness/MenuDisplay';
import RecipeDisplay from '@/components/fitness/RecipeDisplay';
import HistoryList from '@/components/fitness/HistoryList';
import ProgressGallery from '@/components/fitness/ProgressGallery';
import ProgressCalendar from '@/components/fitness/ProgressCalendar';
import DataManager from '@/components/fitness/DataManager';
import { Dumbbell, UtensilsCrossed, History, Image as ImageIcon, Database, Calendar } from 'lucide-react';
import { Plan, Recipe } from '@/types/fitness';

export default function HomeContent() {
  const [activeTab, setActiveTab] = useState('input');
  const [generatedMenu, setGeneratedMenu] = useState<Plan | null>(null);
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);

  const handleMenuGenerated = (menu: Plan | any, recipes: Recipe[] | any) => {
    setGeneratedMenu(menu);
    // レシピが配列でない場合は配列に変換
    if (Array.isArray(recipes)) {
      setGeneratedRecipes(recipes);
    } else if (recipes) {
      setGeneratedRecipes([recipes]);
    } else {
      setGeneratedRecipes([]);
    }
    setActiveTab('menu');
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid w-full grid-cols-6">
        <TabsTrigger value="input" className="flex items-center gap-2">
          <Dumbbell className="h-4 w-4" />
          情報入力
        </TabsTrigger>
        <TabsTrigger value="menu" className="flex items-center gap-2">
          <UtensilsCrossed className="h-4 w-4" />
          メニュー
        </TabsTrigger>
        <TabsTrigger value="progress-calendar" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          進捗カレンダー
        </TabsTrigger>
        <TabsTrigger value="progress" className="flex items-center gap-2">
          <ImageIcon className="h-4 w-4" />
          進捗ギャラリー
        </TabsTrigger>
        <TabsTrigger value="history" className="flex items-center gap-2">
          <History className="h-4 w-4" />
          履歴
        </TabsTrigger>
        <TabsTrigger value="data" className="flex items-center gap-2">
          <Database className="h-4 w-4" />
          データ
        </TabsTrigger>
      </TabsList>

      <TabsContent value="input" className="mt-6">
        <UserInfoForm onMenuGenerated={handleMenuGenerated} />
      </TabsContent>

      <TabsContent value="menu" className="mt-6">
        {generatedMenu ? (
          <div className="space-y-6">
            <MenuDisplay menu={generatedMenu} />
            <RecipeDisplay recipes={generatedRecipes} />
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Dumbbell className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>まだメニューが生成されていません</p>
            <p className="text-sm mt-2">情報入力タブから始めましょう</p>
          </div>
        )}
      </TabsContent>

      <TabsContent value="progress-calendar" className="mt-6">
        <ProgressCalendar />
      </TabsContent>

      <TabsContent value="progress" className="mt-6">
        <ProgressGallery />
      </TabsContent>

      <TabsContent value="history" className="mt-6">
        <HistoryList onSelectHistory={(menu: Plan, recipes: Recipe[]) => {
          setGeneratedMenu(menu);
          setGeneratedRecipes(Array.isArray(recipes) ? recipes : recipes ? [recipes] : []);
          setActiveTab('menu');
        }} />
      </TabsContent>

      <TabsContent value="data" className="mt-6">
        <DataManager />
      </TabsContent>
    </Tabs>
  );
}
