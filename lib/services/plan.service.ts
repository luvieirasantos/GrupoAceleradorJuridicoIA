/**
 * Serviço de Planos
 *
 * Centraliza toda a lógica de negócio relacionada a planos,
 * incluindo listagem, criação, atualização e gerenciamento.
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type {
  Plan,
  CreatePlanData,
  UpdatePlanData,
  PlanFilters,
  RequestCustomPlanData,
} from "@/lib/types/plan.types"

/**
 * Classe PlanService
 *
 * Implementa operações de planos usando o httpClient
 */
class PlanService {
  /**
   * Lista todos os planos públicos (para exibir na home)
   *
   * @returns Lista de planos públicos ativos
   * @throws ApiError se houver erro na requisição
   */
  async getPublicPlans(): Promise<Plan[]> {
    // Nota: Endpoint público mas ainda requer autenticação na API
    const response = await httpClient.get<Plan[]>(API_ENDPOINTS.plans.public, false)
    return response
  }

  /**
   * Lista todos os planos com filtros (requer autenticação)
   *
   * @param filters - Filtros opcionais para a listagem
   * @returns Lista de planos
   * @throws ApiError se houver erro na requisição
   */
  async listPlans(filters?: PlanFilters): Promise<Plan[]> {
    const params = new URLSearchParams()

    if (filters?.includeInactive) {
      params.append("includeInactive", "true")
    }

    if (filters?.includePrivate) {
      params.append("includePrivate", "true")
    }

    const url = params.toString()
      ? `${API_ENDPOINTS.plans.list}?${params.toString()}`
      : API_ENDPOINTS.plans.list

    const response = await httpClient.get<Plan[]>(url, true)
    return response
  }

  /**
   * Lista todos os planos (admin only)
   *
   * @param includeInactive - Incluir planos inativos
   * @returns Lista de todos os planos
   * @throws ApiError se houver erro na requisição
   */
  async listAllPlans(includeInactive?: boolean): Promise<Plan[]> {
    const params = new URLSearchParams()

    if (includeInactive) {
      params.append("includeInactive", "true")
    }

    const url = params.toString()
      ? `${API_ENDPOINTS.plans.adminAll}?${params.toString()}`
      : API_ENDPOINTS.plans.adminAll

    const response = await httpClient.get<Plan[]>(url, true)
    return response
  }

  /**
   * Busca um plano por ID
   *
   * @param id - UUID do plano
   * @returns Dados do plano
   * @throws ApiError se o plano não for encontrado
   */
  async getPlanById(id: string): Promise<Plan> {
    const response = await httpClient.get<Plan>(API_ENDPOINTS.plans.getById(id), true)
    return response
  }

  /**
   * Cria um novo plano
   *
   * @param data - Dados do plano a ser criado
   * @returns Plano criado
   * @throws ApiError se houver erro na criação
   */
  async createPlan(data: CreatePlanData): Promise<Plan> {
    const response = await httpClient.post<Plan>(
      API_ENDPOINTS.plans.create,
      data,
      true
    )
    return response
  }

  /**
   * Atualiza um plano existente
   *
   * @param id - UUID do plano
   * @param data - Dados a serem atualizados
   * @returns Plano atualizado
   * @throws ApiError se houver erro na atualização
   */
  async updatePlan(id: string, data: UpdatePlanData): Promise<Plan> {
    const response = await httpClient.patch<Plan>(
      API_ENDPOINTS.plans.update(id),
      data,
      true
    )
    return response
  }

  /**
   * Remove um plano
   *
   * @param id - UUID do plano
   * @throws ApiError se houver erro na remoção
   */
  async deletePlan(id: string): Promise<void> {
    await httpClient.delete(API_ENDPOINTS.plans.delete(id), true)
  }

  /**
   * Desativa um plano
   *
   * @param id - UUID do plano
   * @returns Plano desativado
   * @throws ApiError se houver erro
   */
  async deactivatePlan(id: string): Promise<Plan> {
    const response = await httpClient.patch<Plan>(
      API_ENDPOINTS.plans.deactivate(id),
      {},
      true
    )
    return response
  }

  /**
   * Ativa um plano
   *
   * @param id - UUID do plano
   * @returns Plano ativado
   * @throws ApiError se houver erro
   */
  async activatePlan(id: string): Promise<Plan> {
    const response = await httpClient.patch<Plan>(
      API_ENDPOINTS.plans.activate(id),
      {},
      true
    )
    return response
  }

  /**
   * Solicita um plano customizado
   *
   * Endpoint: POST /plans/request-custom
   * Envia formulário de contato para solicitar plano personalizado
   *
   * @param data - Dados do formulário de solicitação
   * @throws ApiError se houver erro no envio
   *
   * @example
   * await planService.requestCustomPlan({
   *   name: "João Silva",
   *   email: "joao@escritorio.com.br",
   *   phone: "(11) 98765-4321",
   *   officeName: "Escritório Silva & Advogados",
   *   message: "Precisamos de um plano com 10.000 mensagens"
   * })
   */
  async requestCustomPlan(data: RequestCustomPlanData): Promise<void> {
    await httpClient.post(
      API_ENDPOINTS.plans.requestCustom,
      data,
      false // Endpoint público, não requer autenticação
    )
  }
}

/**
 * Instância singleton do serviço de planos
 * Exporta para uso em toda a aplicação
 */
export const planService = new PlanService()
