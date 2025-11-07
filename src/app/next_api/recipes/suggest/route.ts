import { NextRequest, NextResponse } from 'next/server';
import { Recipe, RecipeGenerationOptions, Meal, RecipeIngredient, Nutrition } from '@/types/fitness';
import { format, addDays } from 'date-fns';

/**
 * PRD v1.0 に基づくレシピ提案API
 * 
 * 栄養ルール:
 * - たんぱく質: 1.6-2.2g/体重kg
 * - 脂質: 0.5-1.0g/体重kg
 * - 残り炭水化物
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { options, dateISO, count }: {
      options: RecipeGenerationOptions;
      dateISO?: string;
      count?: number;
    } = body;

    if (!options || !options.kcalTarget) {
      return NextResponse.json({ error: 'カロリー目標が必要です' }, { status: 400 });
    }

    const targetDate = dateISO ? new Date(dateISO) : new Date();
    const recipeCount = count || 3; // デフォルト3件

    // AI生成の代わりに、ルールベースでレシピを生成
    // TODO: 実際のLLM統合を実装
    const meals: Meal[] = generateMeals(options, recipeCount);

    const recipe: Recipe = {
      id: `recipe-${Date.now()}`,
      dateISO: format(targetDate, 'yyyy-MM-dd'),
      meals,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(recipe);
  } catch (error) {
    console.error('Recipe generation error:', error);
    return NextResponse.json(
      { error: 'レシピの生成に失敗しました' },
      { status: 500 }
    );
  }
}

function generateMeals(options: RecipeGenerationOptions, count: number): Meal[] {
  const meals: Meal[] = [];
  const kcalPerMeal = Math.floor(options.kcalTarget / count);

  // マクロ栄養素の配分
  const macros = options.macros || {
    protein: Math.floor(kcalPerMeal * 0.3 / 4), // 30%をタンパク質
    fat: Math.floor(kcalPerMeal * 0.25 / 9), // 25%を脂質
    carbs: Math.floor(kcalPerMeal * 0.45 / 4), // 45%を炭水化物
  };

  const mealTemplates = [
    {
      title: '鶏胸肉のレモンソテー',
      ingredients: [
        { name: '鶏胸肉', amount: 150, unit: 'g' },
        { name: 'レモン', amount: 0.5, unit: '個' },
        { name: 'オリーブオイル', amount: 5, unit: 'ml' },
        { name: 'ブロッコリー', amount: 100, unit: 'g' },
      ],
      steps: [
        '鶏胸肉に塩コショウで下味をつける',
        'フライパンにオリーブオイルを熱し、中火で両面を焼く（各5分）',
        'ブロッコリーを茹でる',
        'レモンを絞って仕上げる',
      ],
      nutrition: {
        kcal: kcalPerMeal,
        protein: macros.protein,
        fat: macros.fat,
        carbs: macros.carbs,
      },
    },
    {
      title: 'サーモンのステーキ with 玄米',
      ingredients: [
        { name: 'サーモン', amount: 120, unit: 'g' },
        { name: '玄米', amount: 100, unit: 'g（炊いたもの）' },
        { name: 'アスパラガス', amount: 5, unit: '本' },
        { name: 'オリーブオイル', amount: 5, unit: 'ml' },
      ],
      steps: [
        'サーモンに塩コショウで下味をつける',
        'フライパンで両面を焼く（各4分）',
        'アスパラガスを茹でる',
        '玄米と一緒に盛り付ける',
      ],
      nutrition: {
        kcal: kcalPerMeal,
        protein: macros.protein,
        fat: macros.fat,
        carbs: macros.carbs,
      },
    },
    {
      title: 'オートミールとベリーのボウル',
      ingredients: [
        { name: 'オートミール', amount: 50, unit: 'g' },
        { name: '無糖アーモンドミルク', amount: 200, unit: 'ml' },
        { name: 'ミックスベリー', amount: 50, unit: 'g' },
        { name: 'ギリシャヨーグルト', amount: 50, unit: 'g' },
      ],
      steps: [
        'オートミールとアーモンドミルクを混ぜる',
        '電子レンジで2分加熱',
        'ベリーとヨーグルトをトッピング',
      ],
      nutrition: {
        kcal: kcalPerMeal,
        protein: macros.protein,
        fat: macros.fat,
        carbs: macros.carbs,
      },
    },
  ];

  // アレルギー・嫌いな食材のフィルタリング
  const filteredTemplates = mealTemplates.filter((template) => {
    if (options.allergies) {
      const hasAllergen = template.ingredients.some((ing) =>
        options.allergies!.some((allergy) =>
          ing.name.toLowerCase().includes(allergy.toLowerCase())
        )
      );
      if (hasAllergen) return false;
    }
    if (options.dislikes) {
      const hasDislike = template.ingredients.some((ing) =>
        options.dislikes!.some((dislike) =>
          ing.name.toLowerCase().includes(dislike.toLowerCase())
        )
      );
      if (hasDislike) return false;
    }
    return true;
  });

  // 指定された数だけレシピを返す
  return filteredTemplates.slice(0, count).map((template) => ({
    title: template.title,
    ingredients: template.ingredients,
    steps: template.steps,
    nutrition: template.nutrition,
  }));
}

