## Context

本 repo 是 Node.js skill 練習空間，沒有任何前端設定，需從零建立一個前端 demo。MVP 需求：登入授權、儀表板、車輛 CRUD、員工 CRUD（admin only），全程以 MSW 模擬後端。為了不污染既有 `src/skills/`（Node.js 練習碼），前端會獨立放在 `frontend/` 子目錄，自有 package.json 與工具鏈。

## Goals / Non-Goals

**Goals:**
- 一個能用 `npm run dev` 啟動的最小前端 demo，覆蓋登入 / 儀表板 / CRUD 三類典型企業內部系統樣貌
- 路由 + UI 雙層 role-based 權限守護（防禦性 UI、權威是 route guard）
- MSW 模擬完整後端，無外部依賴即可開發與展示
- 程式量控制在 ~50 個檔案以內（自寫檔 + shadcn primitives）

**Non-Goals:**
- 真實 JWT 簽發 / 解碼 / 過期處理
- 密碼雜湊、refresh token、忘記密碼
- 資料持久化（重啟後 mock DB 重置即可）
- i18n、暗黑模式、RWD 細節調校
- 分頁、伺服器端排序、複雜搜尋
- E2E 測試框架（Cypress / Playwright）
- TanStack Query / Redux / Zustand 等 state 管理庫

## Decisions

### D1：前端放在 `frontend/` 子目錄

**選擇**：在 repo root 新增 `frontend/`，與既有 `src/skills/` 並存。
**Why**：避免污染既有 Node.js 練習碼與工具鏈（ESLint / Husky / Jest 設定都針對 root）。
**Alternatives considered**：
- 直接在 root 改造為 React 專案 → 必須重整既有設定，破壞性大
- 拆到獨立 repo → 違反「練習成果」的就近原則

### D2：技術棧 Vite + React 18 + TypeScript + React Router v6

**Why**：
- Vite 啟動快、shadcn / MSW 文件支援度高
- TS 對 shadcn 元件的型別推導更友善
- React Router v6 的 nested routes + `<Outlet />` 直接對應 `ProtectedRoute → AppLayout → AdminRoute` 三層結構
**Alternatives considered**：Next.js（MVP 不需 SSR，App Router 學習成本反而拖累進度）

### D3：UI 用 shadcn/ui，圖表用 shadcn `chart` + recharts

**Why**：shadcn 是 copy-source 模式，可控、可改、無 runtime overhead；圖表只需 1 張，recharts 是 shadcn `chart` 的官方搭配。
**Alternatives considered**：MUI / Chakra / Ant Design（套件量大，MVP 用不到 80% 元件）

### D4：資料層用 `useState` + 簡單 fetch wrapper，不用 TanStack Query

**Why**：4 個列表頁、約 10 個 mutation。TanStack Query 的 cache/invalidation 在這個量級反而是負擔。每次 mutation 後 `await mutation(); refresh();` 兩行解決。
**Trade-off**：未來若需要樂觀更新、跨頁共享 cache，會需要重構。MVP 階段不需要。

### D5：表單驗證用原生 HTML `required` / `pattern`，不用 Zod / RHF

**Why**：欄位少、驗證簡單。Zod schema + RHF 的程式量比表單本身還大。
**Trade-off**：複雜跨欄位驗證（如「指派員工必須存在」）會綁在後端 mock handler，前端只展示錯誤 toast。MVP 可接受。

### D6：Auth state 不用 React Context，直接讀 localStorage

**Why**：
- `ProtectedRoute` / `AdminRoute` 只在路由切換時讀一次，同步讀 localStorage 是 O(1) 字串查詢，無效能問題
- API client 也是請求發出當下才讀
- Context 的價值在於「跨元件即時更新」，但本系統登入 / 登出時都會 `navigate()`，自然觸發重渲染
**Alternatives considered**：`<AuthProvider>` Context（若未來需要登入後即時刷新 sidebar 名稱顯示，可作為 30 行程式的後續補強）

### D7：MSW 僅 dev 模式啟動

**Why**：preview / build 的目的是驗證打包，不應啟動 mock；真正部署時 mock 會被換成真實 API endpoint。
**How**：`src/main.tsx` 內 `if (import.meta.env.DEV) { ... worker.start() }`。

### D8：Role-based UI 採「route guard 為主、UI 隱藏為輔」雙層守護

**Why**：UI 隱藏可被使用者繞過（手動輸入網址），route guard 是權威；同時 UI 隱藏避免 user 看到自己無權的功能造成困惑。

### D9：MSW handler 拆檔（auth / vehicles / employees / stats）

**Why**：單檔會超過 200 行，依領域分檔好維護。`handlers.ts` 純粹做 spread 匯總。

## Risks / Trade-offs

- **[Risk] MSW 在 production build 不啟動，preview 會打到真實網路** → Mitigation：MVP 階段只用 `dev`；README 註明 preview 僅驗證 build 正確性
- **[Risk] localStorage 可被 XSS 攻擊讀走 token** → Mitigation：MVP 是 mock token 無實際風險；正式版改 httpOnly cookie
- **[Risk] 重複車牌驗證放在 MSW handler，前端首次提交失敗才知道** → Mitigation：可接受，符合一般「樂觀提交 → server 拒絕 → 顯示錯誤」流程
- **[Risk] Mock DB 是模組層級陣列，每次熱重載會重置** → Mitigation：MVP 預期行為，不需處理；要保留可考慮存 sessionStorage
- **[Trade-off] 不用 TanStack Query → 多 tab 編輯資料不同步** → Mitigation：MVP 單使用者場景不需要

## Migration Plan

不適用（新專案）。

## Open Questions

- 是否需在 `frontend/` 內額外設定 ESLint / Vitest？MVP 暫時用 Vite 預設即可，待後續迭代再加。
