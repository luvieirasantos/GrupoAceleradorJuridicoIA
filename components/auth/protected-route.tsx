/**
 * Componente para proteger rotas baseado em permissões CASL
 *
 * Use este componente para proteger páginas inteiras ou seções
 * que requerem permissões específicas.
 *
 * @example
 * // Em uma página admin
 * export default function AdminPage() {
 *   return (
 *     <ProtectedRoute subject="Admin" action="view" redirectTo="/dashboard">
 *       <AdminContent />
 *     </ProtectedRoute>
 *   )
 * }
 *
 * @example
 * // Para proteger apenas uma seção
 * <ProtectedRoute subject="Settings" action="manage" fallback={<ReadOnlySettings />}>
 *   <EditableSettings />
 * </ProtectedRoute>
 */

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAbility } from '@/lib/hooks'
import type { Action, Subject } from '@/lib/types/permissions.types'

interface ProtectedRouteProps {
  /** Ação que o usuário precisa ter permissão para realizar */
  action: Action

  /** Subject/Recurso que requer permissão */
  subject: Subject

  /** Conteúdo a ser exibido se o usuário tiver permissão */
  children: React.ReactNode

  /** Rota para redirecionar se não tiver permissão */
  redirectTo?: string

  /** Conteúdo alternativo se não tiver permissão (ao invés de redirecionar) */
  fallback?: React.ReactNode
}

export function ProtectedRoute({
  action,
  subject,
  children,
  redirectTo = '/dashboard',
  fallback,
}: ProtectedRouteProps) {
  const ability = useAbility()
  const router = useRouter()
  const hasPermission = ability.can(action, subject)

  useEffect(() => {
    // Se não tiver permissão e deve redirecionar (sem fallback)
    if (!hasPermission && !fallback) {
      router.replace(redirectTo)
    }
  }, [hasPermission, fallback, router, redirectTo])

  // Se não tiver permissão
  if (!hasPermission) {
    // Se houver fallback, mostra o fallback
    if (fallback) {
      return <>{fallback}</>
    }
    // Se não houver fallback, não mostra nada (vai redirecionar)
    return null
  }

  // Se tiver permissão, mostra o conteúdo
  return <>{children}</>
}
