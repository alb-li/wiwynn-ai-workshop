import { request } from '@/api/client'
import type { ActivityLogQuery, ActivityLogResponse } from '@/types/activity-log'

export function listActivityLog(query: ActivityLogQuery = {}): Promise<ActivityLogResponse> {
  const params = new URLSearchParams()
  if (query.type && query.type.length > 0) params.set('type', query.type.join(','))
  if (query.actor) params.set('actor', query.actor)
  if (query.from) params.set('from', query.from)
  if (query.to) params.set('to', query.to)
  if (query.page) params.set('page', String(query.page))
  if (query.pageSize) params.set('pageSize', String(query.pageSize))

  const qs = params.toString()
  return request<ActivityLogResponse>(`/api/activity-log${qs ? `?${qs}` : ''}`)
}
