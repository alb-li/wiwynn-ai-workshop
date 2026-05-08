export type Role = 'admin' | 'user'

export interface User {
  id: string
  username: string
  name: string
  role: Role
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  role: Role
  name: string
}
