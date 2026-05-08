import type { Role } from '@/types/auth'

const TOKEN_KEY = 'token'
const ROLE_KEY = 'role'
const NAME_KEY = 'name'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getRole(): Role | null {
  const value = localStorage.getItem(ROLE_KEY)
  return value === 'admin' || value === 'user' ? value : null
}

export function getName(): string | null {
  return localStorage.getItem(NAME_KEY)
}

export function setSession(payload: { token: string; role: Role; name: string }) {
  localStorage.setItem(TOKEN_KEY, payload.token)
  localStorage.setItem(ROLE_KEY, payload.role)
  localStorage.setItem(NAME_KEY, payload.name)
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(ROLE_KEY)
  localStorage.removeItem(NAME_KEY)
}

export function isAuthenticated(): boolean {
  return !!getToken()
}

export function isAdmin(): boolean {
  return getRole() === 'admin'
}
