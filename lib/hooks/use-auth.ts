/**
 * Hook de Autenticação
 *
 * Hook personalizado para verificar autenticação do usuário.
 * Verifica se há token válido e redireciona para login se necessário.
 */

"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, usePathname } from "next/navigation"
import { authService } from "@/lib/services"

/**
 * Hook useAuth
 *
 * Verifica autenticação e redireciona se necessário
 *
 * @returns Estado de autenticação e loading
 */
export function useAuth() {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const hasChecked = useRef(false)

  useEffect(() => {
    // Evita múltiplas verificações
    if (hasChecked.current) {
      return
    }

    hasChecked.current = true

    // Verifica se o usuário está autenticado
    const checkAuth = () => {
      try {
        console.log("Verificando autenticação...")
        const authenticated = authService.isAuthenticated()
        console.log("Autenticado?", authenticated)

        setIsAuthenticated(authenticated)

        // Se não estiver autenticado, redireciona para login
        if (!authenticated) {
          console.log("Não autenticado, redirecionando para login...")
          // Salva a URL atual para redirecionar após login
          const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`
          router.push(loginUrl)
        }
      } catch (error) {
        console.error("Erro ao verificar autenticação:", error)
        setIsAuthenticated(false)
        router.push("/login")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [pathname, router])

  return { isAuthenticated, isLoading }
}

/**
 * Hook useRequireAuth
 *
 * Versão simplificada que força autenticação
 * Redireciona automaticamente se não autenticado
 */
export function useRequireAuth() {
  const { isAuthenticated, isLoading } = useAuth()

  return { isAuthenticated, isLoading }
}
