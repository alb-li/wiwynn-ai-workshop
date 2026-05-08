import { http, HttpResponse } from 'msw'
import { pushEvent } from '@/mocks/db'
import { encodeToken } from '@/mocks/util'
import type { LoginRequest, LoginResponse } from '@/types/auth'

export const authHandlers = [
  http.post('/api/login', async ({ request }) => {
    const body = (await request.json()) as LoginRequest
    const username = body?.username?.trim() ?? ''

    if (!username || !body?.password?.trim()) {
      pushEvent({
        type: 'login.failure',
        actor: username || 'unknown',
        targetType: null,
        targetId: null,
        summary: '登入失敗',
      })
      return HttpResponse.json({ message: '帳號或密碼不可為空' }, { status: 401 })
    }

    const isAdmin = username === 'admin'
    pushEvent({
      type: 'login.success',
      actor: username,
      targetType: null,
      targetId: null,
      summary: `${username} 登入成功`,
    })

    return HttpResponse.json<LoginResponse>({
      token: encodeToken(username),
      role: isAdmin ? 'admin' : 'user',
      name: isAdmin ? 'Admin' : username,
    })
  }),
]
