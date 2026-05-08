import { ChevronLeft, ChevronRight, ListFilter } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { listActivityLog } from '@/api/activity-log'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type {
  ActivityEvent,
  ActivityEventType,
  ActivityLogResponse,
} from '@/types/activity-log'

const TYPE_OPTIONS: { value: ActivityEventType; label: string }[] = [
  { value: 'login.success', label: '登入成功' },
  { value: 'login.failure', label: '登入失敗' },
  { value: 'vehicle.create', label: '新增車輛' },
  { value: 'vehicle.update', label: '編輯車輛' },
  { value: 'vehicle.delete', label: '刪除車輛' },
  { value: 'employee.create', label: '新增員工' },
  { value: 'employee.update', label: '編輯員工' },
  { value: 'employee.delete', label: '刪除員工' },
]

const TYPE_LABEL: Record<ActivityEventType, string> = TYPE_OPTIONS.reduce(
  (acc, opt) => {
    acc[opt.value] = opt.label
    return acc
  },
  {} as Record<ActivityEventType, string>,
)

const TYPE_BADGE_VARIANT: Record<ActivityEventType, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  'login.success': 'default',
  'login.failure': 'destructive',
  'vehicle.create': 'default',
  'vehicle.update': 'secondary',
  'vehicle.delete': 'destructive',
  'employee.create': 'default',
  'employee.update': 'secondary',
  'employee.delete': 'destructive',
}

const PAGE_SIZE = 20

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('zh-TW', { hour12: false })
}

export default function ActivityLogPage() {
  const [response, setResponse] = useState<ActivityLogResponse>({
    items: [],
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  })
  const [loading, setLoading] = useState(true)
  const [selectedTypes, setSelectedTypes] = useState<ActivityEventType[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    let cancelled = false
    listActivityLog({
      type: selectedTypes.length > 0 ? selectedTypes : undefined,
      from: from || undefined,
      to: to || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((res) => {
        if (!cancelled) setResponse(res)
      })
      .catch((err: unknown) => {
        if (!cancelled) toast.error(err instanceof Error ? err.message : '載入紀錄失敗')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedTypes, from, to, page])

  const toggleType = (type: ActivityEventType) => {
    setPage(1)
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    )
  }

  const clearFilters = () => {
    setSelectedTypes([])
    setFrom('')
    setTo('')
    setPage(1)
  }

  const totalPages = Math.max(1, Math.ceil(response.total / response.pageSize))
  const hasFilters = selectedTypes.length > 0 || from !== '' || to !== ''

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">使用者紀錄</h2>
        <p className="text-sm text-muted-foreground">登入與資料變更事件，僅管理者可檢視</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-md border bg-background p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <ListFilter className="mr-2 size-4" />
              事件類型
              {selectedTypes.length > 0 && (
                <span className="ml-2 rounded bg-primary px-1.5 text-xs text-primary-foreground">
                  {selectedTypes.length}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuLabel>勾選想顯示的類型</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {TYPE_OPTIONS.map((opt) => (
              <DropdownMenuCheckboxItem
                key={opt.value}
                checked={selectedTypes.includes(opt.value)}
                onCheckedChange={() => toggleType(opt.value)}
                onSelect={(e) => e.preventDefault()}
              >
                {opt.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex flex-col gap-1">
          <Label htmlFor="from" className="text-xs text-muted-foreground">
            起始日期
          </Label>
          <Input
            id="from"
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value)
              setPage(1)
            }}
            className="w-40"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="to" className="text-xs text-muted-foreground">
            結束日期
          </Label>
          <Input
            id="to"
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value)
              setPage(1)
            }}
            className="w-40"
          />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            清除篩選
          </Button>
        )}
      </div>

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">時間</TableHead>
              <TableHead className="w-[120px]">類型</TableHead>
              <TableHead className="w-[120px]">操作者</TableHead>
              <TableHead>摘要</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  載入中…
                </TableCell>
              </TableRow>
            ) : response.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  尚無符合條件的紀錄
                </TableCell>
              </TableRow>
            ) : (
              response.items.map((event: ActivityEvent) => (
                <TableRow key={event.id}>
                  <TableCell className="font-mono text-sm">{formatDateTime(event.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant={TYPE_BADGE_VARIANT[event.type]}>{TYPE_LABEL[event.type]}</Badge>
                  </TableCell>
                  <TableCell>{event.actor}</TableCell>
                  <TableCell>{event.summary}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          共 {response.total} 筆，第 {response.page} / {totalPages} 頁
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
          >
            <ChevronLeft className="mr-1 size-4" />
            上一頁
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages || loading}
          >
            下一頁
            <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
