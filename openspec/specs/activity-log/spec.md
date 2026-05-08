# Activity Log Capability

### Requirement: Admin-only 使用者紀錄頁面

系統 SHALL 在 `/activity-log` 顯示統一的事件列表頁面。**僅 role === "admin" 的使用者可存取**，由 `AdminRoute` 守護；sidebar 在 admin 區塊提供入口連結。

#### Scenario: admin 載入紀錄頁
- **WHEN** role 為 `admin` 的使用者進入 `/activity-log`
- **THEN** 系統 MUST 呼叫 `GET /api/activity-log` 並渲染事件表格

#### Scenario: user 嘗試存取被拒
- **WHEN** role 為 `user` 的使用者輸入網址 `/activity-log`
- **THEN** 系統 MUST 導向 `/`、不呼叫 `GET /api/activity-log`

#### Scenario: 未登入存取
- **WHEN** 未登入使用者輸入網址 `/activity-log`
- **THEN** 系統 MUST 經由 `ProtectedRoute` 導向 `/login`

### Requirement: 事件表格欄位與排序

系統 SHALL 以表格呈現事件，欄位依序為：時間、類型徽章、操作者、摘要。預設依 `createdAt` 倒序（最新在上）。

#### Scenario: 預設排序
- **WHEN** 取得事件列表
- **THEN** 表格 MUST 依 `createdAt` 由新到舊排列

#### Scenario: 列表為空
- **WHEN** 篩選條件下無任何事件符合
- **THEN** 系統 MUST 顯示空狀態提示而不崩潰

### Requirement: 篩選

系統 SHALL 支援以「類型多選」與「日期區間」進行篩選。篩選條件變更時 MUST 重新呼叫 `GET /api/activity-log` 並重置至第 1 頁。

#### Scenario: 類型篩選
- **WHEN** admin 在 type 多選 dropdown 中勾選 `login.success` 與 `vehicle.create`
- **THEN** 系統 MUST 以 `?type=login.success,vehicle.create` 呼叫 API、列表只剩兩種類型事件

#### Scenario: 日期區間篩選
- **WHEN** admin 選定 from `2026-05-01`、to `2026-05-08`
- **THEN** 系統 MUST 以 `?from=2026-05-01&to=2026-05-08` 呼叫 API、列表 MUST NOT 包含區間外事件

#### Scenario: 清空篩選
- **WHEN** admin 清除所有篩選條件
- **THEN** 系統 MUST 以無 query 參數呼叫 API、回到完整列表

### Requirement: 分頁

系統 SHALL 預設每頁 20 筆，提供下一頁 / 上一頁 / 跳頁控制；切換頁面 MUST 帶上當前的篩選條件。

#### Scenario: 切換到下一頁
- **WHEN** admin 在第 1 頁點擊「下一頁」
- **THEN** 系統 MUST 以 `?page=2&pageSize=20&...filters` 呼叫 API、表格替換為第 2 頁內容

#### Scenario: 已在最後一頁
- **WHEN** 當前頁等於 `Math.ceil(total / pageSize)`
- **THEN** 「下一頁」按鈕 MUST 為 disabled

### Requirement: 事件不可變

系統 MUST NOT 提供任何刪除或修改既有事件的 UI 或 API。

#### Scenario: UI 無刪除按鈕
- **WHEN** admin 檢視事件列
- **THEN** 列上 MUST NOT 有刪除或編輯動作
