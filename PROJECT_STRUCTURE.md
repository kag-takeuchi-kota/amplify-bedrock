# プロジェクトディレクトリ構成

このプロジェクトはターボレポ（Turborepo）と pnpm-workspaceを使用したモノレポ構成です。

## 全体構造

```
amplify-bedrock/
├── apps/               # 本体アプリケーション
├── packages/           # 共有パッケージ
├── scripts/            # ユーティリティスクリプト
├── tmp/                # 一時ファイル
├── amplify.yml         # AWS Amplify 設定
├── biome.json          # Biome フォーマッタ設定
├── turbo.json          # Turborepo 設定
├── pnpm-workspace.yaml # pnpm ワークスペース設定
├── pnpm-lock.yaml      # 依存関係ロック
└── package.json        # ルート package.json
```

## アプリケーション (`apps/`)

### web
Vite + React + TanStack Router を使用したフロントエンドアプリケーション

**主な機能:**
- ユーザー認証（ログイン/サインアップ）
- チャット機能
- エラーハンドリング
- UI コンポーネント統合

**ディレクトリ:**
```
apps/web/
├── src/
│   ├── main.tsx        # エントリーポイント
│   ├── routeTree.gen.ts # TanStack Router 自動生成ファイル
│   ├── routes/         # ルート定義（__root.tsx, index.tsx等）
│   ├── features/       # 機能ごとのモジュール
│   │   ├── auth/       # 認証機能
│   │   └── chat/       # チャット機能
│   ├── core/           # コア機能
│   │   └── error/      # エラーハンドリング
│   └── hooks/          # カスタム React フック
├── vite.config.ts      # Vite 設定
└── tsconfig*.json      # TypeScript 設定
```

### agent
Mastra フレームワークを使用した AI エージェント

**主な機能:**
- AWS Bedrock との統合
- AI エージェント定義
- ルートエージェント実装

**ディレクトリ:**
```
apps/agent/
├── src/
│   └── mastra/
│       ├── index.ts           # エントリーポイント
│       └── agents/
│           └── root-agent.ts  # ルートエージェント定義
├── Dockerfile
├── tsdown.config.ts
└── package.json
```

## 共有パッケージ (`packages/`)

### adapter
AWS Amplify 連携アダプター

**主な機能:**
- Amplify との認証統合
- バックエンド通信の抽象化
- エージェント連携

**構成:**
```
packages/adapter/
├── src/
│   ├── index.ts  # 公開インターフェース
│   ├── auth.ts   # 認証関連
│   └── agent.ts  # エージェント関連
└── dist/         # ビルド出力
```

### infra
AWS インフラストラクチャコード

**主な機能:**
- Amplify バックエンド定義
- 認証リソース設定
- カスタム Bedrock エージェントコア

**ディレクトリ:**
```
packages/infra/
├── amplify/
│   ├── backend.ts              # バックエンド定義
│   ├── auth/
│   │   └── resource.ts         # 認証リソース
│   └── custom/
│       └── agentcore/
│           └── resource.ts     # Bedrock エージェントコア
├── amplify_outputs.json        # Amplify 出力ファイル
└── package.json
```

### ui
共有 UI コンポーネントライブラリ

**主な機能:**
- Shadcn UI ベースのコンポーネント
- Tailwind CSS スタイリング
- Vite でのコンポーネント開発

**ディレクトリ:**
```
packages/ui/
├── src/
│   ├── components/
│   │   └── ui/               # UI コンポーネント
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── dialog.tsx
│   │       ├── card.tsx
│   │       └── ... その他多数
│   ├── hooks/                # UI フック
│   │   └── use-mobile.ts
│   ├── lib/
│   │   └── utils.ts          # ユーティリティ関数
│   ├── index.ts              # 公開インターフェース
│   └── theme.css
└── vite.config.ts
```

### typescript-config
TypeScript 設定の共有

**構成:**
```
packages/typescript-config/
├── base.json     # 基本設定
├── frontend.json # フロントエンド用設定
└── package.json
```

## スクリプト (`scripts/`)

- `create-package` - 新しいパッケージの作成スクリプト
- `reinstall-deps` - 依存関係の再インストール

## ルートレベルの重要ファイル

| ファイル | 用途 |
|---------|------|
| `turbo.json` | Turborepo のタスク設定（build, dev, lint, check-types） |
| `pnpm-workspace.yaml` | pnpm ワークスペース設定と推奨カタログ |
| `package.json` | ルート package.json と便利コマンド |
| `biome.json` | コード フォーマッタ・リンター設定 |
| `amplify.yml` | AWS Amplify デプロイ設定 |
| `.env` | 環境変数 |

## ワークスペースコマンド

```bash
# 全体ビルド
pnpm build

# 全体開発モード
pnpm dev

# 特定のパッケージで作業
pnpm ui <command>      # UI パッケージ
pnpm agent <command>   # Agent アプリ
pnpm web <command>     # Web アプリ
pnpm infra <command>   # Infra パッケージ
pnpm adapter <command> # Adapter パッケージ

# コード品質
pnpm lint       # Biome リント
pnpm format     # コードフォーマット
pnpm check-types # TypeScript 型チェック
```

## 技術スタック概要

| 層 | 技術 |
|----|------|
| **フロントエンド** | React 19 + Vite + TanStack Router |
| **UI コンポーネント** | Shadcn UI + Tailwind CSS 4 |
| **AI/エージェント** | Mastra + AWS Bedrock |
| **バックエンド** | AWS Amplify |
| **認証** | AWS Cognito (via Amplify) |
| **パッケージ管理** | pnpm + Turborepo |
| **言語/フレームワーク** | TypeScript + React |
| **ビルドツール** | Vite + Biome |

## 依存関係の方向

```
web/
  ├── @repo/ui         (UI コンポーネント)
  ├── @repo/adapter    (AWS Amplify 連携)
  └── @copilotkit/*    (CopilotKit)

agent/
  ├── @repo/ui
  ├── @ag-ui/*         (AG UI ライブラリ)
  └── @ai-sdk/*        (AI SDK - Bedrock)

adapter/
  └── @repo/infra      (Amplify 出力)

infra/
  └── (独立した AWS 設定定義)

ui/
  └── (依存なし、共有ライブラリ)
```

## 開発フロー

1. **UI コンポーネント開発** → `packages/ui`
2. **アダプター開発** → `packages/adapter`（infra 依存）
3. **アプリケーション開発** → `apps/web`, `apps/agent`（UI と adapter に依存）
4. **インフラ更新** → `packages/infra`（変更後は adapter が自動認識）
