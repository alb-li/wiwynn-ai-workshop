# Add Vehicle Management MVP

## Why

目前 repo 是 Node.js skill 練習空間，沒有任何前端介面，無法 demo 實際業務場景。需要一個最小可行的車輛管理系統作為練習成果，涵蓋登入授權、儀表板、CRUD 操作等典型企業內部系統樣貌，同時驗證 React + shadcn/ui + MSW 的前端開發流程。

## What Changes

- 在 `frontend/` 子目錄新增 React 18 + TypeScript + Vite 應用，與現有 `src/skills/` 並存互不影響
- 新增登入頁，使用 MSW 模擬登入 API，回傳 mock token + role（admin / user）並存入 localStorage
- 新增儀表板首頁，顯示 4 張關鍵指標卡（總車輛數、使用中、維修中、總員工數）+ 1 張車輛狀態圖表
- 新增車輛管理頁：列表 / 新增 / 編輯 / 刪除（admin 與 user 皆可存取）
- 新增員工管理頁：列表 / 新增 / 編輯 / 刪除（**僅 admin 可存取**，由 route guard + UI 雙層守護）
- 新增 MSW 模擬後端，僅在 dev 模式啟動，提供 `/api/login`、`/api/vehicles`、`/api/employees`、`/api/stats` 端點
- 採 shadcn/ui (`npx shadcn@latest`) 為 UI 元件庫，圖表用 shadcn `chart` 包裝 recharts

## Capabilities

### New Capabilities
- `auth`: 登入、登出、session 持久化、role-based 路由守護
- `dashboard`: 關鍵指標卡片 + 車輛狀態圖表
- `vehicle-management`: 車輛資料 CRUD（兩種角色皆可）
- `employee-management`: 員工資料 CRUD（僅 admin）
- `mock-api`: MSW 模擬後端，dev 模式啟動，提供登入 / CRUD / 統計端點

### Modified Capabilities
（無，本 repo 目前無既有 spec）

## Impact

- **新增程式碼**：`frontend/` 子目錄整個 React 應用（約 36 個自寫檔 + ~11 個 shadcn primitives）
- **新增依賴**：react、react-dom、react-router-dom、tailwindcss、shadcn/ui CLI、recharts、lucide-react、msw（dev 依賴）
- **不影響**：既有 `src/skills/`、Node.js 練習程式碼、ESLint/Husky/Jest 設定
- **建置 / 部署**：`frontend/` 自有 `npm run dev` / `build` / `preview`，與根層 `npm test` 獨立
- **後續工作**：MSW 僅在 dev 啟動，preview/prod 環境會打到真實網路（MVP 預期行為，後續若要部署需另接真實後端或在 preview 也啟動 MSW）
