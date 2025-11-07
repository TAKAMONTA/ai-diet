
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2, Eye, Calendar, Image as ImageIcon, Heart, Copy, Tag, Search, Star } from 'lucide-react';
import { toast } from 'sonner';
import { HistoryItem, Plan, Recipe } from '@/types/fitness';

interface HistoryListProps {
  onSelectHistory: (menu: Plan, recipes: Recipe[]) => void;
}

export default function HistoryList({ onSelectHistory }: HistoryListProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [editingTags, setEditingTags] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const stored = localStorage.getItem('fitnessHistory');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setHistory(parsed);
      } catch (e) {
        console.error('Failed to parse history:', e);
        setHistory([]);
      }
    }
  };

  const deleteHistory = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    setHistory(updated);
    localStorage.setItem('fitnessHistory', JSON.stringify(updated));
    toast.success('履歴を削除しました');
  };

  const toggleFavorite = (id: string) => {
    const updated = history.map((item) =>
      item.id === id ? { ...item, favorite: !item.favorite } : item
    );
    setHistory(updated);
    localStorage.setItem('fitnessHistory', JSON.stringify(updated));
    toast.success(updated.find((i) => i.id === id)?.favorite ? 'お気に入りに追加しました' : 'お気に入りを解除しました');
  };

  const duplicateHistory = (item: HistoryItem) => {
    const newItem: HistoryItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      favorite: false,
    };
    const updated = [newItem, ...history];
    setHistory(updated);
    localStorage.setItem('fitnessHistory', JSON.stringify(updated));
    toast.success('履歴を複製しました');
  };

  const updateTags = (id: string) => {
    const tags = tagInput.split(',').map((t) => t.trim()).filter((t) => t.length > 0);
    const updated = history.map((item) =>
      item.id === id ? { ...item, tags } : item
    );
    setHistory(updated);
    localStorage.setItem('fitnessHistory', JSON.stringify(updated));
    setEditingTags(null);
    setTagInput('');
    toast.success('タグを更新しました');
  };

  const filteredHistory = history.filter((item) => {
    if (showFavoritesOnly && !item.favorite) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        item.plan?.type?.toLowerCase().includes(query) ||
        item.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
        item.createdAt?.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }
    return true;
  });

  const getGoalLabel = (type?: string) => {
    const labels: Record<string, string> = {
      diet: 'ダイエット',
      muscle: '筋力アップ',
      health: '健康維持',
      tone: 'ボディメイク',
      gym: 'ジム',
    };
    return labels[type || ''] || type || '不明';
  };

  if (history.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>まだ履歴がありません</p>
          <p className="text-sm mt-2">メニューを生成すると、ここに履歴が表示されます</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>生成履歴</CardTitle>
          <CardDescription>過去に生成したメニューを確認・再利用できます</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="検索（タイプ、タグ、日付）"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant={showFavoritesOnly ? 'default' : 'outline'}
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            >
              <Star className="h-4 w-4 mr-2" />
              お気に入りのみ
            </Button>
          </div>
        </CardContent>
      </Card>

      {filteredHistory.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>該当する履歴がありません</p>
          </CardContent>
        </Card>
      ) : (
        filteredHistory.map((item) => (
          <Card key={item.id} className={item.favorite ? 'border-primary' : ''}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4 flex-1">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {item.favorite && (
                        <Badge variant="default" className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-current" />
                          お気に入り
                        </Badge>
                      )}
                      <Badge variant="outline">{getGoalLabel(item.plan?.type)}</Badge>
                      {item.plan && (
                        <Badge variant="secondary">
                          {item.plan.days.length}日分
                        </Badge>
                      )}
                      {item.tags && item.tags.length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {item.tags.map((tag, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              <Tag className="h-3 w-3 mr-1" />
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <span className="text-sm text-muted-foreground">
                        {new Date(item.createdAt).toLocaleDateString('ja-JP', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    {item.plan && (
                      <div className="text-sm text-muted-foreground">
                        週開始: {new Date(item.plan.weekStartISO).toLocaleDateString('ja-JP')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant={item.favorite ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleFavorite(item.id)}
                  >
                    <Heart className={`h-4 w-4 ${item.favorite ? 'fill-current' : ''}`} />
                  </Button>
                  <Dialog open={editingTags === item.id} onOpenChange={(open) => {
                    if (!open) {
                      setEditingTags(null);
                      setTagInput('');
                    } else {
                      setEditingTags(item.id);
                      setTagInput(item.tags?.join(', ') || '');
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Tag className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>タグを編集</DialogTitle>
                        <DialogDescription>カンマ区切りで複数のタグを入力できます</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>タグ</Label>
                          <Input
                            placeholder="例: 初心者, 上半身, ダイエット"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={() => updateTags(item.id)}>保存</Button>
                          <Button variant="outline" onClick={() => {
                            setEditingTags(null);
                            setTagInput('');
                          }}>
                            キャンセル
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (item.plan && item.recipes) {
                        onSelectHistory(item.plan, item.recipes);
                      } else {
                        toast.error('メニューデータが見つかりません');
                      }
                    }}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => duplicateHistory(item)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteHistory(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
