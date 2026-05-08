import { MoreHorizontal, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { createEmployee, deleteEmployee, listEmployees, updateEmployee } from '@/api/employees'
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog'
import EmployeeFormDialog from '@/components/EmployeeFormDialog'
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
import type { Employee, EmployeeInput } from '@/types/employee'

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Employee | null>(null)

  const refresh = () => listEmployees().then(setEmployees)

  useEffect(() => {
    listEmployees()
      .then(setEmployees)
      .catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : '載入員工失敗')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (input: EmployeeInput) => {
    try {
      if (editing) {
        await updateEmployee(editing.id, input)
        toast.success('員工已更新')
      } else {
        await createEmployee(input)
        toast.success('員工已新增')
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
      await deleteEmployee(confirmDelete.id)
      toast.success('員工已刪除')
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '刪除失敗')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">員工管理</h2>
          <p className="text-sm text-muted-foreground">僅管理者可檢視與編輯</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          <Plus className="mr-2 size-4" />
          新增員工
        </Button>
      </div>

      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>姓名</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>部門</TableHead>
              <TableHead>職位</TableHead>
              <TableHead>入職日期</TableHead>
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
            ) : employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  尚無員工資料
                </TableCell>
              </TableRow>
            ) : (
              employees.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.name}</TableCell>
                  <TableCell>{e.email}</TableCell>
                  <TableCell>{e.department}</TableCell>
                  <TableCell>{e.position}</TableCell>
                  <TableCell>{e.hiredAt}</TableCell>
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
                            setEditing(e)
                            setFormOpen(true)
                          }}
                        >
                          編輯
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setConfirmDelete(e)}>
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

      <EmployeeFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditing(null)
        }}
        employee={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteDialog
        open={!!confirmDelete}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
        description={confirmDelete ? `確定要刪除員工 ${confirmDelete.name} 嗎？` : ''}
        onConfirm={handleDelete}
      />
    </div>
  )
}
