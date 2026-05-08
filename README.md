# Build with AI — 課程範例專案

這是一個 AI 課程的範例專案，提供預設的 **Agent Skills** 與一個 **車輛管理前端 MVP**，供學員練習如何與 AI 協作開發。

課程講義：[deanlin.net/course/wiwynn](https://deanlin.net/course/wiwynn)

## 專案簡介

本 repo 由兩個獨立的子專案組成，互不依賴：

| 子專案 | 路徑 | 用途 |
|---|---|---|
| Agent Skills 練習場 | `src/skills/` | Node.js (ESM, Node ≥ 20) 沙箱，內含小型範例模組（`echo`）與對應 Jest 測試，作為 Skill 練習的起點 |
| 車輛管理前端 MVP | `frontend/` | React 19 + TypeScript + Vite + Tailwind + shadcn/ui，搭配 MSW 模擬後端的完整前端應用 |

另外搭配兩套協作機制：

- **`.agents/skills/`** — 預設 Agent Skills 的單一來源；其他 AI 工具設定目錄（`.claude/`、`.codex/`、`.cursor/` 等）皆為指向此處的 symlink。
- **`openspec/`** — Spec-driven 變更管理，已收錄 `auth`、`dashboard`、`vehicle-management`、`employee-management`、`mock-api` 五項 capability 規格。

## 內建 Skills

| Skill | 說明 |
|-------|------|
| `git-smart-commit` | 將雜亂的 git 變更依功能邏輯自動拆分成多個有意義的 conventional commit |
| `git-pr-description` | 根據 branch 差異自動產生 Pull Request 的 Title 與 Description |
| `git-branch-name` | 根據變更內容，設計符合 kebab-case 命名規則的 feature branch |
| `gen-test-cases` | 根據選取的程式碼或功能範圍，自動產生測試案例與對應測試程式 |
| `openspec-explore` / `propose` / `apply-change` / `archive-change` | OpenSpec 變更管理流程 |

## 啟動方式

### 1. 安裝 Claude Code

至 [claude.ai/code](https://claude.ai/code) 安裝後，於專案根目錄啟動：

```bash
claude
```

輸入 `/` 即可看到可用的 Skills 清單。

### 2. Agent Skills 練習場（根層）

```bash
npm install        # 第一次需要
npm run lint       # ESLint
npm test           # Jest（透過 --experimental-vm-modules 跑 ESM）
npm run test:watch # 監看模式

# 跑單一測試檔
npx jest src/skills/__tests__/echo.test.js
```

### 3. 車輛管理前端 MVP

```bash
cd frontend
npm install                # 第一次需要
npm run dev                # http://localhost:5173，MSW 自動啟動
```

DevTools console 出現 `[MSW] Mocking enabled.` 即代表 mock API 啟動成功。

預設帳號：

| 角色 | 帳號 | 密碼 | 可存取頁面 |
|---|---|---|---|
| 管理者 | `admin` | 任意非空 | 儀表板 / 車輛管理 / 員工管理 |
| 一般使用者 | 任意非空（非 `admin`） | 任意非空 | 儀表板 / 車輛管理 |

其他指令：

```bash
npm run build      # 產出 dist/（不含 MSW，會打到真實網路）
npm run preview    # 預覽 build 結果（不含 MSW）
npm run lint       # ESLint
```

詳細功能與目錄結構見 [frontend/README.md](frontend/README.md)。

### 4. Pre-commit hook

`npm install` 完成後 husky 會自動安裝 hook。每次 `git commit` 前會在根層**並行**執行 `npm run lint` 與 `npm test`，兩者皆通過才會放行（frontend 的 lint 不在此 hook 中，需自行執行）。

## 自訂 Skills

每個 Skill 的核心是 `.agents/skills/<skill-name>/SKILL.md`，描述該 Skill 的運作流程與規則。你可以：

- 直接修改現有 Skill 的行為
- 新增自己的 Skill 目錄與 `SKILL.md`
- 將 Skill 邏輯移植到其他 AI Agent 平台（`.claude/`、`.cursor/` 等目錄皆 symlink 至 `.agents/`，編輯一處即可同步）
