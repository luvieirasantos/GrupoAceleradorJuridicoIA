/**
 * Tipos relacionados ao histórico de planos do tenant
 */

/**
 * Interface para informações resumidas do plano no histórico
 */
export interface PlanSummary {
  name: string
  messageLimit: number
  price: number
}

/**
 * Interface para um registro de histórico de plano do tenant
 */
export interface TenantPlanHistory {
  id: string
  tenantId: string
  planId: string
  plan: PlanSummary
  startDate: string
  endDate: string | null
  messagesSentDuringPeriod: number
  isActive: boolean
  createdAt: string
}
