## ADDED Requirements

### Requirement: 登入事件記錄

系統 SHALL 在每次登入嘗試後寫入一筆事件至 `db.events`，包含成功（`login.success`）與失敗（`login.failure`）兩種類型。事件 `actor` MUST 為嘗試的 username（即使登入失敗）。

#### Scenario: 登入成功寫入事件
- **WHEN** 使用者以非空帳密成功登入
- **THEN** `db.events` MUST 新增一筆 `{ type: 'login.success', actor: <username>, summary: '<username> 登入成功' }`

#### Scenario: 登入失敗寫入事件
- **WHEN** 使用者以空帳密送出並收到 401
- **THEN** `db.events` MUST 新增一筆 `{ type: 'login.failure', actor: <username 或 ''>, summary: '登入失敗' }`

#### Scenario: 事件不影響登入回應
- **WHEN** 寫入事件的過程發生意外錯誤
- **THEN** 系統 MUST 仍回傳原本登入成功 / 失敗的 HTTP 結果，不因事件寫入失敗而改變回應碼
