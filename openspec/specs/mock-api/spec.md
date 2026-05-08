# Mock API Capability

### Requirement: MSW 僅 dev 模式啟動

系統 SHALL 使用 MSW 模擬後端 API。worker 必須僅在 `import.meta.env.DEV` 為 true 時動態 import 並 `worker.start()`，preview/production build MUST NOT 啟動 mock。

#### Scenario: dev 模式啟動
- **WHEN** 執行 `npm run dev`
- **THEN** DevTools console MUST 出現 `[MSW] Mocking enabled.`

#### Scenario: production build 不啟動 mock
- **WHEN** 執行 `npm run build` 並透過 `npm run preview` 啟動
- **THEN** 系統 MUST NOT 載入 MSW worker

### Requirement: 登入端點

系統 SHALL 提供 `POST /api/login` 端點。

#### Scenario: admin 帳號
- **WHEN** request body `{ username: "admin", password: <any non-empty> }`
- **THEN** 回傳 200 與 `{ token: "mock-admin-token", role: "admin", name: "Admin" }`

#### Scenario: 其他帳號
- **WHEN** request body `{ username: <非 admin 且非空>, password: <any non-empty> }`
- **THEN** 回傳 200 與 `{ token: "mock-user-token", role: "user", name: <username> }`

#### Scenario: 帳號或密碼為空
- **WHEN** request body 包含空字串
- **THEN** 回傳 401 與錯誤訊息

### Requirement: 車輛 CRUD 端點

系統 SHALL 提供 `/api/vehicles` 的 GET / POST 與 `/api/vehicles/:id` 的 PUT / DELETE，資料存於記憶體陣列並由種子資料初始化。

#### Scenario: 列表
- **WHEN** `GET /api/vehicles`
- **THEN** 回傳 `Vehicle[]`

#### Scenario: 新增重複車牌
- **WHEN** `POST /api/vehicles` 的 `plateNumber` 已存在
- **THEN** 回傳 400 與錯誤訊息 `{ message: "車牌已存在" }`

#### Scenario: 更新
- **WHEN** `PUT /api/vehicles/:id` 帶部分或全部欄位
- **THEN** 系統 MUST 更新對應紀錄並回傳更新後的物件

#### Scenario: 刪除
- **WHEN** `DELETE /api/vehicles/:id`
- **THEN** 系統 MUST 從陣列移除並回傳 204

### Requirement: 員工 CRUD 端點

系統 SHALL 提供 `/api/employees` 的 GET / POST 與 `/api/employees/:id` 的 PUT / DELETE，資料存於記憶體陣列並由種子資料初始化。

#### Scenario: 列表
- **WHEN** `GET /api/employees`
- **THEN** 回傳 `Employee[]`

#### Scenario: 新增 / 更新 / 刪除
- **WHEN** 對應 HTTP 方法呼叫
- **THEN** 系統 MUST 更新記憶體陣列並回傳對應結果（POST 200、PUT 200、DELETE 204）

### Requirement: 統計端點

系統 SHALL 提供 `GET /api/stats` 端點，回傳由當前車輛 / 員工陣列即時計算的統計資料。

#### Scenario: 取得統計
- **WHEN** `GET /api/stats`
- **THEN** 回傳 `{ totalVehicles, inUse, inMaintenance, totalEmployees, statusBreakdown: [{ status, count }] }`

### Requirement: 種子資料

系統 SHALL 在 mock DB 初始化時提供至少 6 台車（覆蓋 4 種狀態）與 5 名員工，讓儀表板數值與圖表非空。

#### Scenario: 首次載入
- **WHEN** 應用首次啟動且無人改動 DB
- **THEN** `GET /api/vehicles` 回傳長度 ≥ 6、`GET /api/employees` 回傳長度 ≥ 5

### Requirement: 事件儲存

系統 SHALL 在 `db` 中提供 `events: ActivityEvent[]` 陣列與 `pushEvent(event)` helper，handler 透過 `pushEvent` 寫入；`pushEvent` MUST 自動分配遞增 id（前綴 `a`）並填入 `createdAt` 為當下 ISO 字串。

#### Scenario: 首次啟動
- **WHEN** 應用首次啟動
- **THEN** `db.events` MUST 為空陣列 `[]`

#### Scenario: pushEvent 自動補欄位
- **WHEN** handler 呼叫 `pushEvent({ type, actor, targetType, targetId, summary })`
- **THEN** `db.events` MUST 新增完整 `ActivityEvent` 物件，且 `id` 唯一、`createdAt` 為合法 ISO 8601

### Requirement: Token 攜帶 actor

系統 SHALL 讓 `POST /api/login` 回傳的 token 編碼登入者 username，handler 端可由 `Authorization` header 解析出 actor 字串。

#### Scenario: admin 登入 token
- **WHEN** `POST /api/login` body `{ username: 'admin', password: 'x' }`
- **THEN** 回應 `token` MUST 可由解析函式還原為 `'admin'`

#### Scenario: 一般使用者 token
- **WHEN** `POST /api/login` body `{ username: 'alice', password: 'x' }`
- **THEN** 回應 `token` MUST 可由解析函式還原為 `'alice'`

#### Scenario: 缺 Authorization header
- **WHEN** handler 收到請求但無 `Authorization` header
- **THEN** 解析函式 MUST 回傳 `'unknown'`，handler 不應因此拋例外

### Requirement: 紀錄查詢端點

系統 SHALL 提供 `GET /api/activity-log` 端點，支援 query 參數 `type`（逗號分隔多值）、`actor`、`from`（ISO 日期）、`to`（ISO 日期）、`page`（預設 1）、`pageSize`（預設 20），回傳 `{ items, total, page, pageSize }`，`items` 依 `createdAt` 倒序。

#### Scenario: 無參數列表
- **WHEN** `GET /api/activity-log`
- **THEN** 回傳第 1 頁、最多 20 筆，`total` 為當前 `db.events.length`

#### Scenario: type 篩選
- **WHEN** `GET /api/activity-log?type=login.success,vehicle.create`
- **THEN** `items` MUST 只包含這兩種 type 的事件

#### Scenario: 日期區間篩選
- **WHEN** `GET /api/activity-log?from=2026-05-01&to=2026-05-08`
- **THEN** `items` MUST 只包含 `createdAt` 介於兩端（含端點）的事件

#### Scenario: 分頁
- **WHEN** `GET /api/activity-log?page=2&pageSize=10` 且 `db.events` 共 25 筆
- **THEN** 回傳 `items.length === 10`、`page === 2`、`total === 25`

#### Scenario: 越界分頁
- **WHEN** `page` 超過 `Math.ceil(total / pageSize)`
- **THEN** 回傳空 `items` 陣列、`total` 仍為實際總數
