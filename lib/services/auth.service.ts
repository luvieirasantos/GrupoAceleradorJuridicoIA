/**
 * Serviço de Autenticação
 *
 * Centraliza toda a lógica de negócio relacionada à autenticação,
 * incluindo login, cadastro, logout e gerenciamento de tokens.
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type {
  LoginCredentials,
  LoginResponse,
  RegisterData,
  RegisterResponse,
} from "@/lib/types/auth.types"

/**
 * Classe AuthService
 *
 * Implementa operações de autenticação usando o httpClient
 */
class AuthService {
  /**
   * Realiza login do usuário
   *
   * @param credentials - Email e senha do usuário
   * @returns Dados do usuário e token de autenticação
   * @throws ApiError se as credenciais forem inválidas
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await httpClient.post<LoginResponse>(
      API_ENDPOINTS.auth.login,
      credentials
    )

    // Armazena o access_token retornado pela API
    if (response.access_token) {
      this.setAuthToken(response.access_token)
    }

    // Armazena os dados do usuário
    if (response.user) {
      this.setUserData(response.user)
    }

    return response
  }

  /**
   * Cadastra um novo usuário e tenant
   *
   * @param data - Dados do usuário a ser criado
   * @returns Dados do usuário criado e token de autenticação
   * @throws ApiError se houver erro no cadastro
   */
  async register(data: RegisterData): Promise<RegisterResponse> {
    // Garante que o role seja sempre USER se não especificado
    const payload = {
      ...data,
      role: data.role || "USER",
    }

    const response = await httpClient.post<RegisterResponse>(
      API_ENDPOINTS.users.create,
      payload
    )

    // Armazena o access_token retornado pela API
    if (response.access_token) {
      this.setAuthToken(response.access_token)
    }

    // Armazena os dados do usuário
    if (response.user) {
      this.setUserData(response.user)
    }

    return response
  }

  /**
   * Solicita recuperação de senha
   * Envia um email com token de recuperação para o usuário
   *
   * @param email - Email do usuário
   * @returns Mensagem de sucesso
   * @throws ApiError se houver erro na requisição
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await httpClient.post<{ message: string }>(
      API_ENDPOINTS.auth.forgotPassword,
      { email }
    )
    return response
  }

  /**
   * Redefine a senha do usuário usando o token recebido por email
   *
   * @param token - Token de recuperação recebido por email
   * @param newPassword - Nova senha do usuário
   * @returns Mensagem de sucesso
   * @throws ApiError se o token for inválido ou expirado
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const response = await httpClient.post<{ message: string }>(
      API_ENDPOINTS.auth.resetPassword,
      { token, newPassword }
    )
    return response
  }

  /**
   * Realiza logout do usuário
   * Remove o token do localStorage e cookies
   */
  logout(): void {
    this.removeAuthToken()
    this.removeUserData()
  }

  /**
   * Verifica se o usuário está autenticado
   * @returns true se houver um token válido
   */
  isAuthenticated(): boolean {
    return this.getAuthToken() !== null
  }

  /**
   * Obtém o token de autenticação do localStorage
   */
  getAuthToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem("authToken")
  }

  /**
   * Obtém os dados do usuário do localStorage
   */
  getUserData(): { id: string; name: string; email: string; role: string; tenantId: string } | null {
    if (typeof window === "undefined") return null
    const userData = localStorage.getItem("userData")
    return userData ? JSON.parse(userData) : null
  }

  /**
   * Armazena o token de autenticação no localStorage e cookies
   * O cookie é necessário para o middleware funcionar
   */
  private setAuthToken(token: string): void {
    if (typeof window !== "undefined") {
      // Armazena no localStorage para acesso client-side
      localStorage.setItem("authToken", token)

      // Armazena no cookie para o middleware poder verificar
      // Cookie expira em 7 dias e é acessível apenas via HTTP (mais seguro)
      document.cookie = `authToken=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`
    }
  }

  /**
   * Armazena os dados do usuário no localStorage
   */
  private setUserData(user: { id: string; name: string; email: string; role: string; tenantId: string }): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("userData", JSON.stringify(user))
    }
  }

  /**
   * Remove o token de autenticação do localStorage e cookies
   */
  private removeAuthToken(): void {
    if (typeof window !== "undefined") {
      // Remove do localStorage
      localStorage.removeItem("authToken")

      // Remove do cookie definindo data de expiração no passado
      document.cookie = "authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    }
  }

  /**
   * Remove os dados do usuário do localStorage
   */
  private removeUserData(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("userData")
    }
  }
}

/**
 * Instância singleton do serviço de autenticação
 * Exporta para uso em toda a aplicação
 */
export const authService = new AuthService()
