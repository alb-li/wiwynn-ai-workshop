# Add Activity Log Page

## Why

目前 frontend MVP 沒有任何審計軌跡：管理者無法追溯誰在何時登入、誰修改了哪輛車或哪位員工。同時，課程示範需要一個典型的「列表 + 篩選 + 分頁」資料頁，作為練習 OpenSpec 流程與 shadcn `data-table` 操作的素材。

## What Changes

- 在 `frontend/` 新增 `/activity-log` 頁面，僅 admin 可存取（由 `AdminRoute` 守護），於 sidebar admin 區塊加入入口
- 在 MSW 端新增統一的 `events` 資料表與 `GET /api/activity-log` 端點，支援以 `type`、`actor`、`from`、`to` 查詢參數做篩選與分頁
- 修改既有 `/api/login` handler：登入成功與失敗皆寫入一筆 `login.success` / `login.failure` 事件
- 修改既有 `/api/vehicles` 與 `/api/employees` 的 POST / PUT / DELETE handler：每次成功寫入 `<resource>.<action>` 事件（例如 `vehicle.create`、`employee.delete`）
- 事件欄位：`id`、`type`、`actor`（取自 token / payload）、`targetType`、`targetId`、`summary`（中文摘要）、`createdAt`
- 頁面 UI：表格欄位為時間 / 類型徽章 / 操作者 / 摘要；上方提供 type 多選與日期區間篩選；底部分頁

## Capabilities

### New Capabilities
- `activity-log`: 統一事件紀錄頁面，admin-only，支援按事件類型與時間範圍篩選與分頁

### Modified Capabilities
- `auth`: 登入流程須額外寫入登入事件（成功 / 失敗皆記）
- `vehicle-management`: CRUD 操作須額外寫入 `vehicle.*` 事件
- `employee-management`: CRUD 操作須額外寫入 `employee.*` 事件
- `mock-api`: 新增 `GET /api/activity-log` 端點，並讓既有的 login / vehicle / employee handler 在 db 中寫入事件

## Impact

- **影響範圍**：僅 `frontend/`，根層 sandbox 不受影響
- **新增程式碼**：`pages/ActivityLogPage.tsx`、`api/activity-log.ts`、`mocks/handlers.activity-log.ts`、`types/activity-log.ts`，sidebar 與 `App.tsx` 路由新增一筆
- **修改現有檔案**：`mocks/db.ts`（新增 `events` 表與 `pushEvent` helper）、`mocks/handlers.auth.ts`、`mocks/handlers.vehicles.ts`、`mocks/handlers.employees.ts`、`mocks/handlers.ts`（aggregate 新 handler）、`layouts/AppLayout.tsx`（sidebar 新增條目）
- **shadcn 元件**：可能新增 `popover`、`calendar` 以支援日期區間篩選
- **dev-only**：與既有 frontend 一致，僅在 `npm run dev`（MSW 啟用）下可用；`build` / `preview` 不會有資料

## Non-goals

- 不做真實後端持久化（事件仍存在 in-memory `db.events`，重新整理頁面會清空）
- 不做事件詳情頁，僅提供列表
- 不做即時推送（不使用 SSE / polling，需手動 refresh）
- 不記錄唯讀操作（GET / list），只記錄 login 與寫入類 CRUD
