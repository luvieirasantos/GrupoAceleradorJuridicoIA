/**
 * Componente RequirePlan
 *
 * Verifica se o usuário tem um plano ativo antes de renderizar o conteúdo.
 * Se não tiver plano, redireciona para a página de escolha de plano.
 *
 * Utiliza o endpoint /users/{id}/with-tenant-and-plan para buscar
 * todas as informações necessárias (usuário, tenant e plano) em uma única requisição.
 *
 * @component
 */

"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authService, userService } from "@/lib/services"
import { Loader2 } from "lucide-react"

interface RequirePlanProps {
  children: React.ReactNode
}

export function RequirePlan({ children }: RequirePlanProps) {
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)
  const [hasAccess, setHasAccess] = useState(false)

  useEffect(() => {
    const checkPlan = async () => {
      try {
        // Verifica se o usuário está autenticado
        const userData = authService.getUserData()

        if (!userData) {
          console.log("RequirePlan: Usuário não autenticado, redirecionando para login")
          router.push("/login")
          return
        }

        if (!userData.id) {
          console.log("RequirePlan: Usuário sem ID, redirecionando para login")
          router.push("/login")
          return
        }

        // Usuários internos (SYSTEM_ADM e SALES) não precisam de plano
        // Podem acessar todas as páginas sem restrição
        if (userData.role === "SYSTEM_ADM" || userData.role === "SALES") {
          console.log("RequirePlan: Usuário interno detectado, liberando acesso sem verificar plano")
          setHasAccess(true)
          return
        }

        // Para usuários USER, verifica tenant e plano
        // Busca os dados completos do usuário (incluindo tenant e plano)
        const userWithPlan = await userService.getUserWithTenantAndPlan(userData.id)

        // Verifica se o usuário tem tenant
        if (!userWithPlan.tenant) {
          console.log("RequirePlan: Usuário sem tenant, redirecionando para escolher plano")
          router.push("/escolher-plano")
          return
        }

        // Verifica se o tenant tem plano
        if (!userWithPlan.tenant.plan) {
          console.log("RequirePlan: Tenant sem plano ativo, redirecionando para escolher plano")
          router.push("/escolher-plano")
          return
        }

        // Usuário tem plano ativo, permite acesso
        console.log("RequirePlan: Usuário tem plano ativo:", userWithPlan.tenant.plan.name)
        setHasAccess(true)
      } catch (error) {
        console.error("RequirePlan: Erro ao verificar plano:", error)
        // Em caso de erro, redireciona para escolher plano por segurança
        router.push("/escolher-plano")
      } finally {
        setIsChecking(false)
      }
    }

    checkPlan()
  }, [router])

  // Enquanto verifica, mostra loading
  if (isChecking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verificando acesso...</p>
      </div>
    )
  }

  // Se não tem acesso, não renderiza nada (já foi redirecionado)
  if (!hasAccess) {
    return null
  }

  // Se tem acesso, renderiza o conteúdo
  return <>{children}</>
}
