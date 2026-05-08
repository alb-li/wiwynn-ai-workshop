import { http, HttpResponse } from 'msw'
import { db } from '@/mocks/db'
import type { VehicleStatus } from '@/types/vehicle'

const ALL_STATUSES: VehicleStatus[] = ['in_use', 'available', 'in_maintenance', 'retired']

export const statsHandlers = [
  http.get('/api/stats', () => {
    const totalVehicles = db.vehicles.length
    const inUse = db.vehicles.filter((v) => v.status === 'in_use').length
    const inMaintenance = db.vehicles.filter((v) => v.status === 'in_maintenance').length
    const totalEmployees = db.employees.length

    const statusBreakdown = ALL_STATUSES.map((status) => ({
      status,
      count: db.vehicles.filter((v) => v.status === status).length,
    }))

    return HttpResponse.json({
      totalVehicles,
      inUse,
      inMaintenance,
      totalEmployees,
      statusBreakdown,
    })
  }),
]
