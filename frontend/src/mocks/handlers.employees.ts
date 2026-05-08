import { http, HttpResponse } from 'msw'
import { db, nextId, pushEvent } from '@/mocks/db'
import { actorFromRequest } from '@/mocks/util'
import type { Employee, EmployeeInput } from '@/types/employee'

export const employeeHandlers = [
  http.get('/api/employees', () => HttpResponse.json(db.employees)),

  http.post('/api/employees', async ({ request }) => {
    const input = (await request.json()) as EmployeeInput
    if (db.employees.some((e) => e.email === input.email)) {
      return HttpResponse.json({ message: 'Email 已存在' }, { status: 400 })
    }
    const created: Employee = { id: nextId('e'), ...input }
    db.employees.push(created)
    pushEvent({
      type: 'employee.create',
      actor: actorFromRequest(request),
      targetType: 'employee',
      targetId: created.id,
      summary: `新增員工 ${created.name}`,
    })
    return HttpResponse.json(created, { status: 201 })
  }),

  http.put('/api/employees/:id', async ({ request, params }) => {
    const input = (await request.json()) as Partial<EmployeeInput>
    const idx = db.employees.findIndex((e) => e.id === params.id)
    if (idx === -1) return HttpResponse.json({ message: '找不到員工' }, { status: 404 })

    if (input.email && db.employees.some((e, i) => i !== idx && e.email === input.email)) {
      return HttpResponse.json({ message: 'Email 已存在' }, { status: 400 })
    }

    db.employees[idx] = { ...db.employees[idx], ...input }
    pushEvent({
      type: 'employee.update',
      actor: actorFromRequest(request),
      targetType: 'employee',
      targetId: db.employees[idx].id,
      summary: `編輯員工 ${db.employees[idx].name}`,
    })
    return HttpResponse.json(db.employees[idx])
  }),

  http.delete('/api/employees/:id', ({ params, request }) => {
    const idx = db.employees.findIndex((e) => e.id === params.id)
    if (idx === -1) return HttpResponse.json({ message: '找不到員工' }, { status: 404 })
    const removed = db.employees[idx]
    db.employees.splice(idx, 1)
    pushEvent({
      type: 'employee.delete',
      actor: actorFromRequest(request),
      targetType: 'employee',
      targetId: removed.id,
      summary: `刪除員工 ${removed.name}`,
    })
    return new HttpResponse(null, { status: 204 })
  }),
]
