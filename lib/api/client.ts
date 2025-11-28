/**
 * Cliente HTTP para comunicação com a API
 *
 * Centraliza toda a lógica de requisições HTTP, tratamento de erros,
 * gerenciamento de tokens e interceptors.
 */

import { API_BASE_URL } from "@/lib/config"
import { ApiError } from "@/lib/types/auth.types"

/**
 * Opções de configuração para requisições HTTP
 */
interface RequestOptions extends RequestInit {
  requiresAuth?: boolean
}

/**
 * Classe HttpClient
 *
 * Implementa métodos HTTP (GET, POST, PUT, DELETE) com tratamento
 * de erros, autenticação e transformação de dados.
 */
class HttpClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  /**
   * Obtém o token de autenticação do localStorage
   */
  private getAuthToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem("authToken")
  }

  /**
   * Constrói os headers da requisição
   * Adiciona token de autenticação se necessário
   */
  private getHeaders(requiresAuth: boolean = false): Record<string, string> {
    // Cria um objeto mutável de headers (evita problemas com 'as const')
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Accept": "application/json",
    }

    if (requiresAuth) {
      const token = this.getAuthToken()
      if (token) {
        headers["Authorization"] = `Bearer ${token}`
        console.log("🔐 Token sendo enviado:", `Bearer ${token.substring(0, 20)}...`)
        console.log("🔐 Headers completos:", JSON.stringify(headers, null, 2))
      } else {
        console.warn("⚠️ Requisição requer autenticação mas token não foi encontrado!")
      }
    }

    return headers
  }

  /**
   * Método genérico para fazer requisições HTTP
   * Trata erros e transforma respostas
   */
  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { requiresAuth = false, ...fetchOptions } = options

    const url = `${this.baseURL}${endpoint}`
    const headers = this.getHeaders(requiresAuth)

    // Merge headers corretamente
    const finalHeaders = {
      ...headers,
      ...fetchOptions.headers,
    }

    console.log(`📡 ${fetchOptions.method || 'GET'} ${endpoint} (requiresAuth: ${requiresAuth})`)
    console.log("📡 Headers finais da requisição:", JSON.stringify(finalHeaders, null, 2))

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: finalHeaders,
      })

      // Tenta parsear o corpo da resposta
      let data: any
      try {
        data = await response.json()
      } catch {
        data = null
      }

      // Se a resposta não for ok, lança um erro
      if (!response.ok) {
        const error: ApiError = {
          message: data?.message || "Erro ao processar requisição",
          statusCode: response.status,
          errors: data?.errors,
        }
        throw error
      }

      return data as T
    } catch (error) {
      // Se for um ApiError, repassa
      if (error && typeof error === "object" && "message" in error) {
        throw error
      }

      // Caso contrário, cria um erro genérico
      throw {
        message: "Erro de conexão com o servidor",
        statusCode: 500,
      } as ApiError
    }
  }

  /**
   * Requisição GET
   */
  async get<T>(endpoint: string, requiresAuth: boolean = false): Promise<T> {
    return this.request<T>(endpoint, {
      method: "GET",
      requiresAuth,
    })
  }

  /**
   * Requisição POST
   */
  async post<T>(
    endpoint: string,
    body: any,
    requiresAuth: boolean = false
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
      requiresAuth,
    })
  }

  /**
   * Requisição PUT
   */
  async put<T>(
    endpoint: string,
    body: any,
    requiresAuth: boolean = false
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
      requiresAuth,
    })
  }

  /**
   * Requisição DELETE
   */
  async delete<T>(
    endpoint: string,
    requiresAuth: boolean = false
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "DELETE",
      requiresAuth,
    })
  }

  /**
   * Requisição PATCH
   */
  async patch<T>(
    endpoint: string,
    body: any,
    requiresAuth: boolean = false
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(body),
      requiresAuth,
    })
  }
}

/**
 * Instância singleton do cliente HTTP
 * Exporta para uso em toda a aplicação
 */
export const httpClient = new HttpClient(API_BASE_URL)
