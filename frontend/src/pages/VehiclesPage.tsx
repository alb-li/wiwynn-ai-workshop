import { MoreHorizontal, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { listEmployees } from '@/api/employees'
import { createVehicle, deleteVehicle, listVehicles, updateVehicle } from '@/api/vehicles'
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog'
import VehicleFormDialog from '@/components/VehicleFormDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Employee } from '@/types/employee'
import { VEHICLE_STATUS_LABEL, type Vehicle, type VehicleInput, type VehicleStatus } from '@/types/vehicle'

const STATUS_VARIANT: Record<VehicleStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  in_use: 'default',
  available: 'secondary',
  in_maintenance: 'destructive',
  retired: 'outline',
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Vehicle | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Vehicle | null>(null)

  const refresh = () => listVehicles().then(setVehicles)

  useEffect(() => {
    Promise.all([listVehicles(), listEmployees()])
      .then(([v, e]) => {
        setVehicles(v)
        setEmployees(e)
      })
      .catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : '載入資料失敗')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (input: VehicleInput) => {
    try {
      if (editing) {
        await updateVehicle(editing.id, input)
        toast.success('車輛已更新')
      } else {
        await createVehicle(input)
        toast.success('車輛已新增')
      }
      await refresh()
      setFormOpen(false)
      setEditing(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '儲存失敗')
      throw err
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    try {
      await deleteVehicle(confirmDelete.id)
      toast.success('車輛已刪除')
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '刪除失敗')
    }
  }

  const employeeName = (id?: string) => {
    if (!id) return '—'
    return employees.find((e) => e.id === id)?.name ?? id
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">車輛管理</h2>
          <p className="text-sm text-muted-foreground">檢視、新增、編輯、刪除車輛</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          <Plus className="mr-2 size-4" />
          新增車輛
        </Button>
      </div>

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>車牌</TableHead>
              <TableHead>車型</TableHead>
              <TableHead>年份</TableHead>
              <TableHead>狀態</TableHead>
              <TableHead>指派員工</TableHead>
              <TableHead className="w-[60px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  載入中…
                </TableCell>
              </TableRow>
            ) : vehicles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  尚無車輛資料
                </TableCell>
              </TableRow>
            ) : (
              vehicles.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="font-medium">{v.plateNumber}</TableCell>
                  <TableCell>{v.model}</TableCell>
                  <TableCell>{v.year}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[v.status]}>{VEHICLE_STATUS_LABEL[v.status]}</Badge>
                  </TableCell>
                  <TableCell>{employeeName(v.assignedTo)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(v)
                            setFormOpen(true)
                          }}
                        >
                          編輯
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setConfirmDelete(v)}>
                          刪除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <VehicleFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditing(null)
        }}
        vehicle={editing}
        employees={employees}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteDialog
        open={!!confirmDelete}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
        description={confirmDelete ? `確定要刪除車牌 ${confirmDelete.plateNumber} 的車輛嗎？` : ''}
        onConfirm={handleDelete}
      />
    </div>
  )
}
