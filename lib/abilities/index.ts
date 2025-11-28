/**
 * Definições de Habilidades (Abilities) com CASL
 *
 * Este arquivo centraliza todas as regras de permissão do sistema.
 * Cada role (USER, SYSTEM_ADM, SALES) tem suas próprias permissões definidas.
 *
 * Como funciona:
 * - Usamos CASL para definir o que cada usuário PODE fazer
 * - As permissões são baseadas em Actions (view, create, update, delete, manage)
 * - E em Subjects (Dashboard, Messages, Admin, etc.)
 *
 * Exemplo:
 * - can('view', 'Dashboard') = pode visualizar o dashboard
 * - can('manage', 'all') = pode fazer tudo
 */

import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability'
import type { Action, Subject, UserRole, UserPermissionData } from '@/lib/types/permissions.types'

/**
 * Tipo para o Ability do CASL
 */
export type AppAbility = MongoAbility<[Action, Subject]>

/**
 * Lista de emails com privilégios de administrador
 *
 * IMPORTANTE: Se um email estiver nesta lista, o usuário terá permissões de ADMIN
 * independente da role atribuída no banco de dados.
 *
 * Como adicionar um admin por email:
 * 1. Adicione o email à lista ADMIN_EMAILS abaixo
 *
 * Como remover um admin:
 * 1. Remova o email da lista ADMIN_EMAILS abaixo
 */
const ADMIN_EMAILS = [
  'henrique3.terceiro@gmail.com',
  // Adicione mais emails admin aqui, um por linha
  // 'outro.admin@gmail.com',
]

/**
 * Define as permissões para um usuário com role USER
 *
 * Permissões do USER:
 * - Dashboard (visualização)
 * - Mensagens (visualização)
 * - Reuniões (visualização)
 * - Leads Qualificados (visualização)
 * - Leads Desqualificados (visualização)
 * - Clientes (visualização)
 * - Relatórios (visualização)
 * - Configurações (visualização)
 * - Perfil (visualização e edição do próprio perfil)
 * - NÃO tem acesso à gestão de usuários (/clientes)
 */
function defineUserAbilities(builder: AbilityBuilder<AppAbility>) {
  const { can } = builder

  // Permissões de visualização
  can('view', 'Dashboard')
  can('view', 'Clients')
  can('view', 'Reports')
  can('view', 'Settings')
  can('view', 'Profile')
  can('view', 'Devices')
  can('manage', 'Devices')

  // Usuário pode editar seu próprio perfil
  can('update', 'Profile')

  // USER NÃO tem acesso à gestão de usuários
  // (subject 'Users' não é adicionado aqui)
}

/**
 * Define as permissões para um usuário com role SYSTEM_ADM
 *
 * Permissões do SYSTEM_ADM:
 * - Acesso TOTAL ao sistema (manage all)
 * - Pode criar planos PÚBLICOS e PRIVADOS
 * - Tem acesso a todas as rotas /admin/*
 * - Tem acesso à gestão de usuários (/clientes)
 * - Todas as permissões do USER
 */
function defineAdminAbilities(builder: AbilityBuilder<AppAbility>) {
  const { can } = builder

  // Admin tem todas as permissões de USER
  defineUserAbilities(builder)

  // SYSTEM_ADM tem acesso TOTAL ao sistema
  can('manage', 'all') // Pode fazer TUDO

  // Permissões específicas de Admin (explícitas para clareza)
  can('view', 'Admin') // Acesso às rotas /admin/*
  can('view', 'AdminPlans') // Acesso à página /admin/planos
  can('create', 'PublicPlans') // Pode criar planos públicos
  can('create', 'PrivatePlans') // Pode criar planos privados
  can('manage', 'Clients') // Pode fazer tudo com clientes
  can('manage', 'Settings') // Pode fazer tudo com configurações
  can('manage', 'Users') // Pode gerenciar usuários (criar, editar, deletar)
}

/**
 * Define as permissões para um usuário com role SALES (Vendedor)
 *
 * Permissões do SALES:
 * - Acesso APENAS à rota /admin/vendedor
 * - Pode criar APENAS planos PRIVADOS
 * - Pode visualizar e gerenciar usuários (/clientes)
 * - NÃO tem acesso às rotas /admin/* (exceto /admin/vendedor)
 * - Todas as permissões básicas do USER
 */
function defineSalesAbilities(builder: AbilityBuilder<AppAbility>) {
  const { can, cannot } = builder

  // SALES tem as permissões básicas de USER
  defineUserAbilities(builder)

  // Permissões específicas de Vendedor
  can('view', 'Seller') // Acesso à rota /admin/vendedor
  can('create', 'PrivatePlans') // Pode criar APENAS planos privados
  can('view', 'Users') // Pode visualizar usuários
  can('create', 'Users') // Pode criar usuários
  can('update', 'Users') // Pode editar usuários
  can('delete', 'Users') // Pode deletar usuários

  // SALES NÃO pode acessar rotas de admin
  cannot('view', 'Admin') // Bloqueio explícito para /admin
  cannot('view', 'AdminPlans') // Bloqueio explícito para /admin/planos
  cannot('create', 'PublicPlans') // NÃO pode criar planos públicos
}

/**
 * Cria as habilidades (abilities) para um usuário baseado em sua role
 *
 * @param user - Dados do usuário (role, email, etc.)
 * @returns AppAbility - Objeto com as permissões do usuário
 *
 * @example
 * const ability = defineAbilityFor(userData)
 * if (ability.can('view', 'Dashboard')) {
 *   // Usuário pode ver o dashboard
 * }
 */
export function defineAbilityFor(user: UserPermissionData | null): AppAbility {
  const builder = new AbilityBuilder<AppAbility>(createMongoAbility)

  if (!user) {
    // Usuário não autenticado - sem permissões
    return builder.build()
  }

  // Verifica se o usuário é admin por email OU por role
  const isAdminByEmail = ADMIN_EMAILS.includes(user.email)
  const isAdminByRole = user.role === 'SYSTEM_ADM'
  const isAdmin = isAdminByEmail || isAdminByRole

  // Define as permissões baseado na role
  if (isAdmin) {
    defineAdminAbilities(builder)
  } else if (user.role === 'SALES') {
    defineSalesAbilities(builder)
  } else {
    // USER ou qualquer outra role
    defineUserAbilities(builder)
  }

  return builder.build()
}

/**
 * Cria uma instância inicial do Ability (sem permissões)
 * Útil para inicialização antes de carregar os dados do usuário
 */
export function createAbility(): AppAbility {
  return createMongoAbility<[Action, Subject]>()
}
