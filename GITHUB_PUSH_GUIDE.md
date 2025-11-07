# GitHubへのプッシュ手順

このガイドでは、プロジェクトをGitHubリポジトリ `https://github.com/TAKAMONTA/ai-diet.git` にプッシュする手順を説明します。

## 前提条件

- Gitがインストールされていること
- GitHubアカウントを持っていること
- リポジトリへのアクセス権限があること

## 手順

### 1. Gitリポジトリの初期化（初回のみ）

プロジェクトディレクトリで以下のコマンドを実行：

```bash
cd C:\Users\tnaka\ai-diet
git init
```

### 2. リモートリポジトリの追加

```bash
git remote add origin https://github.com/TAKAMONTA/ai-diet.git
```

既にリモートが設定されている場合は、確認・更新：

```bash
# 現在のリモートを確認
git remote -v

# 必要に応じて更新
git remote set-url origin https://github.com/TAKAMONTA/ai-diet.git
```

### 3. 変更をステージング

すべての変更をステージングエリアに追加：

```bash
git add .
```

特定のファイルのみ追加する場合：

```bash
git add src/
git add package.json
git add README.md
# など
```

### 4. コミット

変更をコミット：

```bash
git commit -m "Initial commit: AIフィットネス＆ダイエットサポートアプリ

- PRD v1.0に基づく実装完了
- 週間カレンダー機能追加
- 進捗管理機能（画像・体重記録）追加
- サブスクリプション機能実装
- 型定義とAPI実装完了"
```

### 5. ブランチの確認・作成

```bash
# 現在のブランチを確認
git branch

# メインブランチが存在しない場合は作成
git branch -M main
```

### 6. GitHubにプッシュ

初回プッシュ：

```bash
git push -u origin main
```

2回目以降：

```bash
git push
```

### 7. 認証

初回プッシュ時に認証が求められる場合：

- **Personal Access Token (PAT)** を使用することを推奨
- GitHub Settings > Developer settings > Personal access tokens > Tokens (classic) でトークンを作成
- `repo` スコープを選択
- パスワードの代わりにトークンを使用

## トラブルシューティング

### エラー: "remote origin already exists"

```bash
# 既存のリモートを削除
git remote remove origin

# 再度追加
git remote add origin https://github.com/TAKAMONTA/ai-diet.git
```

### エラー: "failed to push some refs"

リモートに既にコミットがある場合：

```bash
# リモートの変更を取得
git pull origin main --allow-unrelated-histories

# コンフリクトを解決後、再度プッシュ
git push -u origin main
```

### 認証エラー

```bash
# Git Credential Managerを使用
git config --global credential.helper manager-core

# または、PATを使用してURLに含める（非推奨）
git remote set-url origin https://YOUR_TOKEN@github.com/TAKAMONTA/ai-diet.git
```

## 推奨される.gitignore設定

`.gitignore`ファイルは既に設定済みですが、確認してください：

- `node_modules/`
- `.env*` ファイル
- `.next/`
- その他のビルド成果物

## 次のステップ

プッシュ後：

1. GitHubリポジトリでコードを確認
2. Vercelなどのホスティングサービスに接続
3. 環境変数を設定
4. デプロイ

## 参考リンク

- [Git公式ドキュメント](https://git-scm.com/doc)
- [GitHub Docs](https://docs.github.com/)
- [Personal Access Token作成](https://github.com/settings/tokens)

