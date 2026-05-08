# Dashboard Capability

### Requirement: 關鍵指標卡

儀表板首頁 SHALL 在頂部顯示 4 張關鍵指標卡：總車輛數、使用中車輛數、維修中車輛數、總員工數，數值來自 `GET /api/stats`。

#### Scenario: 載入儀表板顯示指標
- **WHEN** 已登入使用者進入 `/`
- **THEN** 系統 MUST 呼叫 `GET /api/stats`、渲染 4 張 MetricCard 並顯示對應數值

#### Scenario: stats 資料載入失敗
- **WHEN** `/api/stats` 回傳錯誤
- **THEN** 系統 MUST 顯示錯誤 toast，卡片數值顯示 `-` 或 `0` 而不崩潰

### Requirement: 車輛狀態圖表

儀表板首頁 SHALL 在指標卡下方顯示一張車輛狀態分佈圖（pie 或 bar），資料來自 `stats.statusBreakdown`，使用 shadcn `chart` 包裝 recharts。

#### Scenario: 圖表渲染
- **WHEN** stats 載入成功且 `statusBreakdown` 非空
- **THEN** 系統 MUST 渲染對應 4 種狀態 (in_use / available / in_maintenance / retired) 的分佈

### Requirement: 角色感知導覽

儀表板的 sidebar SHALL 依使用者角色顯示對應導覽連結：admin 看到「員工管理」連結，user 不應看到。

#### Scenario: user 角色檢視 sidebar
- **WHEN** role 為 `user` 的使用者開啟儀表板
- **THEN** sidebar MUST NOT 顯示「員工管理」連結

#### Scenario: admin 角色檢視 sidebar
- **WHEN** role 為 `admin` 的使用者開啟儀表板
- **THEN** sidebar MUST 顯示「員工管理」連結
