import { Outlet } from 'react-router-dom'
import AppSidebar from '@/components/AppSidebar'

export default function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 overflow-auto bg-muted/40 p-6">
        <Outlet />
      </main>
    </div>
  )
}
