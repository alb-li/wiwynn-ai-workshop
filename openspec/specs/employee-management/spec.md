# Employee Management Capability

### Requirement: Admin-only 員工列表檢視

系統 SHALL 在 `/employees` 顯示所有員工的表格，欄位包含姓名、Email、部門、職位、入職日期。**僅 role === "admin" 的使用者可存取**，由 `AdminRoute` 守護。

#### Scenario: admin 載入員工列表
- **WHEN** role 為 `admin` 的使用者進入 `/employees`
- **THEN** 系統 MUST 呼叫 `GET /api/employees` 並渲染所有列

#### Scenario: user 嘗試存取被拒
- **WHEN** role 為 `user` 的使用者輸入網址 `/employees`
- **THEN** 系統 MUST 導向 `/`、不呼叫 `GET /api/employees`

### Requirement: 新增員工（admin only）

系統 SHALL 提供「新增員工」按鈕開啟 dialog 表單，欄位包含姓名、Email、部門、職位、入職日期，送出後呼叫 `POST /api/employees` 並重新載入列表。

#### Scenario: admin 新增成功
- **WHEN** admin 填妥必填欄位並送出
- **THEN** 系統 MUST 呼叫 `POST /api/employees`、關閉 dialog、刷新列表、顯示成功 toast

#### Scenario: Email 格式錯誤
- **WHEN** admin 輸入不符 Email 格式的字串
- **THEN** 瀏覽器原生驗證 MUST 阻擋送出

### Requirement: 編輯員工（admin only）

系統 SHALL 提供每列的「編輯」動作開啟 dialog，預填現有資料，送出後呼叫 `PUT /api/employees/:id` 並重新載入列表。

#### Scenario: admin 編輯成功
- **WHEN** admin 修改任意欄位並送出
- **THEN** 系統 MUST 呼叫 `PUT /api/employees/:id`、關閉 dialog、刷新列表、顯示成功 toast

### Requirement: 刪除員工（admin only）

系統 SHALL 提供每列的「刪除」動作，先彈出確認 dialog，確認後呼叫 `DELETE /api/employees/:id` 並重新載入列表。

#### Scenario: admin 確認刪除
- **WHEN** admin 點擊刪除並在確認 dialog 中按確認
- **THEN** 系統 MUST 呼叫 `DELETE /api/employees/:id`、刷新列表、顯示成功 toast

### Requirement: 員工 CRUD 事件記錄

系統 SHALL 在 `POST / PUT / DELETE /api/employees` 成功時寫入一筆事件至 `db.events`，類型為 `employee.create` / `employee.update` / `employee.delete`，`targetType` 為 `'employee'`，`targetId` 為對應員工 id，`summary` 包含員工姓名。

#### Scenario: 新增成功寫入事件
- **WHEN** `POST /api/employees` 成功新增「陳大文」
- **THEN** `db.events` MUST 新增 `{ type: 'employee.create', targetType: 'employee', targetId: <new id>, summary: '新增員工 陳大文', actor: <token actor> }`

#### Scenario: 編輯成功寫入事件
- **WHEN** `PUT /api/employees/e1` 成功
- **THEN** `db.events` MUST 新增一筆 `employee.update` 事件，`targetId === 'e1'`

#### Scenario: 刪除成功寫入事件
- **WHEN** `DELETE /api/employees/e1` 成功
- **THEN** `db.events` MUST 新增一筆 `employee.delete` 事件，`targetId === 'e1'`

#### Scenario: 失敗請求不寫事件
- **WHEN** `PUT /api/employees/<不存在的 id>` 回傳 404
- **THEN** `db.events` MUST NOT 新增任何 `employee.*` 事件
