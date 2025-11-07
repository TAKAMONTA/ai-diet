
import { SubscriptionPlan } from '@/types/subscription';

export const SUBSCRIPTION_PLANS: Record<string, SubscriptionPlan> = {
  free: {
    id: 'free',
    name: 'フリープラン',
    price: 0,
    currency: 'jpy',
    interval: 'month',
    features: [
      '基本的なトレーニングメニュー生成',
      '月3回までのメニュー生成',
      '体重記録（30日間）',
      '画像アップロード（月3枚）',
      'AI画像生成（月1回）',
      '広告あり',
    ],
    limits: {
      menuGenerations: 3,
      imageUploads: 3,
      aiImageGenerations: 1,
      historyRetention: 30,
      recipePerDay: 2,
      csvExport: false,
      noAds: false,
    },
  },
  supporter: {
    id: 'supporter',
    name: '開発者を応援プラン',
    price: 100,
    currency: 'jpy',
    interval: 'month',
    features: [
      '開発者を応援できる',
      '生成/月 8回',
      '履歴保存 4件',
      'レシピ/日 2件',
      '画像アップロード（月10枚）',
      'AI画像生成（月5回）',
      '応援者バッジ表示',
      '広告あり',
    ],
    limits: {
      menuGenerations: 8,
      imageUploads: 10,
      aiImageGenerations: 5,
      historyRetention: 90,
      recipePerDay: 2,
      csvExport: false,
      noAds: false,
    },
  },
  premium: {
    id: 'premium',
    name: '本気プラン',
    price: 500,
    currency: 'jpy',
    interval: 'month',
    features: [
      '生成無制限',
      '詳細栄養情報',
      'レシピ/日 5件',
      '広告なし',
      'CSVエクスポート',
      '履歴保存無制限',
    ],
    limits: {
      menuGenerations: -1,
      imageUploads: -1,
      aiImageGenerations: -1,
      historyRetention: -1,
      recipePerDay: 5,
      csvExport: true,
      noAds: true,
    },
  },
};

export function getPlanById(planId: string): SubscriptionPlan {
  return SUBSCRIPTION_PLANS[planId] || SUBSCRIPTION_PLANS.free;
}
