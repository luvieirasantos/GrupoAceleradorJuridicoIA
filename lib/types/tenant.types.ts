/**
 * Tipos relacionados a tenants
 */

/**
 * Interface para um tenant
 */
export interface Tenant {
  id: string
  name: string
  userId: string
  planId: string | null
  messagesSent: number
  createdAt: string
  updatedAt: string
}

/**
 * Interface para associar plano a um tenant
 */
export interface AssignPlanData {
  planId: string
}

/**
 * Interface para o status do plano de um tenant
 * Retornada pelos endpoints GET /tenants/{id}/status e GET /tenants/me/status
 */
export interface TenantPlanStatus {
  tenantId: string
  tenantName: string
  currentPlan: {
    id: string
    name: string
    messageLimit: number
    price: number
  }
  messagesSent: number
  messagesRemaining: number
  usagePercentage: number
  limitReached: boolean
  renewalDate: string
  daysUntilRenewal: number
}

/**
 * Interface para as configurações de IA do tenant
 * Retornada pelo endpoint GET /tenants/me/ai-settings
 */
export interface AISettingsResponse {
  aiAgentName: string
  lawFirmName: string
  lawyerName: string
  practiceAreas: string
  messageGroupingTimeout: number
  aiEnabled: boolean
}

/**
 * Interface para atualizar as configurações de IA do tenant
 * Enviada pelo endpoint PATCH /tenants/me/ai-settings
 * Todos os campos são opcionais
 */
export interface UpdateAISettingsData {
  aiAgentName?: string
  lawFirmName?: string
  lawyerName?: string
  practiceAreas?: string
}
