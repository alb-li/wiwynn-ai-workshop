import { http, HttpResponse } from 'msw'
import type { LoginRequest, LoginResponse } from '@/types/auth'

export const authHandlers = [
  http.post('/api/login', async ({ request }) => {
    const body = (await request.json()) as LoginRequest

    if (!body?.username?.trim() || !body?.password?.trim()) {
      return HttpResponse.json({ message: '帳號或密碼不可為空' }, { status: 401 })
    }

    if (body.username === 'admin') {
      return HttpResponse.json<LoginResponse>({
        token: 'mock-admin-token',
        role: 'admin',
        name: 'Admin',
      })
    }

    return HttpResponse.json<LoginResponse>({
      token: 'mock-user-token',
      role: 'user',
      name: body.username,
    })
  }),
]
