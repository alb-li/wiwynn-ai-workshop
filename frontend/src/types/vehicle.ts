export type VehicleStatus = 'in_use' | 'available' | 'in_maintenance' | 'retired'

export const VEHICLE_STATUS_LABEL: Record<VehicleStatus, string> = {
  in_use: '使用中',
  available: '可用',
  in_maintenance: '維修中',
  retired: '已退役',
}

export interface Vehicle {
  id: string
  plateNumber: string
  model: string
  year: number
  status: VehicleStatus
  assignedTo?: string
}

export type VehicleInput = Omit<Vehicle, 'id'>
