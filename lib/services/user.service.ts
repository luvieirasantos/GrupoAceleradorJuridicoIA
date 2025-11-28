/**
 * Serviço de Usuários
 *
 * Gerencia operações relacionadas a usuários:
 * - Listar usuários com paginação
 * - Atualizar usuários clientes (role USER)
 * - Buscar usuário por ID
 *
 * Permissões:
 * - SYSTEM_ADM: pode gerenciar todos os usuários
 * - SALES: pode gerenciar apenas usuários USER
 */

import { httpClient } from "@/lib/api"
import { API_ENDPOINTS } from "@/lib/config"
import type {
  User,
  UserWithTenantAndPlan,
  UserWithTenant,
  CreateUserData,
  CreateAdminUserData,
  UpdateUserData,
  UpdateProfileData,
  UpdateInternalProfileData,
  UpdateInternalRoleData,
  PaginatedUsersResponse,
  UserFilters,
  UserStats,
} from "@/lib/types"

/**
 * Classe UserService
 *
 * Gerencia todas as operações relacionadas a usuários usando httpClient
 */
class UserService {

  /**
   * Lista usuários com paginação e filtros
   *
   * Endpoint: GET /users
   * Query params opcionais: page, limit, search, role, active
   *
   * @param filters - Filtros de busca (page, limit, search, role, active)
   * @returns Promise com lista paginada de usuários
   *
   * @example
   * const result = await userService.listUsers({ page: 1, limit: 10, role: "USER" })
   */
  async listUsers(filters?: UserFilters): Promise<PaginatedUsersResponse> {
    // Constrói query string apenas com parâmetros fornecidos
    const queryParams = new URLSearchParams()
    if (filters?.page) queryParams.append("page", filters.page.toString())
    if (filters?.limit) queryParams.append("limit", filters.limit.toString())
    if (filters?.search) queryParams.append("search", filters.search)
    if (filters?.role) queryParams.append("role", filters.role)
    if (filters?.active !== undefined) queryParams.append("active", filters.active.toString())

    const queryString = queryParams.toString()
    const endpoint = queryString
      ? `${API_ENDPOINTS.users.list}?${queryString}`
      : API_ENDPOINTS.users.list

    return httpClient.get<PaginatedUsersResponse>(endpoint, true)
  }

  /**
   * Busca um usuário por ID
   *
   * @param userId - ID do usuário
   * @returns Promise com dados do usuário
   *
   * @example
   * const user = await userService.getUserById("123")
   */
  async getUserById(userId: string): Promise<User> {
    return httpClient.get<User>(API_ENDPOINTS.users.getById(userId), true)
  }

  /**
   * Busca um usuário com informações completas do tenant e plano
   *
   * Endpoint: GET /users/{id}/with-tenant-and-plan
   * Retorna os dados do usuário incluindo informações do tenant e plano associado
   * Requer autenticação, mas não requer permissões especiais
   *
   * @param userId - ID do usuário
   * @returns Promise com dados completos do usuário, tenant e plano
   *
   * @example
   * const userWithPlan = await userService.getUserWithTenantAndPlan("123")
   * if (userWithPlan.tenant?.plan) {
   *   console.log("Usuário tem plano:", userWithPlan.tenant.plan.name)
   * }
   */
  async getUserWithTenantAndPlan(userId: string): Promise<UserWithTenantAndPlan> {
    return httpClient.get<UserWithTenantAndPlan>(
      API_ENDPOINTS.users.getWithTenantAndPlan(userId),
      true
    )
  }

  /**
   * Cria um novo usuário
   *
   * Endpoint: POST /users
   *
   * @param data - Dados do usuário a ser criado
   * @returns Promise com usuário criado
   *
   * @example
   * const newUser = await userService.createUser({
   *   name: "João Silva",
   *   email: "joao@exemplo.com",
   *   password: "senha123",
   *   role: "USER"
   * })
   */
  async createUser(data: CreateUserData): Promise<User> {
    return httpClient.post<User>(
      API_ENDPOINTS.users.create,
      data,
      true
    )
  }

  /**
   * Atualiza um usuário cliente (role USER)
   *
   * Endpoint: PATCH /users/client/{id}
   * Permite atualizar: nome, senha, status ativo/inativo, nome do tenant
   * Todos os campos são opcionais
   *
   * Permissões:
   * - SYSTEM_ADM e SALES podem usar este endpoint
   *
   * @param userId - ID do usuário a ser atualizado
   * @param data - Dados a serem atualizados (todos opcionais)
   * @returns Promise com usuário atualizado
   *
   * @example
   * const updated = await userService.updateClientUser("123", {
   *   name: "Novo Nome",
   *   active: false
   * })
   */
  async updateClientUser(userId: string, data: UpdateUserData): Promise<User> {
    return httpClient.patch<User>(
      API_ENDPOINTS.users.updateClient(userId),
      data,
      true
    )
  }

  /**
   * Ativa um usuário
   *
   * @param userId - ID do usuário
   * @returns Promise com usuário atualizado
   */
  async activateUser(userId: string): Promise<User> {
    return this.updateClientUser(userId, { active: true })
  }

