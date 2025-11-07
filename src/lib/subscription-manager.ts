
import { UserSubscription, UsageStats } from '@/types/subscription';
import { SUBSCRIPTION_PLANS } from './subscription-plans';

const SUBSCRIPTION_KEY = 'userSubscription';
const USAGE_KEY = 'usageStats';

type UsageFeature = 'menuGenerations' | 'imageUploads' | 'aiImageGenerations';

export class SubscriptionManager {
  static getSubscription(): UserSubscription {
    if (typeof window === 'undefined') {
      return { plan: 'free', status: 'active' };
    }

    const stored = localStorage.getItem(SUBSCRIPTION_KEY);
    if (!stored) {
      const defaultSub: UserSubscription = { plan: 'free', status: 'active' };
      this.saveSubscription(defaultSub);
      return defaultSub;
    }

    return JSON.parse(stored);
  }

  static saveSubscription(subscription: UserSubscription): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(subscription));
  }

  static getUsage(): UsageStats {
    if (typeof window === 'undefined') {
      return {
        menuGenerations: 0,
        imageUploads: 0,
        aiImageGenerations: 0,
        lastReset: new Date().toISOString(),
      };
    }

    const stored = localStorage.getItem(USAGE_KEY);
    if (!stored) {
      const defaultUsage: UsageStats = {
        menuGenerations: 0,
        imageUploads: 0,
        aiImageGenerations: 0,
        lastReset: new Date().toISOString(),
      };
      this.saveUsage(defaultUsage);
      return defaultUsage;
    }

    const usage = JSON.parse(stored);
    
    const lastReset = new Date(usage.lastReset);
    const now = new Date();
    const daysSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));

    if (daysSinceReset >= 30) {
      const resetUsage: UsageStats = {
        menuGenerations: 0,
        imageUploads: 0,
        aiImageGenerations: 0,
        lastReset: now.toISOString(),
      };
      this.saveUsage(resetUsage);
      return resetUsage;
    }

    return usage;
  }

  static saveUsage(usage: UsageStats): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
  }

  static canUseFeature(feature: UsageFeature): boolean {
    const subscription = this.getSubscription();
    const usage = this.getUsage();
    const plan = SUBSCRIPTION_PLANS[subscription.plan];

    const limit = plan.limits[feature];

    if (limit === -1) return true;

    return usage[feature] < limit;
  }

  static incrementUsage(feature: UsageFeature): void {
    const usage = this.getUsage();
    usage[feature]++;
    this.saveUsage(usage);
  }

  static getRemainingUsage(feature: UsageFeature): number {
    const subscription = this.getSubscription();
    const usage = this.getUsage();
    const plan = SUBSCRIPTION_PLANS[subscription.plan];

    const limit = plan.limits[feature];

    if (limit === -1) return -1;

    return Math.max(0, limit - usage[feature]);
  }

  static upgradeToSupporter(stripeCustomerId: string, stripeSubscriptionId: string): void {
    const subscription: UserSubscription = {
      plan: 'supporter',
      status: 'active',
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      stripeCustomerId,
      stripeSubscriptionId,
    };
    this.saveSubscription(subscription);
  }

  static upgradeToPremium(stripeCustomerId: string, stripeSubscriptionId: string): void {
    const subscription: UserSubscription = {
      plan: 'premium',
      status: 'active',
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      stripeCustomerId,
      stripeSubscriptionId,
    };
    this.saveSubscription(subscription);
  }

  static cancelSubscription(): void {
    const subscription = this.getSubscription();
    subscription.status = 'canceled';
    this.saveSubscription(subscription);
  }
}
