/**
 * Serviço de Tenants
 *
 * Gerencia operações relacionadas a tenants:
 * - Associar plano a tenant
 *
 * Permissões:
 * - SYSTEM_ADM: pode gerenciar todos os tenants
 * - SALES: pode gerenciar tenants de seus clientes
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type {
  Tenant,
  AssignPlanData,
  TenantPlanStatus,
  AISettingsResponse,
  UpdateAISettingsData
} from "@/lib/types"

/**
 * Classe TenantService
 *
 * Gerencia todas as operações relacionadas a tenants
 */
class TenantService {
  /**
   * Busca um tenant por ID
   *
   * Endpoint: GET /tenants/{id}
   *
   * @param tenantId - ID do tenant
   * @returns Promise com dados do tenant
   *
   * @example
   * const tenant = await tenantService.getTenantById("tenant-123")
   * if (tenant.planId) {
   *   // Tenant tem plano ativo
   * }
   */
  async getTenantById(tenantId: string): Promise<Tenant> {
    return httpClient.get<Tenant>(
      API_ENDPOINTS.tenants.getById(tenantId),
      true
    )
  }

  /**
   * Associa um plano a um tenant
   *
   * Endpoint: PATCH /tenants/{id}/plan
   * Registra automaticamente o histórico de planos
   *
   * Permissões:
   * - SYSTEM_ADM e SALES podem usar
   *
   * @param tenantId - ID do tenant
   * @param data - Dados com o planId a ser associado
   * @returns Promise com tenant atualizado
   *
   * @example
   * const tenant = await tenantService.assignPlan("tenant-123", {
   *   planId: "plan-456"
   * })
   */
  async assignPlan(tenantId: string, data: AssignPlanData): Promise<Tenant> {
    return httpClient.patch<Tenant>(
      API_ENDPOINTS.tenants.assignPlan(tenantId),
      data,
      true
    )
  }

  /**
   * Lista todos os tenants
   *
   * Endpoint: GET /tenants
   * Retorna todos os tenants cadastrados no sistema
   *
   * Permissões:
   * - SYSTEM_ADM e SALES podem acessar
   *
   * @returns Promise com lista de tenants
   *
   * @example
   * const tenants = await tenantService.listTenants()
   */
  async listTenants(): Promise<Tenant[]> {
    return httpClient.get<Tenant[]>(API_ENDPOINTS.tenants.list, true)
  }

  /**
   * Obtém o status do plano de um tenant
   *
   * Endpoint: GET /tenants/{id}/status
   * Retorna informações detalhadas sobre o uso do plano
   *
   * Permissões:
   * - SYSTEM_ADM e SALES podem acessar
   *
   * @param tenantId - ID do tenant
   * @returns Promise com status do plano
   *
   * @example
   * const status = await tenantService.getTenantStatus("tenant-123")
   * console.log(`Uso: ${status.usagePercentage}%`)
   */
  async getTenantStatus(tenantId: string): Promise<TenantPlanStatus> {
    return httpClient.get<TenantPlanStatus>(
      API_ENDPOINTS.tenants.getStatus(tenantId),
      true
    )
  }

  /**
   * Obtém o status do plano do próprio tenant (USER)
   *
   * Endpoint: GET /tenants/me/status
   * Retorna informações sobre o uso do plano do tenant do usuário logado
   *
   * Permissões:
   * - Usuários USER podem acessar
   *
   * @returns Promise com status do plano
   *
   * @example
   * const status = await tenantService.getMyTenantStatus()
   * if (status.limitReached) {
   *   alert("Limite de mensagens atingido!")
   * }
   */
  async getMyTenantStatus(): Promise<TenantPlanStatus> {
    return httpClient.get<TenantPlanStatus>(
      API_ENDPOINTS.tenants.getMyStatus,
      true
    )
  }

  /**
   * Obtém as configurações de IA do próprio tenant
   *
   * Endpoint: GET /tenants/me/ai-settings
   * Retorna configurações personalizadas do agente de IA
   *
   * Permissões:
   * - Usuários USER podem acessar
   *
   * @returns Promise com configurações de IA
   *
   * @example
   * const settings = await tenantService.getAISettings()
   * console.log(settings.aiAgentName) // "Dr. Silva Virtual"
   */
  async getAISettings(): Promise<AISettingsResponse> {
    return httpClient.get<AISettingsResponse>(
      API_ENDPOINTS.tenants.getAISettings,
      true
    )
  }

  /**
   * Atualiza as configurações de IA do próprio tenant
   *
   * Endpoint: PATCH /tenants/me/ai-settings
   * Permite personalizar nome do agente, informações do escritório
   *
   * Permissões:
   * - Usuários USER podem atualizar
   *
   * @param data - Dados de configuração (todos opcionais)
   * @returns Promise com configurações atualizadas
   *
   * @example
   * const updated = await tenantService.updateAISettings({
   *   aiAgentName: "Dr. Silva Virtual",
   *   lawFirmName: "Silva & Advogados",
   *   practiceAreas: "Direito Civil, Direito Trabalhista"
   * })
   */
  async updateAISettings(data: UpdateAISettingsData): Promise<AISettingsResponse> {
    return httpClient.patch<AISettingsResponse>(
      API_ENDPOINTS.tenants.updateAISettings,
      data,
      true
    )
  }
}

// Exporta uma instância única (singleton)
export const tenantService = new TenantService()