  /**
   * Desativa um usuário
   *
   * @param userId - ID do usuário
   * @returns Promise com usuário atualizado
   */
  async deactivateUser(userId: string): Promise<User> {
    return this.updateClientUser(userId, { active: false })
  }

  /**
   * Busca os dados do usuário autenticado
   *
   * Endpoint: GET /users/me
   * Retorna os dados do usuário com base no token JWT
   *
   * @returns Promise com dados do usuário autenticado
   *
   * @example
   * const user = await userService.getMyProfile()
   */
  async getMyProfile(): Promise<User> {
    return httpClient.get<User>(API_ENDPOINTS.users.me, true)
  }

  /**
   * Atualiza os dados do próprio perfil
   *
   * Endpoint: PATCH /users/profile
   * Permite atualizar: nome, senha, nome do tenant
   * Todos os campos são opcionais
   *
   * @param data - Dados a serem atualizados (todos opcionais)
   * @returns Promise com usuário atualizado
   *
   * @example
   * const updated = await userService.updateMyProfile({
   *   name: "Novo Nome",
   *   tenantName: "Minha Empresa LTDA"
   * })
   */
  async updateMyProfile(data: UpdateProfileData): Promise<User> {
    return httpClient.patch<User>(
      API_ENDPOINTS.users.profile,
      data,
      true
    )
  }

  /**
   * Atualiza os dados do perfil de usuários internos (SALES/SYSTEM_ADM)
   *
   * Endpoint: PATCH /users/internal/profile
   * Permite atualizar: nome, senha
   * Todos os campos são opcionais
   *
   * @param data - Dados a serem atualizados (todos opcionais)
   * @returns Promise com usuário atualizado
   *
   * @example
   * const updated = await userService.updateInternalProfile({
   *   name: "Novo Nome"
   * })
   */
  async updateInternalProfile(data: UpdateInternalProfileData): Promise<User> {
    return httpClient.patch<User>(
      API_ENDPOINTS.users.internalProfile,
      data,
      true
    )
  }

  /**
   * Altera a role de um usuário interno (SALES <-> SYSTEM_ADM)
   *
   * Endpoint: PATCH /users/internal/{id}/role
   * Apenas SYSTEM_ADM pode usar este endpoint
   * Não pode ser usado para alterar role de usuários USER
   *
   * @param userId - ID do usuário interno
   * @param data - Nova role (SALES ou SYSTEM_ADM)
   * @returns Promise com usuário atualizado
   *
   * @example
   * const updated = await userService.updateInternalRole("123", {
   *   role: "SYSTEM_ADM"
   * })
   */
  async updateInternalRole(userId: string, data: UpdateInternalRoleData): Promise<User> {
    return httpClient.patch<User>(
      API_ENDPOINTS.users.updateInternalRole(userId),
      data,
      true
    )
  }

  /**
   * Busca estatísticas de usuários
   *
   * Endpoint: GET /users/count
   * Retorna o total de usuários e contagem agrupada por role
   *
   * Permissões:
   * - Apenas SYSTEM_ADM pode acessar
   *
   * @returns Promise com estatísticas de usuários
   *
   * @example
   * const stats = await userService.getUserStats()
   * // { total: 25, byRole: [{ role: "USER", count: 20 }, ...] }
   */
  async getUserStats(): Promise<UserStats> {
    return httpClient.get<UserStats>(API_ENDPOINTS.users.count, true)
  }

  /**
   * Lista usuários USER com informações do tenant
   *
   * Endpoint: GET /users/with-tenant
   * Retorna usuários com role USER que possuem tenant associado
   *
   * @returns Promise com lista de usuários com tenant
   *
   * @example
   * const users = await userService.listUsersWithTenant()
   */
  async listUsersWithTenant(): Promise<UserWithTenant[]> {
    return httpClient.get<UserWithTenant[]>(API_ENDPOINTS.users.listWithTenant, true)
  }

  /**
   * Cria um usuário administrativo (SYSTEM_ADM ou SALES)
   *
   * Endpoint: POST /users/admin
   * Apenas SYSTEM_ADM pode criar usuários administrativos
   *
   * Permissões:
   * - Apenas SYSTEM_ADM pode acessar
   *
   * @param data - Dados do usuário administrativo
   * @returns Promise com usuário criado
   *
   * @example
   * const newSales = await userService.createAdminUser({
   *   name: "Pedro Vendedor",
   *   email: "pedro@empresa.com",
   *   password: "senhaSegura123",
   *   role: "SALES"
   * })
   */
  async createAdminUser(data: CreateAdminUserData): Promise<User> {
    return httpClient.post<User>(API_ENDPOINTS.users.createAdmin, data, true)
  }

  /**
   * Remove um usuário permanentemente
   *
   * Endpoint: DELETE /users/{id}
   * Remove o usuário e o tenant associado (se existir) devido ao CASCADE
   *
   * Permissões:
   * - Apenas SYSTEM_ADM pode acessar
   *
   * @param userId - ID do usuário a ser removido
   * @returns Promise<void>
   *
   * @example
   * await userService.deleteUser("user-123")
   */
  async deleteUser(userId: string): Promise<void> {
    await httpClient.delete(API_ENDPOINTS.users.delete(userId), true)
  }
}

//Exporta uma instancia unica (singleton)
export const userService = new UserService()
