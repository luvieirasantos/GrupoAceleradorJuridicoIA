/**
 * Serviço de Histórico de Planos do Tenant
 *
 * Gerencia operações relacionadas ao histórico de planos:
 * - Buscar histórico de planos de um tenant
 *
 * Permissões:
 * - SYSTEM_ADM: pode acessar histórico de qualquer tenant
 * - SALES: pode acessar histórico de tenants que gerencia
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type { TenantPlanHistory } from "@/lib/types"

/**
 * Classe TenantPlanHistoryService
 *
 * Gerencia todas as operações relacionadas ao histórico de planos
 */
class TenantPlanHistoryService {
  /**
   * Busca o histórico de planos de um tenant
   *
   * Endpoint: GET /tenant-plan-history/tenant/{tenantId}
   * Retorna lista com todos os planos do tenant (upgrades, downgrades, etc.)
   *
   * Permissões:
   * - SYSTEM_ADM e SALES podem acessar
   *
   * @param tenantId - ID do tenant
   * @returns Promise com lista de histórico de planos
   *
   * @example
   * const history = await tenantPlanHistoryService.getByTenant("123")
   * // [{ id: "...", plan: { name: "Básico", ... }, startDate: "...", ... }]
   */
  async getByTenant(tenantId: string): Promise<TenantPlanHistory[]> {
    return httpClient.get<TenantPlanHistory[]>(
      API_ENDPOINTS.tenantPlanHistory.getByTenant(tenantId),
      true
    )
  }

  /**
   * Busca o histórico de planos do próprio tenant (USER)
   *
   * Endpoint: GET /tenant-plan-history/me
   * Retorna lista com histórico de planos do tenant do usuário autenticado
   *
   * Permissões:
   * - Usuários USER podem acessar
   *
   * @returns Promise com lista de histórico de planos
   *
   * @example
   * const myHistory = await tenantPlanHistoryService.getMyHistory()
   */
  async getMyHistory(): Promise<TenantPlanHistory[]> {
    return httpClient.get<TenantPlanHistory[]>(
      API_ENDPOINTS.tenantPlanHistory.getMyHistory,
      true
    )
  }

  /**
   * Busca o período de plano atualmente ativo de um tenant
   *
   * Endpoint: GET /tenant-plan-history/tenant/{tenantId}/active
   * Retorna o período ativo atual do tenant
   *
   * Permissões:
   * - Apenas SYSTEM_ADM e SALES podem acessar
   *
   * @param tenantId - ID do tenant
   * @returns Promise com período ativo
   *
   * @example
   * const active = await tenantPlanHistoryService.getActivePeriod("123")
   * console.log(`Plano ativo: ${active.plan.name}`)
   */
  async getActivePeriod(tenantId: string): Promise<TenantPlanHistory> {
    return httpClient.get<TenantPlanHistory>(
      API_ENDPOINTS.tenantPlanHistory.getActivePeriod(tenantId),
      true
    )
  }
}

// Exporta uma instância única (singleton)
export const tenantPlanHistoryService = new TenantPlanHistoryService()
