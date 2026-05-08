import { request } from '@/api/client'
import type { VehicleStatus } from '@/types/vehicle'

export interface DashboardStats {
  totalVehicles: number
  inUse: number
  inMaintenance: number
  totalEmployees: number
  statusBreakdown: Array<{ status: VehicleStatus; count: number }>
}

export const getDashboardStats = () => request<DashboardStats>('/api/stats')
