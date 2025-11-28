/**
 * Serviço de Google Calendar
 *
 * Gerencia operações relacionadas à integração com Google Calendar:
 * - Obter URL de autenticação OAuth2
 * - Gerenciar conexão com Google Calendar
 *
 * @module GoogleService
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type { GoogleAuthUrlResponse } from "@/lib/types"

/**
 * Classe GoogleService
 *
 * Implementa operações de integração com Google Calendar
 */
class GoogleService {
  /**
   * Obtém a URL de autenticação OAuth2 do Google
   *
   * Endpoint: GET /google-calendar/auth/url
   *
   * Retorna uma URL que deve ser aberta em popup para o usuário
   * autorizar o acesso ao Google Calendar.
   *
   * @returns Promise com a URL de autenticação
   * @throws ApiError se houver erro na requisição
   *
   * @example
   * const response = await googleService.getAuthUrl()
   * window.open(response.url, 'GoogleAuth', 'width=500,height=600')
   */
  async getAuthUrl(): Promise<GoogleAuthUrlResponse> {
    return httpClient.get<GoogleAuthUrlResponse>(
      API_ENDPOINTS.google.createGoogleConection,
      true
    )
  }
}

/**
 * Instância singleton do serviço Google
 * Exporta para uso em toda a aplicação
 */
export const googleService = new GoogleService()
