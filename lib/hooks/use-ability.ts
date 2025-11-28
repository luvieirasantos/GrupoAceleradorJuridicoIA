/**
 * Hook para acessar as habilidades (abilities) do usuário atual
 *
 * Este hook permite verificar permissões em qualquer componente da aplicação.
 *
 * @example
 * const ability = useAbility()
 *
 * if (ability.can('view', 'Dashboard')) {
 *   // Usuário pode ver o dashboard
 * }
 *
 * @example
 * const ability = useAbility()
 * const canManageSettings = ability.can('manage', 'Settings')
 */

'use client'

import { useContext } from 'react'
import { AbilityContext } from '@/lib/providers'

export function useAbility() {
  return useContext(AbilityContext)
}
