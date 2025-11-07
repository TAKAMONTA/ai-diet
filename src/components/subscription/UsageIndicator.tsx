
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { SubscriptionManager } from '@/lib/subscription-manager';
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-plans';
import { Sparkles, Upload, Image as ImageIcon } from 'lucide-react';

export default function UsageIndicator() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const subscription = SubscriptionManager.getSubscription();
  const usage = SubscriptionManager.getUsage();
  const plan = SUBSCRIPTION_PLANS[subscription.plan];

  const getUsagePercentage = (used: number, limit: number) => {
    if (limit === -1) return 0;
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageColorClass = (percentage: number) => {
    if (percentage >= 90) return '[&>div]:bg-red-500';
    if (percentage >= 70) return '[&>div]:bg-yellow-500';
    return '[&>div]:bg-green-500';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>使用状況</CardTitle>
          <Badge variant={subscription.plan === 'premium' ? 'default' : 'secondary'}>
            {plan.name}
          </Badge>
        </div>
        <CardDescription>
          今月の利用状況を確認できます
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>メニュー生成</span>
            </div>
            <span className="font-medium">
              {plan.limits.menuGenerations === -1 
                ? `${usage.menuGenerations}回` 
                : `${usage.menuGenerations} / ${plan.limits.menuGenerations}回`}
            </span>
          </div>
          {plan.limits.menuGenerations !== -1 && (
            <Progress 
              value={getUsagePercentage(usage.menuGenerations, plan.limits.menuGenerations)} 
              className={`h-2 ${getUsageColorClass(getUsagePercentage(usage.menuGenerations, plan.limits.menuGenerations))}`}
            />
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-primary" />
              <span>画像アップロード</span>
            </div>
            <span className="font-medium">
              {plan.limits.imageUploads === -1 
                ? `${usage.imageUploads}枚` 
                : `${usage.imageUploads} / ${plan.limits.imageUploads}枚`}
            </span>
          </div>
          {plan.limits.imageUploads !== -1 && (
            <Progress 
              value={getUsagePercentage(usage.imageUploads, plan.limits.imageUploads)} 
              className={`h-2 ${getUsageColorClass(getUsagePercentage(usage.imageUploads, plan.limits.imageUploads))}`}
            />
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-primary" />
              <span>AI画像生成</span>
            </div>
            <span className="font-medium">
              {plan.limits.aiImageGenerations === -1 
                ? `${usage.aiImageGenerations}回` 
                : `${usage.aiImageGenerations} / ${plan.limits.aiImageGenerations}回`}
            </span>
          </div>
          {plan.limits.aiImageGenerations !== -1 && (
            <Progress 
              value={getUsagePercentage(usage.aiImageGenerations, plan.limits.aiImageGenerations)} 
              className={`h-2 ${getUsageColorClass(getUsagePercentage(usage.aiImageGenerations, plan.limits.aiImageGenerations))}`}
            />
          )}
        </div>

        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            使用状況は毎月1日にリセットされます
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
