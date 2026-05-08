import { useEffect, useState, type FormEvent } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { VEHICLE_STATUS_LABEL, type Vehicle, type VehicleInput, type VehicleStatus } from '@/types/vehicle'
import type { Employee } from '@/types/employee'

const STATUSES: VehicleStatus[] = ['in_use', 'available', 'in_maintenance', 'retired']

interface VehicleFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vehicle: Vehicle | null
  employees: Employee[]
  onSubmit: (input: VehicleInput) => Promise<void>
}

const NONE_VALUE = '__none__'

const emptyInput: VehicleInput = {
  plateNumber: '',
  model: '',
  year: new Date().getFullYear(),
  status: 'available',
  assignedTo: undefined,
}

export default function VehicleFormDialog({
  open,
  onOpenChange,
  vehicle,
  employees,
  onSubmit,
}: VehicleFormDialogProps) {
  const [form, setForm] = useState<VehicleInput>(emptyInput)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm(vehicle ? { ...vehicle } : emptyInput)
    }
  }, [open, vehicle])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit({
        ...form,
        plateNumber: form.plateNumber.trim(),
        model: form.model.trim(),
        year: Number(form.year),
        assignedTo: form.assignedTo || undefined,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{vehicle ? '編輯車輛' : '新增車輛'}</DialogTitle>
          <DialogDescription>填寫下列車輛資訊。</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="plateNumber">車牌號碼</Label>
            <Input
              id="plateNumber"
              value={form.plateNumber}
              onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
              required
              pattern="[A-Za-z0-9-]+"
              placeholder="ABC-1234"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="model">車型</Label>
            <Input
              id="model"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="year">年份</Label>
              <Input
                id="year"
                type="number"
                min={1990}
                max={2100}
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">狀態</Label>
              <Select
                value={form.status}
                onValueChange={(value) => setForm({ ...form, status: value as VehicleStatus })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {VEHICLE_STATUS_LABEL[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="assignedTo">指派員工</Label>
            <Select
              value={form.assignedTo ?? NONE_VALUE}
              onValueChange={(value) =>
                setForm({ ...form, assignedTo: value === NONE_VALUE ? undefined : value })
              }
            >
              <SelectTrigger id="assignedTo">
                <SelectValue placeholder="未指派" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE_VALUE}>未指派</SelectItem>
                {employees.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}（{e.department}）
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              取消
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? '儲存中…' : '儲存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
