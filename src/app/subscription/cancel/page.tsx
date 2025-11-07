
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SubscriptionCancelPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900">
            <XCircle className="h-10 w-10 text-orange-600 dark:text-orange-400" />
          </div>
          <CardTitle className="text-2xl">決済がキャンセルされました</CardTitle>
          <CardDescription>
            プレミアムプランへのアップグレードはキャンセルされました
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              決済をキャンセルしました。フリープランで引き続きご利用いただけます。
            </p>
            <p className="text-sm text-muted-foreground">
              プレミアムプランにご興味がある場合は、いつでもアップグレードできます。
            </p>
          </div>
          <div className="space-y-2">
            <Button 
              onClick={() => router.push('/subscription')} 
              className="w-full"
              size="lg"
            >
              プラン一覧に戻る
            </Button>
            <Button 
              onClick={() => router.push('/')} 
              variant="outline"
              className="w-full"
              size="lg"
            >
              ホームに戻る
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
