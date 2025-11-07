
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import PricingCard from '@/components/subscription/PricingCard';
import UsageIndicator from '@/components/subscription/UsageIndicator';
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-plans';
import { SubscriptionManager } from '@/lib/subscription-manager';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import { ArrowLeft, Dumbbell } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SubscriptionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const subscription = SubscriptionManager.getSubscription();

  const handleSelectPlan = async (planId: string) => {
    if (planId === 'free') {
      toast.info('フリープランは無料でご利用いただけます');
      return;
    }

    if (planId === 'supporter' || planId === 'premium') {
      setLoading(true);
      try {
        const result = await api.post<{ sessionId: string; url: string }>('/stripe/checkout', {
          planId: planId,
        });

        if (result.url) {
          window.location.href = result.url;
        }
      } catch (error: any) {
        toast.error(error?.message || '決済ページへの遷移に失敗しました');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Dumbbell className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">プラン選択</h1>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold">あなたに最適なプランを選択</h2>
            <p className="text-xl text-muted-foreground">
              フィットネス目標を達成するための最適なプランをお選びください
            </p>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <div className="grid md:grid-cols-3 gap-6">
                <PricingCard
                  plan={SUBSCRIPTION_PLANS.free}
                  currentPlan={subscription.plan}
                  onSelect={handleSelectPlan}
                  loading={loading}
                />
                <PricingCard
                  plan={SUBSCRIPTION_PLANS.supporter}
                  currentPlan={subscription.plan}
                  onSelect={handleSelectPlan}
                  loading={loading}
                />
                <PricingCard
                  plan={SUBSCRIPTION_PLANS.premium}
                  currentPlan={subscription.plan}
                  onSelect={handleSelectPlan}
                  loading={loading}
                />
              </div>
            </div>

            <div>
              <UsageIndicator />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>よくある質問</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">プランはいつでも変更できますか？</h4>
                <p className="text-sm text-muted-foreground">
                  はい、いつでもプランの変更が可能です。プレミアムプランへのアップグレードは即座に反映されます。
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">開発者を応援プランとは？</h4>
                <p className="text-sm text-muted-foreground">
                  月100円で開発者を応援しながら、フリープランより多くの機能をご利用いただけるプランです。応援者バッジが表示されます。
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">支払い方法は何がありますか？</h4>
                <p className="text-sm text-muted-foreground">
                  クレジットカード（Visa、Mastercard、American Express、JCB）でのお支払いが可能です。
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">解約はいつでもできますか？</h4>
                <p className="text-sm text-muted-foreground">
                  はい、いつでも解約可能です。解約後も契約期間終了まではプラン機能をご利用いただけます。
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
