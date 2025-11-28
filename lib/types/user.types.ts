/**
 * Tipos relacionados a usuários
 */

import type { Tenant } from "./tenant.types"
import type { Plan } from "./plan.types"

/**
 * Interface para um usuário
 */
export interface User {
  id: string
  name: string
  email: string
  role: "USER" | "SYSTEM_ADM" | "SALES"
  tenantId: string | null
  tenantName?: string
  active: boolean
  resetPasswordToken?: string | null
  resetPasswordExpiresAt?: string | null
  createdAt: string
  updatedAt: string
}

/**
 * Interface para usuário com informações completas do tenant e plano
 * Retornada pelo endpoint GET /users/{id}/with-tenant-and-plan
 */
export interface UserWithTenantAndPlan extends User {
  tenant: Tenant & {
    plan: Plan | null
  }
}

/**
 * Interface para usuário USER com informações do tenant
 * Retornada pelo endpoint GET /users/with-tenant
 */
export interface UserWithTenant extends User {
  tenant: Tenant
}

/**
 * Interface para criação de usuário administrativo (SYSTEM_ADM ou SALES)
 * Usado no endpoint POST /users/admin
 */
export interface CreateAdminUserData {
  name: string
  email: string
  password: string
  role: "SYSTEM_ADM" | "SALES"
}

/**
 * Interface para criação de um novo usuário
 */
export interface CreateUserData {
  name: string
  email: string
  password: string
  role?: "USER" | "SYSTEM_ADM" | "SALES"
  tenantName?: string
}

/**
 * Interface para dados de atualização de usuário cliente
 * Todos os campos são opcionais
 */
export interface UpdateUserData {
  name?: string
  password?: string
  active?: boolean
  tenantName?: string
}

/**
 * Interface para atualização do próprio perfil do usuário
 * Usado pelo endpoint PATCH /users/profile
 * Todos os campos são opcionais
 */
export interface UpdateProfileData {
  name?: string
  password?: string
  tenantName?: string
}

/**
 * Interface para atualização do perfil de usuários internos (SALES/SYSTEM_ADM)
 * Usado pelo endpoint PATCH /users/internal/profile
 * Todos os campos são opcionais
 */
export interface UpdateInternalProfileData {
  name?: string
  password?: string
}

/**
 * Interface para alteração de role de usuários internos
 * Usado pelo endpoint PATCH /users/internal/{id}/role
 * Permite alterar entre SALES e SYSTEM_ADM
 */
export interface UpdateInternalRoleData {
  role: "SALES" | "SYSTEM_ADM"
}

/**
 * Interface para resposta paginada de usuários
 */
export interface PaginatedUsersResponse {
  users: User[]
  total: number
  page: number
  limit: number
  totalPages: number
}

/**
 * Interface para filtros de busca de usuários
 */
export interface UserFilters {
  page?: number
  limit?: number
  search?: string
  role?: "USER" | "SYSTEM_ADM" | "SALES"
  active?: boolean
}

/**
 * Interface para estatísticas de usuários por role
 */
export interface UserRoleStats {
  role: "USER" | "SYSTEM_ADM" | "SALES"
  count: number
}

/**
 * Interface para estatísticas gerais de usuários
 */
export interface UserStats {
  total: number
  byRole: UserRoleStats[]
}
