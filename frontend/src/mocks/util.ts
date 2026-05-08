const TOKEN_PREFIX = 'mock-token:'

export function encodeToken(username: string): string {
  return `${TOKEN_PREFIX}${username}`
}

export function actorFromRequest(request: Request): string {
  const auth = request.headers.get('Authorization')
  if (!auth) return 'unknown'
  const match = auth.match(/^Bearer\s+(.+)$/)
  if (!match) return 'unknown'
  const token = match[1]
  if (!token.startsWith(TOKEN_PREFIX)) return 'unknown'
  const actor = token.slice(TOKEN_PREFIX.length)
  return actor || 'unknown'
}
