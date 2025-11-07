
'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Heart, Loader2 } from 'lucide-react';
import { SubscriptionPlan } from '@/types/subscription';

interface PricingCardProps {
  plan: SubscriptionPlan;
  currentPlan: string;
  onSelect: (planId: string) => void;
  loading?: boolean;
}

export default function PricingCard({ plan, currentPlan, onSelect, loading }: PricingCardProps) {
  const isCurrentPlan = currentPlan === plan.id;
  const isPremium = plan.id === 'premium';
  const isSupporter = plan.id === 'supporter';

  return (
    <Card className={`relative ${isPremium ? 'border-primary shadow-lg' : ''} ${isSupporter ? 'border-pink-500/50' : ''}`}>
      {isPremium && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground">
            <Crown className="h-3 w-3 mr-1" />
            おすすめ
          </Badge>
        </div>
      )}
      {isSupporter && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-pink-500 text-white">
            <Heart className="h-3 w-3 mr-1" />
            応援
          </Badge>
        </div>
      )}
      <CardHeader>
        <CardTitle className="text-2xl">{plan.name}</CardTitle>
        <CardDescription>
          <span className="text-3xl font-bold text-foreground">
            ¥{plan.price.toLocaleString()}
          </span>
          <span className="text-muted-foreground">/{plan.interval === 'month' ? '月' : '年'}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className={`h-5 w-5 shrink-0 mt-0.5 ${isSupporter ? 'text-pink-500' : 'text-primary'}`} />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button
          onClick={() => onSelect(plan.id)}
          disabled={isCurrentPlan || loading}
          className="w-full"
          variant={isPremium ? 'default' : isSupporter ? 'outline' : 'outline'}
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              処理中...
            </>
          ) : isCurrentPlan ? (
            '現在のプラン'
          ) : (
            plan.id === 'free' ? 'フリープラン' : plan.id === 'supporter' ? '開発者を応援する' : 'プレミアムにアップグレード'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
