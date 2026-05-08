import { http, HttpResponse } from 'msw'
import { db } from '@/mocks/db'
import type {
  ActivityEvent,
  ActivityEventType,
  ActivityLogResponse,
} from '@/types/activity-log'

const VALID_TYPES: ActivityEventType[] = [
  'login.success',
  'login.failure',
  'vehicle.create',
  'vehicle.update',
  'vehicle.delete',
  'employee.create',
  'employee.update',
  'employee.delete',
]

function isValidType(value: string): value is ActivityEventType {
  return (VALID_TYPES as string[]).includes(value)
}

export const activityLogHandlers = [
  http.get('/api/activity-log', ({ request }) => {
    const url = new URL(request.url)
    const typeParam = url.searchParams.get('type')
    const actor = url.searchParams.get('actor')
    const from = url.searchParams.get('from')
    const to = url.searchParams.get('to')
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1') || 1)
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? '20') || 20)

    const types = typeParam
      ? typeParam.split(',').map((s) => s.trim()).filter(isValidType)
      : null

    const filtered = db.events.filter((e: ActivityEvent) => {
      if (types && !types.includes(e.type)) return false
      if (actor && e.actor !== actor) return false
      if (from && e.createdAt < from) return false
      if (to && e.createdAt > `${to}T23:59:59.999Z`) return false
      return true
    })

    const sorted = [...filtered].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    const total = sorted.length
    const start = (page - 1) * pageSize
    const items = sorted.slice(start, start + pageSize)

    return HttpResponse.json<ActivityLogResponse>({ items, total, page, pageSize })
  }),
]
