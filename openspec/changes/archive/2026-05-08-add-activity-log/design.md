## Context

frontend MVP 既有的 auth、vehicle、employee handler 是無狀態的單純 CRUD，沒有任何側效果。要新增 activity log，最直接的做法是讓既有 handler 在成功路徑寫一筆事件，同時新增一條讀取端點 `GET /api/activity-log` 與一個 admin-only 頁面。

由於 MSW 是 dev-only，事件存於 in-memory 陣列，每次重新整理會清空——這對 workshop demo 已足夠，也與現有 `db.vehicles` / `db.employees` 的生命週期一致。

## Goals / Non-Goals

**Goals:**
- 讓 admin 能在 `/activity-log` 頁面看到登入與 CRUD 操作的統一事件流
- 提供以 `type`、`actor`、日期區間做篩選與分頁的能力
- 對既有 handler 的侵入最小：新增寫事件的位置只在成功 path，失敗路徑（4xx）的副作用限定於登入失敗
- 使用既有 `AdminRoute` 機制守護，不引入新的權限模型

**Non-Goals:**
- 不做事件詳情頁、不做事件刪除 / 編輯（事件不可變）
- 不做即時推送（無 SSE / polling）
- 不持久化（重新整理會清空 events）
- 不記 GET / list 操作

## Decisions

### 1. 事件資料模型

每筆事件結構：

```ts
type ActivityEvent = {
  id: string                // e1, e2, ...（與 employee 共用前綴避免衝突，改用 a1/a2）
  type: 'login.success' | 'login.failure' | 'vehicle.create' | 'vehicle.update' | 'vehicle.delete'
       | 'employee.create' | 'employee.update' | 'employee.delete'
  actor: string             // 從 token 解析（admin 端寫 'admin'、user 寫 username；登入失敗寫嘗試的 username）
  targetType: 'vehicle' | 'employee' | null
  targetId: string | null
  summary: string           // 中文一句話描述，例如「新增車輛 ABC-1234」
  createdAt: string         // ISO 8601
}
```

**為何選 union 字串而非 enum**：與既有 `Vehicle.status` 的字串 union 風格一致；TypeScript discriminated union 在 UI 端做 badge color 切換很自然。

### 2. 事件寫入點

在 `db.ts` 加 `pushEvent(event: Omit<ActivityEvent, 'id' | 'createdAt'>)` helper，handler 在成功 path 呼叫。例如 `handlers.vehicles.ts` 的 POST handler：

```ts
db.vehicles.push(newVehicle);
pushEvent({ type: 'vehicle.create', actor: actorFromToken(req), targetType: 'vehicle', targetId: newVehicle.id, summary: `新增車輛 ${newVehicle.plateNumber}` });
return HttpResponse.json(newVehicle);
```

**actor 解析**：mock token 是 `mock-admin-token` 或 `mock-user-token`，我們改成在 login handler 回傳時把 username 編碼進 token（例如 `mock-token:<username>`），handler 端用簡易解析函式 `actorFromRequest(req)` 取出。

> **改 token 格式會影響哪裡？** localStorage 仍存一個字串，前端 `auth.ts` 沒有解析 token 的需求；只有 MSW handler 端會解析。`Authorization: Bearer ...` 的傳遞不變。

### 3. API 契約

`GET /api/activity-log?type=<csv>&actor=<string>&from=<iso>&to=<iso>&page=<n>&pageSize=<n>`

回傳：

```ts
{ items: ActivityEvent[], total: number, page: number, pageSize: number }
```

預設 `pageSize=20`，`page=1`，依 `createdAt` 倒序。

### 4. 路由與頁面

- `App.tsx` 在 `<AdminRoute>` 區塊新增 `<Route path="activity-log" element={<ActivityLogPage />} />`
- `AppLayout` sidebar 在 admin 區塊（員工管理下方）加一筆「使用者紀錄」連結，icon 用 `lucide-react` 的 `History`
- 頁面結構：上方 filter bar（type 多選 dropdown、日期區間 popover）、中央 table、底部分頁元件

### 5. shadcn 元件

需要新增的 shadcn 元件：`popover`、`calendar`（用於日期區間）。`badge`、`select`、`table` 已存在於現有專案。日期格式化可暫用原生 `toLocaleString('zh-TW')`，不引入 date-fns。

## Risks / Trade-offs

- **[Risk] 改 token 格式破壞既有測試或假設** → 既有 `auth.ts` 不解析 token，僅 handler 解析，影響面僅限 mocks 目錄；於 mock-api spec 一併標註
- **[Risk] 大量事件累積讓表格慢** → MVP 階段事件量小（單一瀏覽器 session），分頁元件即可；超過 1000 筆才需考慮虛擬滾動，超出 non-goals
- **[Trade-off] 不持久化** → 重新整理事件消失，對 demo 沒問題；正式接後端時需另做 migration
- **[Risk] 現有 vehicle / employee handler 變更可能漏寫事件** → 在 spec 為每個 CRUD 新增 scenario 強制 handler 必須寫事件，避免未來變更時遺漏

## Open Questions

- 登入失敗事件是否應遮蔽密碼資訊？目前設計只記 username 與「失敗」結果，不記密碼，方向確定。
- 是否需要讓事件 type 在 UI 上分群顯示（auth / vehicle / employee）而非平鋪？暫時平鋪 + 多選 filter，後續可調。
