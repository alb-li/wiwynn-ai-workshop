export type ActivityEventType =
  | 'login.success'
  | 'login.failure'
  | 'vehicle.create'
  | 'vehicle.update'
  | 'vehicle.delete'
  | 'employee.create'
  | 'employee.update'
  | 'employee.delete'

export type ActivityTargetType = 'vehicle' | 'employee' | null

export interface ActivityEvent {
  id: string
  type: ActivityEventType
  actor: string
  targetType: ActivityTargetType
  targetId: string | null
  summary: string
  createdAt: string
}

export interface ActivityLogQuery {
  type?: ActivityEventType[]
  actor?: string
  from?: string
  to?: string
  page?: number
  pageSize?: number
}

export interface ActivityLogResponse {
  items: ActivityEvent[]
  total: number
  page: number
  pageSize: number
}
