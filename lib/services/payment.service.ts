/**
 * Serviço de Pagamentos e Assinaturas
 *
 * Centraliza toda a lógica de negócio relacionada a pagamentos,
 * assinaturas e associação de planos.
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type {
  CreateSubscriptionData,
  SubscriptionResponse,
  Subscription,
  Payment,
  UpdateSubscriptionPaymentMethod,
  ChangePlanData,
} from "@/lib/types/payment.types"

/**
 * Classe PaymentService
 *
 * Implementa operações de pagamento e assinatura
 */
class PaymentService {
  /**
   * Cria uma nova assinatura
   *
   * @param data - Dados da assinatura (planId, billingType, cartão, etc.)
   * @returns Dados da assinatura criada
   * @throws ApiError se houver erro na criação
   */
  async createSubscription(data: CreateSubscriptionData): Promise<SubscriptionResponse> {
    const response = await httpClient.post<SubscriptionResponse>(
      API_ENDPOINTS.payments.createSubscription,
      data,
      true
    )
    return response
  }

  /**
   * Associa um plano a um tenant
   *
   * @param tenantId - UUID do tenant
   * @param planId - UUID do plano
   * @throws ApiError se houver erro na associação
   */
  async assignPlanToTenant(tenantId: string, planId: string): Promise<void> {
    await httpClient.patch(
      API_ENDPOINTS.tenants.assignPlan(tenantId),
      { planId },
      true
    )
  }

  /**
   * Lista todas as assinaturas do tenant do usuário autenticado
   *
   * @returns Lista de assinaturas
   * @throws ApiError se houver erro ao buscar
   */
  async listSubscriptions(): Promise<Subscription[]> {
    const response = await httpClient.get<Subscription[]>(
      API_ENDPOINTS.payments.listSubscriptions,
      true
    )
    return response
  }

  /**
   * Busca uma assinatura específica por ID
   *
   * Endpoint: GET /payments/subscriptions/{id}
   * Retorna os detalhes completos de uma assinatura
   *
   * Permissões:
   * - Usuário autenticado pode visualizar apenas suas próprias assinaturas
   *
   * @param id - ID da assinatura
   * @returns Promise com dados da assinatura
   *
   * @example
   * const subscription = await paymentService.getSubscriptionById("sub-123")
   */
  async getSubscriptionById(id: string): Promise<Subscription> {
    return httpClient.get<Subscription>(
      API_ENDPOINTS.payments.getSubscriptionById(id),
      true
    )
  }

  /**
   * Cancela uma assinatura
   *
   * Endpoint: DELETE /payments/subscriptions/{id}
   * Cancela a assinatura ativa do usuário
   *
   * Permissões:
   * - Usuário autenticado pode cancelar apenas suas próprias assinaturas
   *
   * @param id - ID da assinatura
   * @returns Promise<void>
   *
   * @example
   * await paymentService.cancelSubscription("sub-123")
   */
  async cancelSubscription(id: string): Promise<void> {
    await httpClient.delete(
      API_ENDPOINTS.payments.cancelSubscription(id),
      true
    )
  }

  /**
   * Atualiza o método de pagamento de uma assinatura
   *
   * Endpoint: PATCH /payments/subscriptions/{id}/payment-method
   * Permite alterar a forma de pagamento (cartão de crédito, PIX, boleto)
   *
   * Permissões:
   * - Usuário autenticado pode atualizar apenas suas próprias assinaturas
   *
   * @param id - ID da assinatura
   * @param data - Novos dados do método de pagamento
   * @returns Promise com assinatura atualizada
   *
   * @example
   * const updated = await paymentService.updatePaymentMethod("sub-123", {
   *   billingType: "PIX"
   * })
   */
  async updatePaymentMethod(
    id: string,
    data: UpdateSubscriptionPaymentMethod
  ): Promise<Subscription> {
    return httpClient.patch<Subscription>(
      API_ENDPOINTS.payments.updatePaymentMethod(id),
      data,
      true
    )
  }

