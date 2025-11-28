/**
 * Contexto de Habilidades (Abilities) do CASL
 *
 * Este contexto fornece as permissões do usuário para toda a aplicação.
 * Ele deve envolver toda a aplicação para que os componentes possam
 * verificar as permissões do usuário atual.
 */

'use client'

import { createContext } from 'react'
import { createContextualCan } from '@casl/react'
import { createAbility, AppAbility } from '@/lib/abilities'

/**
 * Contexto que armazena o objeto Ability do CASL
 */
export const AbilityContext = createContext<AppAbility>(createAbility())

/**
 * Componente Can contextualizado
 *
 * Permite verificar permissões de forma declarativa nos componentes:
 *
 * @example
 * <Can I="view" a="Dashboard">
 *   <DashboardContent />
 * </Can>
 *
 * @example
 * <Can I="manage" a="Settings">
 *   <AdminSettings />
 * </Can>
 */
export const Can = createContextualCan(AbilityContext.Consumer)
