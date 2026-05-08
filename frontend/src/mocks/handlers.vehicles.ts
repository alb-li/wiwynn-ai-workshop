import { http, HttpResponse } from 'msw'
import { db, nextId } from '@/mocks/db'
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
    return HttpResponse.json(db.vehicles[idx])
  }),

  http.delete('/api/vehicles/:id', ({ params }) => {
    const idx = db.vehicles.findIndex((v) => v.id === params.id)
    if (idx === -1) return HttpResponse.json({ message: '找不到車輛' }, { status: 404 })
    db.vehicles.splice(idx, 1)
    return new HttpResponse(null, { status: 204 })
  }),
]
