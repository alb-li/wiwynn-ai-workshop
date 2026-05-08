# Vehicle Management Capability

### Requirement: 車輛列表檢視

系統 SHALL 在 `/vehicles` 顯示所有車輛的表格，欄位包含車牌、車型、年份、狀態、指派員工，狀態以 badge 呈現。admin 與 user 角色皆可存取。

#### Scenario: 載入車輛列表
- **WHEN** 已登入使用者進入 `/vehicles`
- **THEN** 系統 MUST 呼叫 `GET /api/vehicles` 並渲染所有列

#### Scenario: 列表為空
- **WHEN** `GET /api/vehicles` 回傳空陣列
- **THEN** 系統 MUST 顯示空狀態提示而不崩潰

### Requirement: 新增車輛

系統 SHALL 提供「新增車輛」按鈕開啟 dialog 表單，欄位包含車牌、車型、年份、狀態、指派員工（選填），送出後呼叫 `POST /api/vehicles` 並重新載入列表。

#### Scenario: 新增成功
- **WHEN** 使用者填妥必填欄位並送出
- **THEN** 系統 MUST 呼叫 `POST /api/vehicles`、關閉 dialog、刷新列表、顯示成功 toast

#### Scenario: 車牌重複
- **WHEN** 使用者送出已存在的車牌
- **THEN** 系統 MUST 顯示錯誤 toast、dialog 保持開啟、不修改列表

#### Scenario: 必填欄位未填
- **WHEN** 使用者未填車牌就送出
- **THEN** 瀏覽器原生驗證 MUST 阻擋送出

### Requirement: 編輯車輛

系統 SHALL 提供每列的「編輯」動作開啟 dialog，預填現有資料，送出後呼叫 `PUT /api/vehicles/:id` 並重新載入列表。

#### Scenario: 編輯成功
- **WHEN** 使用者修改任意欄位並送出
- **THEN** 系統 MUST 呼叫 `PUT /api/vehicles/:id`、關閉 dialog、刷新列表、顯示成功 toast

### Requirement: 刪除車輛

系統 SHALL 提供每列的「刪除」動作，先彈出確認 dialog，確認後呼叫 `DELETE /api/vehicles/:id` 並重新載入列表。

#### Scenario: 確認刪除
- **WHEN** 使用者點擊刪除並在確認 dialog 中按確認
- **THEN** 系統 MUST 呼叫 `DELETE /api/vehicles/:id`、刷新列表、顯示成功 toast

#### Scenario: 取消刪除
- **WHEN** 使用者在確認 dialog 中按取消
- **THEN** 系統 MUST 關閉 dialog、不呼叫任何 API、不修改列表
