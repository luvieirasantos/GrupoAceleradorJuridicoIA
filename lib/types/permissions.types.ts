/**
 * Tipos e interfaces relacionadas ao sistema de permissões com CASL
 */

/**
 * Ações que podem ser realizadas no sistema
 */
export type Action = 'view' | 'create' | 'update' | 'delete' | 'manage'

/**
 * Recursos/Entidades do sistema
 */
export type Subject =
  | 'Dashboard'
  | 'Clients'
  | 'Users'
  | 'Reports'
  | 'Settings'
  | 'Profile'
  | 'Devices'
  | 'Admin'
  | 'AdminPlans'
  | 'PublicPlans'
  | 'PrivatePlans'
  | 'Seller'
  | 'SellerDashboard'
  | 'all'

/**
 * Roles disponíveis no sistema
 */
export type UserRole = 'USER' | 'SYSTEM_ADM' | 'SALES'

/**
 * Interface para os dados do usuário necessários para permissões
 */
export interface UserPermissionData {
  id: string
  name: string
  email: string
  role: UserRole
  tenantId: string
}
