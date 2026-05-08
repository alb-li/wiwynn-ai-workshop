import { request } from '@/api/client'
import type { Vehicle, VehicleInput } from '@/types/vehicle'

export const listVehicles = () => request<Vehicle[]>('/api/vehicles')

export const createVehicle = (input: VehicleInput) =>
  request<Vehicle>('/api/vehicles', {
    method: 'POST',
    body: JSON.stringify(input),
  })

export const updateVehicle = (id: string, input: Partial<VehicleInput>) =>
  request<Vehicle>(`/api/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })

export const deleteVehicle = (id: string) =>
  request<void>(`/api/vehicles/${id}`, { method: 'DELETE' })
