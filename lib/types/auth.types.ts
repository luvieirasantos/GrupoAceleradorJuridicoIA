/**
 * Tipos e interfaces relacionadas à autenticação
 */

/**
 * Dados necessários para realizar login
 */
export interface LoginCredentials {
  email: string
  password: string
}

/**
 * Resposta retornada pelo endpoint de login
 */
export interface LoginResponse {
  access_token: string
  user: {
    id: string
    name: string
    email: string
    role: string
    tenantId: string
  }
}

/**
 * Dados necessários para criar uma nova conta
 */
export interface RegisterData {
  name: string
  tenantName: string
  email: string
  password: string
  role?: string
}

/**
 * Resposta retornada pelo endpoint de cadastro
 */
export interface RegisterResponse {
  access_token: string
  user: {
    id: string
    name: string
    email: string
    role: string
    tenantId: string
  }
  tenant: {
    id: string
    name: string
  }
}

/**
 * Estrutura de erro retornada pela API
 */
export interface ApiError {
  message: string
  statusCode?: number
  errors?: Array<{
    field: string
    message: string
  }>
}
