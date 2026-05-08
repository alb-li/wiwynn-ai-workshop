## ADDED Requirements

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
