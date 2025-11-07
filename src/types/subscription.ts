
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    menuGenerations: number; // -1 for unlimited
    imageUploads: number; // -1 for unlimited
    aiImageGenerations: number; // -1 for unlimited
    historyRetention: number; // days, -1 for unlimited
    recipePerDay?: number; // PRD: 開発者を応援=2件, 本気=5件
    csvExport?: boolean; // PRD: 本気プランのみ
    noAds?: boolean; // PRD: 開発者を応援以上
  };
}

export interface UserSubscription {
  plan: 'free' | 'supporter' | 'premium';
  status: 'active' | 'canceled' | 'expired';
  currentPeriodEnd?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

export interface UsageStats {
  menuGenerations: number;
  imageUploads: number;
  aiImageGenerations: number;
  lastReset: string;
}
