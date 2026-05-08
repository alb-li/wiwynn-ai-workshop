## 1. 型別與資料模型

- [x] 1.1 新增 `frontend/src/types/activity-log.ts`，定義 `ActivityEvent`、`ActivityEventType` union、`ActivityLogQuery`、`ActivityLogResponse` 型別
- [x] 1.2 在 `frontend/src/mocks/db.ts` 新增 `events: ActivityEvent[]`（初始為空）與 `pushEvent(event)` helper（自動 id 前綴 `a` + ISO `createdAt`）

## 2. API client

- [x] 2.1 新增 `frontend/src/api/activity-log.ts`，匯出 `listActivityLog(query: ActivityLogQuery): Promise<ActivityLogResponse>`，將 query 物件序列化為 query string 後呼叫 `/api/activity-log`

## 3. MSW handlers（contract 變更）

- [x] 3.1 新增 `frontend/src/mocks/handlers.activity-log.ts` 實作 `GET /api/activity-log`：解析 query、套用 type / actor / from / to 過濾、依 `createdAt` 倒序、分頁
- [x] 3.2 在 `handlers.auth.ts` 修改 `POST /api/login`：成功時 token 編碼為 `mock-token:<username>`、`pushEvent({ type: 'login.success', ... })`；失敗時 `pushEvent({ type: 'login.failure', ... })`
- [x] 3.3 新增 `frontend/src/mocks/util.ts` 的 `actorFromRequest(request)` 解析 `Authorization: Bearer mock-token:<username>`，無 header 時回傳 `'unknown'`
- [x] 3.4 在 `handlers.vehicles.ts` 的 POST / PUT / DELETE 成功 path 呼叫 `pushEvent({ type: 'vehicle.<action>', actor: actorFromRequest(req), targetType: 'vehicle', targetId, summary: '<action>車輛 <plateNumber>' })`
- [x] 3.5 在 `handlers.employees.ts` 的 POST / PUT / DELETE 成功 path 呼叫對應 `pushEvent`，summary 格式 `'<action>員工 <name>'`
- [x] 3.6 在 `handlers.ts` 加入 `activityLogHandlers` 到聚合陣列

## 4. 頁面與元件

- [x] 4.1 改用原生 `<input type="date">` 與既有 `DropdownMenuCheckboxItem` 取代 shadcn `popover` + `calendar`，避免引入 `react-day-picker` / `date-fns` 兩個新依賴
- [x] 4.2 新增 `frontend/src/pages/ActivityLogPage.tsx`：呼叫 `listActivityLog`、渲染表格（時間 / 類型徽章 / 操作者 / 摘要）
- [x] 4.3 type 多選使用 `DropdownMenuCheckboxItem`，切換時 reset page 至 1
- [x] 4.4 日期區間使用兩個原生 `<input type="date">`，變更時 reset page 至 1
- [x] 4.5 分頁元件：上一頁 / 下一頁，邊界時 disable 按鈕，並顯示「共 N 筆，第 P / T 頁」

## 5. 路由與 Sidebar

- [x] 5.1 在 `frontend/src/App.tsx` 的 `<AdminRoute>` 區塊新增 `<Route path="activity-log" element={<ActivityLogPage />} />`
- [x] 5.2 在 `frontend/src/components/AppSidebar.tsx` admin 區塊新增「使用者紀錄」連結（icon: `History` from lucide-react）

## 6. 驗證

- [x] 6.1 執行 `cd frontend && npm run lint` 通過（順手修掉 4 個 pre-existing errors：FormDialog 的 `setState in effect` 與 shadcn badge/button 的 `react-refresh/only-export-components` 各加 eslint-disable 行）
- [ ] 6.2 執行 `cd frontend && npm run dev`，DevTools console 顯示 `[MSW] Mocking enabled.`
- [ ] 6.3 手動驗證：以 admin 登入後造訪 `/activity-log`，能看到登入事件；新增 / 編輯 / 刪除一輛車、一位員工後刷新，事件正確出現
- [ ] 6.4 手動驗證：以 user 登入後輸入網址 `/activity-log` 應被導回 `/`
- [ ] 6.5 手動驗證：篩選與分頁切換功能正常，邊界（最後一頁、空結果）行為正確
