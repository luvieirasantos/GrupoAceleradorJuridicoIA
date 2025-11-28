/**
 * Tipos e interfaces relacionadas a planos
 */

/**
 * Enum para os tipos de plano
 */
export enum PlanType {
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE',
  CUSTOM = 'CUSTOM',
}

/**
 * Interface representando um plano
 */
export interface Plan {
  id: string
  name: string
  messageLimit: number
  price: number
  planType: PlanType
  isActive: boolean
  isPublic: boolean
  createdAt: string
  updatedAt: string
}

/**
 * Dados para criar um novo plano
 */
export interface CreatePlanData {
  name: string
  messageLimit: number
  price: number
  planType: PlanType
  isActive?: boolean
  isPublic?: boolean
}

/**
 * Dados para atualizar um plano existente
 */
export interface UpdatePlanData {
  name?: string
  messageLimit?: number
  price?: number
  planType?: PlanType
  isActive?: boolean
  isPublic?: boolean
}

/**
 * Filtros para listagem de planos
 */
export interface PlanFilters {
  includeInactive?: boolean
  includePrivate?: boolean
}

/**
 * Dados para solicitar plano customizado
 */
export interface RequestCustomPlanData {
  name: string
  email: string
  phone: string
  officeName: string
  message: string
}
