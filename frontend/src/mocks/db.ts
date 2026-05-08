import type { ActivityEvent } from '@/types/activity-log'
import type { Employee } from '@/types/employee'
import type { Vehicle } from '@/types/vehicle'

export const db = {
  vehicles: [
    { id: 'v1', plateNumber: 'ABC-1234', model: 'Toyota Hilux', year: 2022, status: 'in_use', assignedTo: 'e1' },
    { id: 'v2', plateNumber: 'BCD-2345', model: 'Ford Ranger', year: 2021, status: 'available' },
    { id: 'v3', plateNumber: 'CDE-3456', model: 'Nissan Navara', year: 2023, status: 'in_maintenance' },
    { id: 'v4', plateNumber: 'DEF-4567', model: 'Mitsubishi Triton', year: 2020, status: 'retired' },
    { id: 'v5', plateNumber: 'EFG-5678', model: 'Toyota Hilux', year: 2024, status: 'in_use', assignedTo: 'e2' },
    { id: 'v6', plateNumber: 'FGH-6789', model: 'Isuzu D-Max', year: 2022, status: 'available' },
  ] as Vehicle[],

  employees: [
    { id: 'e1', name: '王小明', email: 'ming@example.com', department: '物流部', position: '司機', hiredAt: '2020-03-15' },
    { id: 'e2', name: '李美華', email: 'meihua@example.com', department: '物流部', position: '司機', hiredAt: '2021-06-01' },
    { id: 'e3', name: '張志強', email: 'zhiqiang@example.com', department: '維修部', position: '技師', hiredAt: '2019-11-20' },
    { id: 'e4', name: '陳雅婷', email: 'yating@example.com', department: '管理部', position: '車隊管理', hiredAt: '2022-01-10' },
    { id: 'e5', name: '林建國', email: 'jianguo@example.com', department: '物流部', position: '組長', hiredAt: '2018-09-05' },
  ] as Employee[],

  events: [] as ActivityEvent[],
}

export function nextId(prefix: 'v' | 'e' | 'a'): string {
  const arr = prefix === 'v' ? db.vehicles : prefix === 'e' ? db.employees : db.events
  const max = arr.reduce((acc, item) => {
    const n = Number(item.id.slice(1))
    return Number.isFinite(n) && n > acc ? n : acc
  }, 0)
  return `${prefix}${max + 1}`
}

export function pushEvent(event: Omit<ActivityEvent, 'id' | 'createdAt'>): ActivityEvent {
  const created: ActivityEvent = {
    ...event,
    id: nextId('a'),
    createdAt: new Date().toISOString(),
  }
  db.events.push(created)
  return created
}
