import { LayoutDashboard, Car, Users, History, LogOut } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { clearSession, getName, isAdmin } from '@/lib/auth'
import { cn } from '@/lib/utils'

const navItem = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
    isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-accent/50',
  )

export default function AppSidebar() {
  const navigate = useNavigate()
  const admin = isAdmin()
  const name = getName() ?? '使用者'

  const handleLogout = () => {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="flex h-screen w-60 flex-col border-r bg-card">
      <div className="border-b p-4">
        <h1 className="text-lg font-semibold">車輛管理系統</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {name}（{admin ? '管理者' : '一般使用者'}）
        </p>
      </div>

      <nav className="flex-1 space-y-1 p-2">
        <NavLink to="/" end className={navItem}>
          <LayoutDashboard className="size-4" />
          儀表板
        </NavLink>
        <NavLink to="/vehicles" className={navItem}>
          <Car className="size-4" />
          車輛管理
        </NavLink>
        {admin && (
          <>
            <NavLink to="/employees" className={navItem}>
              <Users className="size-4" />
              員工管理
            </NavLink>
            <NavLink to="/activity-log" className={navItem}>
              <History className="size-4" />
              使用者紀錄
            </NavLink>
          </>
        )}
      </nav>

      <div className="border-t p-2">
        <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
          <LogOut className="mr-2 size-4" />
          登出
        </Button>
      </div>
    </aside>
  )
}
