## ADDED Requirements

### Requirement: 使用者登入

系統 SHALL 提供登入頁讓使用者輸入帳號與密碼，由 mock API 回傳 token 與 role，前端 MUST 將 token、role、name 存入 localStorage。

#### Scenario: admin 帳號登入成功
- **WHEN** 使用者在 `/login` 輸入帳號 `admin` 與任意非空密碼並送出
- **THEN** 系統呼叫 `POST /api/login`、收到 `{ token, role: "admin", name }`、寫入 localStorage、導向 `/`

#### Scenario: 一般使用者登入成功
- **WHEN** 使用者輸入非 `admin` 的任意非空帳號與密碼並送出
- **THEN** 系統收到 `{ token, role: "user", name }`、寫入 localStorage、導向 `/`

#### Scenario: 帳號為空登入失敗
- **WHEN** 使用者送出空帳號
- **THEN** 系統收到 401、顯示錯誤 toast、不寫入 localStorage、停留於 `/login`

### Requirement: Session 持久化

系統 SHALL 在頁面重新整理後仍維持登入狀態，直到使用者主動登出或 localStorage 被清除。

#### Scenario: 重新整理保持登入
- **WHEN** 已登入使用者在 `/vehicles` 按 F5
- **THEN** 系統 MUST 保留登入狀態並停留於 `/vehicles`

#### Scenario: 手動清除 localStorage 後存取受保護頁
- **WHEN** 使用者清除 localStorage 並重新整理
- **THEN** 系統 MUST 導向 `/login`

### Requirement: 登出

系統 SHALL 提供登出功能，清除 localStorage 中的 session 並導向 `/login`。

#### Scenario: 點擊登出
- **WHEN** 已登入使用者點擊 sidebar 的登出按鈕
- **THEN** 系統 MUST 清除 token / role / name 並導向 `/login`

### Requirement: Role-based 路由守護

系統 SHALL 區分 admin 與 user 兩種角色，受保護路由須經 `ProtectedRoute`（需 token）守護，admin-only 路由須額外經 `AdminRoute`（需 role === "admin"）守護。

#### Scenario: 未登入存取受保護路由
- **WHEN** 未登入使用者訪問 `/`
- **THEN** 系統 MUST 導向 `/login`

#### Scenario: user 角色存取 admin-only 路由
- **WHEN** role 為 `user` 的使用者訪問 `/employees`
- **THEN** 系統 MUST 導向 `/`

#### Scenario: admin 角色存取 admin-only 路由
- **WHEN** role 為 `admin` 的使用者訪問 `/employees`
- **THEN** 系統 MUST 顯示員工管理頁

### Requirement: API 請求自動附帶 token

系統 SHALL 由 fetch wrapper 自動讀取 localStorage token 並掛上 `Authorization: Bearer <token>` header。

#### Scenario: 已登入下發出 API 請求
- **WHEN** 已登入使用者觸發任何 `/api/*` 請求
- **THEN** 請求 header MUST 包含 `Authorization: Bearer <token>`
