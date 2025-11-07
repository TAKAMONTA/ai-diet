
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Dumbbell, Crown } from 'lucide-react';
import Link from 'next/link';
import HomeContent from '@/components/fitness/HomeContent';

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="relative z-20">
        <header className="border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">フィットネス＆ダイエットサポート</h1>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/subscription">
                <Button variant="outline">
                  <Crown className="h-4 w-4 mr-2" />
                  プラン
                </Button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Card className="max-w-6xl mx-auto bg-background/80 backdrop-blur-xl border-2">
            <CardHeader>
              <CardTitle className="text-3xl">あなた専用のトレーニングプラン</CardTitle>
              <CardDescription>
                体型・健康状態に基づいて、AIがパーソナライズされたメニューとレシピを提案します
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HomeContent />
            </CardContent>
          </Card>
        </main>

        <footer className="border-t mt-12 py-6 text-center text-sm text-muted-foreground bg-background/80 backdrop-blur-xl">
          <p>© 2024 フィットネス＆ダイエットサポート - あなたの健康をサポートします</p>
        </footer>
      </div>
    </div>
  );
}
