# PRD実装状況 v1.0

## 実装完了項目

### 1. 型定義 ✅
- `src/types/fitness.ts` - PRDに基づく完全な型定義
  - `Plan`, `DayPlan`, `PlanItem`
  - `Recipe`, `Meal`, `RecipeIngredient`, `Nutrition`
  - `Profile`, `Goal`, `HistoryItem`
  - `PlanGenerationOptions`, `RecipeGenerationOptions`

### 2. サブスクリプションプラン ✅
- `src/lib/subscription-plans.ts` - PRD仕様に更新
  - **開発者を応援プラン**: ¥100/月（生成/月 8回、履歴保存 4件、レシピ/日 2件）
  - **本気プラン**: ¥500/月（生成無制限、詳細栄養、レシピ/日 5件、広告なし、CSVエクスポート）
- `src/types/subscription.ts` - 型定義を拡張（recipePerDay, csvExport, noAds）

### 3. 目標設定フォーム ✅
- `src/components/fitness/GoalSetting.tsx` - 新規作成
  - 目標タイプ選択（ダイエット/筋力/健康維持/ボディメイク）
  - 目標と期限設定
  - カロリー目標
  - 活動レベル選択
  - トレーニング設定（週回数、1回あたりの時間）
  - 優先部位選択（複数選択可）
  - 利用可能器具入力

### 4. 週間カレンダーコンポーネント ✅
- `src/components/fitness/WeeklyCalendar.tsx` - 新規作成
  - 1週間分のカード型ビュー
  - 日別詳細表示（種目、セット、レップ、RPE、休憩、所要時間、器具）
  - 編集機能（モーダルダイアログ）
  - 再生成ボタン
  - PRD仕様の表示形式に準拠

### 5. AIメニュー生成API ✅
- `src/app/next_api/plans/generate/route.ts` - 新規作成
  - PRDに基づくバリデーション/ルール実装
  - ルールベース生成（LLM統合準備完了）
  - 活動レベルに基づく強度設定
  - 週合計セット数の上限管理
  - 休憩時間の適切な設定

### 6. レシピ提案コンポーネント ✅
- `src/components/fitness/RecipeDisplay.tsx` - PRDスキーマ準拠に更新
  - フィルタ機能（カロリー、タンパク質、調理時間）
  - 日付選択
  - PRDスキーマに準拠した表示（材料、手順、栄養情報）
  - 栄養成分のPFC表示

### 7. レシピ生成API ✅
- `src/app/next_api/recipes/suggest/route.ts` - 新規作成
  - カロリー目標に基づくレシピ生成
  - マクロ栄養素の配分
  - アレルギー・嫌いな食材のフィルタリング

### 8. 履歴管理 ✅
- `src/components/fitness/HistoryList.tsx` - PRD仕様に更新
  - お気に入り機能
  - タグ付け機能（編集ダイアログ）
  - 複製機能
  - 検索機能（タイプ、タグ、日付）
  - お気に入りのみ表示フィルタ

### 9. コンポーネント統合 ✅
- `src/components/fitness/MenuDisplay.tsx` - WeeklyCalendarに統合
- `src/components/fitness/HomeContent.tsx` - 新しい型に対応

## 後方互換性

既存のUserInfoFormは古い形式のメニューを生成しますが、MenuDisplayが自動的に新しい形式に変換するため、既存の機能は引き続き動作します。

## 次のステップ（推奨）

1. **LLM統合**: `src/app/next_api/plans/generate/route.ts` の `generatePlan` 関数を実際のLLM（OpenAI/Claude）と統合
2. **UserInfoForm更新**: GoalSettingコンポーネントを統合し、新しいAPIを使用するように更新
3. **データベース統合**: 現在はlocalStorageを使用していますが、Firestore/Supabaseへの移行を検討
4. **画像共有機能**: 週間カレンダーの画像書き出し機能（SNS用）
5. **進捗ダッシュボード**: 目標達成の進捗を可視化

## 技術スタック

- **フレームワーク**: Next.js 15 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS v4
- **UIコンポーネント**: shadcn/ui
- **日付処理**: date-fns
- **状態管理**: React Hooks (useState)

## 注意事項

- 現在の実装はルールベースの生成を使用しています。実際のLLM統合が必要です。
- データはlocalStorageに保存されています。本番環境ではデータベースへの移行を推奨します。
- 画像アップロード機能は既存のZoer AI統合を使用しています。

