
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UtensilsCrossed, Flame, Apple, Filter, CalendarIcon } from 'lucide-react';
import { Recipe, Meal } from '@/types/fitness';
import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface RecipeDisplayProps {
  recipes: Recipe[];
  onFilterChange?: (filters: RecipeFilters) => void;
}

interface RecipeFilters {
  maxCalories?: number;
  minProtein?: number;
  maxCookingTime?: number;
}

export default function RecipeDisplay({ recipes, onFilterChange }: RecipeDisplayProps) {
  const [filters, setFilters] = useState<RecipeFilters>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(
    recipes.length > 0 ? recipes[0].dateISO : null
  );

  const handleFilterChange = (newFilters: RecipeFilters) => {
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const selectedRecipe = recipes.find((r) => r.dateISO === selectedDate) || recipes[0];

  if (!selectedRecipe) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>レシピがありません</p>
        </CardContent>
      </Card>
    );
  }

  const filteredMeals = selectedRecipe.meals.filter((meal) => {
    if (filters.maxCalories && meal.nutrition.kcal > filters.maxCalories) return false;
    if (filters.minProtein && meal.nutrition.protein < filters.minProtein) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UtensilsCrossed className="h-6 w-6" />
                おすすめレシピ
              </CardTitle>
              <CardDescription>
                あなたの目標に合わせた栄養バランスの良いレシピです
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">フィルタ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxCalories">最大カロリー (kcal)</Label>
              <Input
                id="maxCalories"
                type="number"
                placeholder="2000"
                value={filters.maxCalories || ''}
                onChange={(e) =>
                  handleFilterChange({
                    ...filters,
                    maxCalories: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minProtein">最小タンパク質 (g)</Label>
              <Input
                id="minProtein"
                type="number"
                placeholder="20"
                value={filters.minProtein || ''}
                onChange={(e) =>
                  handleFilterChange({
                    ...filters,
                    minProtein: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxCookingTime">最大調理時間 (分)</Label>
              <Input
                id="maxCookingTime"
                type="number"
                placeholder="30"
                value={filters.maxCookingTime || ''}
                onChange={(e) =>
                  handleFilterChange({
                    ...filters,
                    maxCookingTime: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {recipes.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">日付を選択</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedDate || ''} onValueChange={setSelectedDate}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {recipes.map((recipe) => (
                  <SelectItem key={recipe.dateISO} value={recipe.dateISO}>
                    {format(parseISO(recipe.dateISO), 'yyyy年MM月dd日 (EEEE)', { locale: ja })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5 text-muted-foreground" />
          <span className="font-semibold">
            {selectedRecipe && format(parseISO(selectedRecipe.dateISO), 'yyyy年MM月dd日 (EEEE)', { locale: ja })}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMeals.map((meal: Meal, index: number) => (
            <Card key={index} className="overflow-hidden">
              <CardHeader className="bg-gradient-to-br from-primary/10 to-primary/5">
                <CardTitle className="text-lg">{meal.title}</CardTitle>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Flame className="h-3 w-3" />
                    <span className="font-bold">{meal.nutrition.kcal}</span>
                    <span>kcal</span>
                  </Badge>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Apple className="h-3 w-3" />
                    <span className="font-bold">P:{meal.nutrition.protein}g</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <h4 className="font-semibold mb-2 text-sm">栄養成分 (PFC)</h4>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="font-bold">タンパク質</div>
                      <div className="text-muted-foreground">{meal.nutrition.protein}g</div>
                    </div>
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="font-bold">脂質</div>
                      <div className="text-muted-foreground">{meal.nutrition.fat}g</div>
                    </div>
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="font-bold">炭水化物</div>
                      <div className="text-muted-foreground">{meal.nutrition.carbs}g</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-2 text-sm">材料</h4>
                  <ul className="space-y-1 text-sm">
                    {meal.ingredients.map((ingredient, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span className="text-muted-foreground">
                          {ingredient.name} {ingredient.amount} {ingredient.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-2 text-sm">作り方</h4>
                  <ol className="space-y-2 text-sm">
                    {meal.steps.map((step: string, i: number) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-semibold text-primary min-w-[20px]">{i + 1}.</span>
                        <span className="text-muted-foreground">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