  /**
   * Altera o plano de uma assinatura
   *
   * Endpoint: PUT /payments/subscriptions/{id}/plan
   * Realiza upgrade ou downgrade de plano
   *
   * Permissões:
   * - Usuário autenticado pode alterar apenas suas próprias assinaturas
   *
   * @param id - ID da assinatura
   * @param data - ID do novo plano
   * @returns Promise com assinatura atualizada
   *
   * @example
   * const updated = await paymentService.changePlan("sub-123", {
   *   planId: "plan-premium-456"
   * })
   */
  async changePlan(id: string, data: ChangePlanData): Promise<Subscription> {
    return httpClient.put<Subscription>(
      API_ENDPOINTS.payments.changePlan(id),
      data,
      true
    )
  }

  /**
   * Sincroniza uma assinatura com a Asaas
   *
   * Endpoint: POST /payments/subscriptions/{id}/sync
   * Atualiza os dados da assinatura local com os dados mais recentes da Asaas
   *
   * Permissões:
   * - Usuário autenticado pode sincronizar apenas suas próprias assinaturas
   *
   * @param id - ID da assinatura
   * @returns Promise com assinatura sincronizada
   *
   * @example
   * const synced = await paymentService.syncSubscription("sub-123")
   */
  async syncSubscription(id: string): Promise<Subscription> {
    return httpClient.post<Subscription>(
      API_ENDPOINTS.payments.syncSubscription(id),
      {},
      true
    )
  }

  /**
   * Lista todos os pagamentos do tenant do usuário autenticado
   *
   * Endpoint: GET /payments/payments
   * Retorna histórico de pagamentos (cobranças individuais)
   *
   * Permissões:
   * - Usuário autenticado pode visualizar apenas seus próprios pagamentos
   *
   * @returns Promise com lista de pagamentos
   *
   * @example
   * const payments = await paymentService.listPayments()
   */
  async listPayments(): Promise<Payment[]> {
    return httpClient.get<Payment[]>(
      API_ENDPOINTS.payments.listPayments,
      true
    )
  }

  /**
   * Busca um pagamento específico por ID
   *
   * Endpoint: GET /payments/payments/{id}
   * Retorna os detalhes de um pagamento individual
   *
   * Permissões:
   * - Usuário autenticado pode visualizar apenas seus próprios pagamentos
   *
   * @param id - ID do pagamento
   * @returns Promise com dados do pagamento
   *
   * @example
   * const payment = await paymentService.getPaymentById("pay-123")
   */
  async getPaymentById(id: string): Promise<Payment> {
    return httpClient.get<Payment>(
      API_ENDPOINTS.payments.getPaymentById(id),
      true
    )
  }

  /**
   * Lista todas as assinaturas de um tenant específico (admin)
   *
   * Endpoint: GET /payments/admin/tenants/{tenantId}/subscriptions
   * Permite administradores visualizarem as assinaturas de qualquer tenant
   *
   * Permissões:
   * - Apenas SYSTEM_ADM e SALES podem acessar
   *
   * @param tenantId - ID do tenant
   * @returns Promise com lista de assinaturas do tenant
   *
   * @example
   * const subscriptions = await paymentService.adminListTenantSubscriptions("tenant-123")
   */
  async adminListTenantSubscriptions(tenantId: string): Promise<Subscription[]> {
    return httpClient.get<Subscription[]>(
      API_ENDPOINTS.payments.adminListTenantSubscriptions(tenantId),
      true
    )
  }

  /**
   * Lista todos os pagamentos de um tenant específico (admin)
   *
   * Endpoint: GET /payments/admin/tenants/{tenantId}/payments
   * Permite administradores visualizarem os pagamentos de qualquer tenant
   *
   * Permissões:
   * - Apenas SYSTEM_ADM e SALES podem acessar
   *
   * @param tenantId - ID do tenant
   * @returns Promise com lista de pagamentos do tenant
   *
   * @example
   * const payments = await paymentService.adminListTenantPayments("tenant-123")
   */
  async adminListTenantPayments(tenantId: string): Promise<Payment[]> {
    return httpClient.get<Payment[]>(
      API_ENDPOINTS.payments.adminListTenantPayments(tenantId),
      true
    )
  }
}

/**
 * Instância singleton do serviço de pagamento
 * Exporta para uso em toda a aplicação
 */
export const paymentService = new PaymentService()
