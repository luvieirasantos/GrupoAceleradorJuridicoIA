/**
 * Serviço de integração com uazapi (WhatsApp)
 *
 * Centraliza toda a lógica de negócio relacionada à conexão
 * e gerenciamento de instâncias do WhatsApp.
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type {
  CreateInstanceResponse,
  ConnectInstanceResponse,
  DisconnectInstanceResponse,
  DeleteInstanceResponse,
  WebhookSetupResponse,
  WhatsAppInstance,
} from "@/lib/types/uazapi.types"

/**
 * Classe UazapiService
 *
 * Implementa operações de gerenciamento de instâncias WhatsApp
 */
class UazapiService {
  /**
   * Lista todas as instâncias do WhatsApp do tenant autenticado
   *
   * @returns Array de instâncias do WhatsApp
   * @throws ApiError se houver erro na listagem
   */
  async listInstances(): Promise<WhatsAppInstance[]> {
    const response = await httpClient.get<WhatsAppInstance[]>(
      API_ENDPOINTS.uazapi.listInstances,
      true
    )
    return response
  }

  /**
   * Cria uma nova instância do WhatsApp
   *
   * @returns Dados da instância criada com QR Code
   * @throws ApiError se houver erro na criação
   */
  async createInstance(): Promise<CreateInstanceResponse> {
    const response = await httpClient.post<CreateInstanceResponse>(
      API_ENDPOINTS.uazapi.createInstance,
      {},
      true
    )
    return response
  }

  /**
   * Conecta uma instância do WhatsApp
   *
   * @param token - Token da instância
   * @returns Dados da conexão com QR Code se necessário
   * @throws ApiError se houver erro na conexão
   */
  async connectInstance(token: string): Promise<ConnectInstanceResponse> {
    const response = await httpClient.post<ConnectInstanceResponse>(
      API_ENDPOINTS.uazapi.connect(token),
      {},
      true
    )
    return response
  }

  /**
   * Desconecta uma instância do WhatsApp
   *
   * @param name - Nome da instância (geralmente o tenantId)
   * @returns Status da desconexão
   * @throws ApiError se houver erro na desconexão
   */
  async disconnectInstance(name: string): Promise<DisconnectInstanceResponse> {
    const response = await httpClient.post<DisconnectInstanceResponse>(
      API_ENDPOINTS.uazapi.disconnect(name),
      {},
      true
    )
    return response
  }

  /**
   * Deleta uma instância do WhatsApp permanentemente
   *
   * @param token - Token da instância
   * @returns Confirmação da deleção
   * @throws ApiError se houver erro na deleção
   */
  async deleteInstance(token: string): Promise<DeleteInstanceResponse> {
    const response = await httpClient.delete<DeleteInstanceResponse>(
      API_ENDPOINTS.uazapi.delete(token),
      true
    )
    return response
  }

  /**
   * Configura o webhook da instância do WhatsApp
   *
   * Verifica o status de conexão da instância do WhatsApp do tenant autenticado
   * e configura o webhook se a instância estiver conectada.
   * Usa o tenantId extraído do JWT, não requer body na requisição.
   *
   * **Requisitos:**
   * - Usuário deve ter criado uma instância no uazapi
   * - Usuário deve ter um plano ativo
   *
   * @returns Status da configuração do webhook
   * @throws ApiError se houver erro na configuração
   */
  async setupWebhook(): Promise<WebhookSetupResponse> {
    const response = await httpClient.post<WebhookSetupResponse>(
      API_ENDPOINTS.uazapi.webhookSetup,
      {},
      true
    )
    return response
  }
}

/**
 * Instância singleton do serviço uazapi
 * Exporta para uso em toda a aplicação
 */
export const uazapiService = new UazapiService()
