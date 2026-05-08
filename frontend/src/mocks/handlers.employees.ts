import { http, HttpResponse } from 'msw'
import { db, nextId } from '@/mocks/db'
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
    return HttpResponse.json(db.employees[idx])
  }),

  http.delete('/api/employees/:id', ({ params }) => {
    const idx = db.employees.findIndex((e) => e.id === params.id)
    if (idx === -1) return HttpResponse.json({ message: '找不到員工' }, { status: 404 })
    db.employees.splice(idx, 1)
    return new HttpResponse(null, { status: 204 })
  }),
]
