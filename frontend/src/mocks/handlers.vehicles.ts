import { http, HttpResponse } from 'msw'
import { db, nextId, pushEvent } from '@/mocks/db'
import { actorFromRequest } from '@/mocks/util'
import type { Vehicle, VehicleInput } from '@/types/vehicle'

export const vehicleHandlers = [
  http.get('/api/vehicles', () => HttpResponse.json(db.vehicles)),

  http.post('/api/vehicles', async ({ request }) => {
    const input = (await request.json()) as VehicleInput
    const duplicate = db.vehicles.some((v) => v.plateNumber === input.plateNumber)
    if (duplicate) {
      return HttpResponse.json({ message: '車牌已存在' }, { status: 400 })
    }
    const created: Vehicle = { id: nextId('v'), ...input }
    db.vehicles.push(created)
    pushEvent({
      type: 'vehicle.create',
      actor: actorFromRequest(request),
      targetType: 'vehicle',
      targetId: created.id,
      summary: `新增車輛 ${created.plateNumber}`,
    })
    return HttpResponse.json(created, { status: 201 })
  }),

  http.put('/api/vehicles/:id', async ({ request, params }) => {
    const input = (await request.json()) as Partial<VehicleInput>
    const idx = db.vehicles.findIndex((v) => v.id === params.id)
    if (idx === -1) return HttpResponse.json({ message: '找不到車輛' }, { status: 404 })

    if (input.plateNumber && db.vehicles.some((v, i) => i !== idx && v.plateNumber === input.plateNumber)) {
      return HttpResponse.json({ message: '車牌已存在' }, { status: 400 })
    }

    db.vehicles[idx] = { ...db.vehicles[idx], ...input }
    pushEvent({
      type: 'vehicle.update',
      actor: actorFromRequest(request),
      targetType: 'vehicle',
      targetId: db.vehicles[idx].id,
      summary: `編輯車輛 ${db.vehicles[idx].plateNumber}`,
    })
    return HttpResponse.json(db.vehicles[idx])
  }),

  http.delete('/api/vehicles/:id', ({ params, request }) => {
    const idx = db.vehicles.findIndex((v) => v.id === params.id)
    if (idx === -1) return HttpResponse.json({ message: '找不到車輛' }, { status: 404 })
    const removed = db.vehicles[idx]
    db.vehicles.splice(idx, 1)
    pushEvent({
      type: 'vehicle.delete',
      actor: actorFromRequest(request),
      targetType: 'vehicle',
      targetId: removed.id,
      summary: `刪除車輛 ${removed.plateNumber}`,
    })
    return new HttpResponse(null, { status: 204 })
  }),
]
