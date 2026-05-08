# 車輛管理系統 (Frontend MVP)

React 18 + TypeScript + Vite + Tailwind + shadcn/ui，搭配 MSW 模擬後端的車輛管理系統 MVP。

## 啟動

```bash
cd frontend
npm install        # 第一次需要
npm run dev        # 啟動開發伺服器，http://localhost:5173
```

DevTools console 出現 `[MSW] Mocking enabled.` 表示 mock API 已啟動。

## 預設帳號

| 角色 | 帳號 | 密碼 | 可存取頁面 |
|---|---|---|---|
| 管理者 | `admin` | 任意非空 | 儀表板 / 車輛管理 / 員工管理 |
| 一般使用者 | 任意非空（非 `admin`） | 任意非空 | 儀表板 / 車輛管理 |

## 功能

- **登入頁** — Mock token 寫入 localStorage，role 區分管理者 / 一般使用者
- **儀表板** — 總車輛 / 使用中 / 維修中 / 總員工 4 張指標卡 + 車輛狀態分佈圖
- **車輛管理** — 列表 / 新增 / 編輯 / 刪除（兩種角色皆可）
- **員工管理** — 列表 / 新增 / 編輯 / 刪除（**僅管理者可存取**，由 route guard 守護）

## 指令

```bash
npm run dev        # 開發模式（含 MSW）
npm run build      # 產出 dist/（不含 MSW）
npm run preview    # 預覽 build 結果（不含 MSW，會打到真實網路）
```

## MSW 注意事項

MSW 僅在 `import.meta.env.DEV === true` 時動態啟動，所以：
- `npm run dev` 會啟動 mock
- `npm run build` / `npm run preview` 不會啟動 mock，預期會出現網路錯誤（MVP 本意如此）

正式部署時請接真實後端，將 `src/api/client.ts` 的 base URL 切到實際 API。

## 技術棧

| 類別 | 套件 |
|---|---|
| 建置 | Vite + TypeScript |
| UI | Tailwind v3 + shadcn/ui + lucide-react |
| 路由 | React Router v6 |
| 圖表 | recharts（透過 shadcn `chart`） |
| Toast | sonner |
| Mock API | MSW（Mock Service Worker） |

## 目錄結構

```
src/
├── api/              fetch wrapper + 各 domain API 模組
├── components/       共用元件 + shadcn ui/
├── layouts/          AppLayout（sidebar + outlet）
├── lib/              auth helpers、cn()
├── mocks/            MSW handlers + seed data
├── pages/            各頁面（Login / Dashboard / Vehicles / Employees / NotFound）
├── routes/           ProtectedRoute（需 token）/ AdminRoute（需 admin role）
└── types/            TypeScript 型別
```
