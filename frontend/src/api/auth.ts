import { request } from '@/api/client'
import type { LoginRequest, LoginResponse } from '@/types/auth'

export function login(body: LoginRequest): Promise<LoginResponse> {
  return request<LoginResponse>('/api/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}
