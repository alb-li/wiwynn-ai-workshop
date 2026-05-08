import { Car, CarFront, Users, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { getDashboardStats, type DashboardStats } from '@/api/stats'
import MetricCard from '@/components/MetricCard'
import StatusChart from '@/components/StatusChart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : '載入統計資料失敗')
      })
      .finally(() => setLoading(false))
  }, [])

  const fmt = (n?: number) => (loading ? '…' : (n ?? 0).toString())

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">儀表板</h2>
        <p className="text-sm text-muted-foreground">車隊與員工概況</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="總車輛數" value={fmt(stats?.totalVehicles)} icon={Car} />
        <MetricCard title="使用中" value={fmt(stats?.inUse)} icon={CarFront} />
        <MetricCard title="維修中" value={fmt(stats?.inMaintenance)} icon={Wrench} />
        <MetricCard title="總員工數" value={fmt(stats?.totalEmployees)} icon={Users} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>車輛狀態分佈</CardTitle>
        </CardHeader>
        <CardContent>
          {stats && stats.statusBreakdown.length > 0 ? (
            <StatusChart data={stats.statusBreakdown} />
          ) : (
            <p className="text-sm text-muted-foreground">尚無資料</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
