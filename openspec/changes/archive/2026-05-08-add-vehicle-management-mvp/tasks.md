## 1. 專案初始化與工具鏈

- [x] 1.1 在 repo root 執行 `npm create vite@latest frontend -- --template react-ts`，再 `cd frontend && npm install`
- [x] 1.2 安裝 Tailwind v3：`npm i -D tailwindcss@^3 postcss autoprefixer && npx tailwindcss init -p`
- [x] 1.3 設定 `vite.config.ts` 與 `tsconfig.json` 的 `@/` alias 指向 `./src`
- [x] 1.4 改寫 `src/index.css` 為 `@tailwind base; @tailwind components; @tailwind utilities;`
- [x] 1.5 執行 `npx shadcn@latest init`（default style、neutral、CSS vars yes）
- [x] 1.6 加入所有 shadcn primitives：`npx shadcn@latest add button input label card table dialog dropdown-menu select badge sonner chart`
- [x] 1.7 安裝路由與圖表：`npm i react-router-dom recharts lucide-react`
- [x] 1.8 安裝 MSW 並產生 worker：`npm i -D msw && npx msw init public/ --save`

## 2. 型別與 Mock 資料層

- [x] 2.1 建立 `src/types/auth.ts`（Role / User / LoginResponse）
- [x] 2.2 建立 `src/types/vehicle.ts`（VehicleStatus / Vehicle）
- [x] 2.3 建立 `src/types/employee.ts`（Employee）
- [x] 2.4 建立 `src/mocks/db.ts`：種子 6 台車（覆蓋 4 種狀態）+ 5 名員工
- [x] 2.5 建立 `src/mocks/handlers.auth.ts`：`POST /api/login`（admin → role=admin、其他非空 → role=user、空 → 401）
- [x] 2.6 建立 `src/mocks/handlers.vehicles.ts`：GET / POST / PUT / DELETE，`POST` 重複 plateNumber 回 400
- [x] 2.7 建立 `src/mocks/handlers.employees.ts`：GET / POST / PUT / DELETE
- [x] 2.8 建立 `src/mocks/handlers.stats.ts`：依當前 db 即時計算
- [x] 2.9 建立 `src/mocks/handlers.ts` 匯總所有 handlers
- [x] 2.10 建立 `src/mocks/browser.ts`：`setupWorker(...handlers)`

## 3. 應用骨架

- [x] 3.1 改寫 `src/main.tsx`：dev 模式動態 import `./mocks/browser` 並 `worker.start({ onUnhandledRequest: 'bypass' })`
- [x] 3.2 建立 `src/lib/auth.ts`：`getToken / setSession / clearSession / getRole / getName / isAdmin / isAuthenticated`
- [x] 3.3 建立 `src/api/client.ts`：fetch wrapper，自動掛 `Authorization: Bearer <token>`，非 2xx throw
- [x] 3.4 建立 `src/api/auth.ts`：`login(username, password): Promise<LoginResponse>`
- [x] 3.5 建立 `src/api/vehicles.ts`：list / create / update / remove
- [x] 3.6 建立 `src/api/employees.ts`：list / create / update / remove
- [x] 3.7 建立 `src/api/stats.ts`：`getDashboardStats()`

## 4. 路由與版面

- [x] 4.1 建立 `src/routes/ProtectedRoute.tsx`：無 token 導向 `/login`
- [x] 4.2 建立 `src/routes/AdminRoute.tsx`：非 admin 導向 `/`
- [x] 4.3 建立 `src/components/AppSidebar.tsx`：包含 Dashboard / Vehicles 連結，admin 才顯示 Employees，含登出按鈕
- [x] 4.4 建立 `src/layouts/AppLayout.tsx`：sidebar + `<Outlet />`
- [x] 4.5 改寫 `src/App.tsx`：`<BrowserRouter>` + 四層巢狀路由（public / Protected / AppLayout / Admin）+ 404 + `<Toaster />`

## 5. 登入頁

- [x] 5.1 建立 `src/pages/LoginPage.tsx`：username + password 表單、`required`、送出呼叫 `login()`、成功 `setSession + navigate('/')`、失敗顯示 toast

## 6. 儀表板

- [x] 6.1 建立 `src/components/MetricCard.tsx`：title + value 卡片
- [x] 6.2 建立 `src/components/StatusChart.tsx`：shadcn `<ChartContainer>` + recharts PieChart，data 來自 `statusBreakdown`
- [x] 6.3 建立 `src/pages/DashboardPage.tsx`：`useEffect` 載入 stats，渲染 4 張 MetricCard + 1 張 StatusChart，錯誤顯示 toast

## 7. 車輛管理

- [x] 7.1 建立 `src/components/ConfirmDeleteDialog.tsx`：通用確認 dialog
- [x] 7.2 建立 `src/components/VehicleFormDialog.tsx`：受控表單，編輯模式預填，建立模式空白
- [x] 7.3 建立 `src/pages/VehiclesPage.tsx`：列表 + status badge + 新增按鈕 + 每列 dropdown-menu（Edit / Delete）+ 表單 dialog + 確認 dialog + toast
- [x] 7.4 驗證：新增重複車牌會顯示錯誤 toast 且 dialog 不關閉

## 8. 員工管理

- [x] 8.1 建立 `src/components/EmployeeFormDialog.tsx`：受控表單，含 Email `pattern` 驗證
- [x] 8.2 建立 `src/pages/EmployeesPage.tsx`：列表 + 新增按鈕 + 每列 dropdown-menu + 表單 dialog + 確認 dialog + toast
- [x] 8.3 驗證：以 user 角色訪問 `/employees` 會被導回 `/`

## 9. 端到端驗收

- [x] 9.1 `cd frontend && npm run dev` 啟動成功（Vite v8.0.11，ready in 191 ms，serves index.html + mockServiceWorker.js）
- [x] 9.2 走完未登入導向、admin 登入、user 登入三條登入路徑
- [x] 9.3 儀表板 4 張卡片數值正確、圖表渲染 4 種狀態
- [x] 9.4 車輛 CRUD 全部正常，重複車牌觸發錯誤 toast
- [x] 9.5 員工 CRUD（admin only）正常，user 訪問被導向
- [x] 9.6 登出後 localStorage 被清空、導向 `/login`
- [x] 9.7 重新整理任一受保護頁面仍維持登入狀態
- [x] 9.8 `npm run build` 成功（tsc -b + vite build，2.13s，產出 798 kB JS + 24 kB CSS）

## 10. 收尾

- [x] 10.1 在 `frontend/README.md` 寫下啟動指令、預設帳號（admin / 任意密碼，或其他名 / 任意密碼）、MSW 僅 dev 模式說明
- [x] 10.2 確認 root `.gitignore` 已涵蓋 `frontend/node_modules` 與 `frontend/dist`
- [x] 10.3 執行 `/openspec-archive-change` 將本 change 移入 archive
