
# フィットネス＆ダイエットサポート

AIを活用したパーソナライズされたトレーニングメニューとレシピ提案アプリケーション

## 主な機能

### 🏋️ トレーニングメニュー生成
- 身長、体重、年齢、性別に基づいたパーソナライズされたメニュー
- 目標別（ダイエット、筋力アップ、健康維持、ボディメイク）のプラン
- 1週間分の詳細なトレーニングスケジュール
- 健康状態を考慮した安全なメニュー提案

### 🍽️ 栄養レシピ提案
- 目標に合わせた栄養バランスの取れたレシピ
- カロリー、タンパク質、炭水化物、脂質の詳細表示
- 朝食、昼食、夕食の3食分のレシピ
- 材料と調理手順の詳細説明

### 📊 進捗管理
- **進捗カレンダー**: 日付ごとに画像と体重を記録、視覚的に体の変化を確認
- 体重記録と折れ線グラフ表示
- 体型画像のアップロードと履歴管理
- BMI計算と健康状態の可視化
- メニュー生成履歴の保存・お気に入り・タグ付け・複製機能

### 💎 プレミアム機能
- **フリープラン**: 月3回のメニュー生成、画像アップロード3枚、AI画像生成1回
- **開発者を応援プラン（¥100/月）**: 生成/月 8回、履歴保存 4件、レシピ/日 2件
- **本気プラン（¥500/月）**: 生成無制限、詳細栄養情報、レシピ/日 5件、広告なし、CSVエクスポート

### 🎨 AI画像生成
- テキストから理想の体型イメージを生成
- 既存画像の変換（Image-to-Image）
- 複数のアスペクト比対応（1:1、16:9、9:16、4:3、3:2）

## 技術スタック

- **フレームワーク**: Next.js 15 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS v4
- **UIコンポーネント**: shadcn/ui
- **アイコン**: lucide-react
- **決済**: Stripe Integration
- **ストレージ**: localStorage（データベース不要）
- **AI機能**: Zoer AI Integration（画像生成、ファイルアップロード）

## セットアップ

### 1. 依存関係のインストール

```bash
pnpm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定してください：

```env
# Stripe設定
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. 開発サーバーの起動

```bash
pnpm dev
```

ブラウザで `http://localhost:3000` を開いてアプリケーションにアクセスできます。

## Stripe Webhook設定

本番環境では、Stripeダッシュボードで以下のWebhook URLを設定してください：

```
https://your-domain.com/next_api/stripe/webhook
```

監視するイベント：
- `checkout.session.completed`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`

## デプロイ

### Vercelへのデプロイ

1. GitHubリポジトリにプッシュ
2. Vercelダッシュボードで新規プロジェクトをインポート
3. 環境変数を設定
4. デプロイ

### 環境変数の設定（本番環境）

Vercelの環境変数設定で以下を追加：
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_APP_URL`（本番ドメイン）

## プロジェクト構造

```
src/
├── app/
│   ├── next_api/          # APIルート
│   │   ├── stripe/        # Stripe決済API
│   │   └── zoer_health/   # ヘルスチェック
│   ├── subscription/      # サブスクリプションページ
│   └── page.tsx           # メインページ
├── components/
│   ├── fitness/           # フィットネス関連コンポーネント
│   ├── subscription/      # サブスクリプション関連コンポーネント
│   └── ui/                # UIコンポーネント（shadcn/ui）
├── lib/
│   ├── subscription-manager.ts  # サブスクリプション管理
│   ├── subscription-plans.ts    # プラン定義
│   └── api-client.ts            # APIクライアント
└── types/
    └── subscription.ts    # 型定義
```

## 主要機能の使い方

### メニュー生成
1. 「情報入力」タブで身体情報を入力
2. 目標を選択（ダイエット、筋力アップなど）
3. 「AIメニューを生成」ボタンをクリック
4. 生成されたメニューとレシピを確認

### 進捗管理
1. 「進捗」タブで体型画像をアップロード
2. 体重を記録
3. グラフで変化を確認

### プレミアムプランへのアップグレード
1. ヘッダーの「プラン」ボタンをクリック
2. プレミアムプランを選択
3. Stripe決済ページで支払い情報を入力
4. 決済完了後、すぐに無制限機能が利用可能

## ライセンス

MIT License

## サポート

問題が発生した場合は、GitHubのIssuesでお知らせください。
