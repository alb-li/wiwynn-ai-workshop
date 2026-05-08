## ADDED Requirements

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
