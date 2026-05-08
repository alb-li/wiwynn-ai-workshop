## ADDED Requirements

### Requirement: 車輛 CRUD 事件記錄

系統 SHALL 在 `POST / PUT / DELETE /api/vehicles` 成功時寫入一筆事件至 `db.events`，類型為 `vehicle.create` / `vehicle.update` / `vehicle.delete`，`targetType` 為 `'vehicle'`，`targetId` 為對應車輛 id，`summary` 包含車牌號碼。

#### Scenario: 新增成功寫入事件
- **WHEN** `POST /api/vehicles` 成功新增車牌 `XYZ-9999`
- **THEN** `db.events` MUST 新增 `{ type: 'vehicle.create', targetType: 'vehicle', targetId: <new id>, summary: '新增車輛 XYZ-9999', actor: <token actor> }`

#### Scenario: 編輯成功寫入事件
- **WHEN** `PUT /api/vehicles/v1` 成功
- **THEN** `db.events` MUST 新增一筆 `vehicle.update` 事件，`targetId === 'v1'`

#### Scenario: 刪除成功寫入事件
- **WHEN** `DELETE /api/vehicles/v1` 成功
- **THEN** `db.events` MUST 新增一筆 `vehicle.delete` 事件，`targetId === 'v1'`

#### Scenario: 失敗請求不寫事件
- **WHEN** `POST /api/vehicles` 因車牌重複回傳 400
- **THEN** `db.events` MUST NOT 新增任何 `vehicle.*` 事件
