import { request } from '@/api/client'
import type { Employee, EmployeeInput } from '@/types/employee'

export const listEmployees = () => request<Employee[]>('/api/employees')

export const createEmployee = (input: EmployeeInput) =>
  request<Employee>('/api/employees', {
    method: 'POST',
    body: JSON.stringify(input),
  })

export const updateEmployee = (id: string, input: Partial<EmployeeInput>) =>
  request<Employee>(`/api/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })

export const deleteEmployee = (id: string) =>
  request<void>(`/api/employees/${id}`, { method: 'DELETE' })
