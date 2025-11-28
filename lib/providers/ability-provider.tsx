/**
 * Provider de Habilidades (Abilities)
 *
 * Este componente envolve a aplicação e fornece as permissões do usuário
 * para todos os componentes filhos através do AbilityContext.
 *
 * Deve ser usado no layout raiz da aplicação.
 *
 * @example
 * <AbilityProvider>
 *   <App />
 * </AbilityProvider>
 */

'use client'

import { useEffect, useState, useMemo } from 'react'
import { AbilityContext } from './ability-context'
import { defineAbilityFor, createAbility, AppAbility } from '@/lib/abilities'
import { authService } from '@/lib/services'
import type { UserPermissionData } from '@/lib/types/permissions.types'

interface AbilityProviderProps {
  children: React.ReactNode
}

export function AbilityProvider({ children }: AbilityProviderProps) {
  const [ability, setAbility] = useState<AppAbility>(createAbility())

  useEffect(() => {
    // Carrega os dados do usuário e define as habilidades
    const userData = authService.getUserData()

    if (userData) {
      // Converte os dados do usuário para o formato esperado
      const userPermissionData: UserPermissionData = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role as UserPermissionData['role'],
        tenantId: userData.tenantId,
      }

      // Define as habilidades baseado nos dados do usuário
      const newAbility = defineAbilityFor(userPermissionData)
      setAbility(newAbility)
    } else {
      // Usuário não autenticado - sem permissões
      setAbility(createAbility())
    }
  }, [])

  // Memoiza o valor do contexto para evitar re-renders desnecessários
  const contextValue = useMemo(() => ability, [ability])

  return (
    <AbilityContext.Provider value={contextValue}>
      {children}
    </AbilityContext.Provider>
  )
}
