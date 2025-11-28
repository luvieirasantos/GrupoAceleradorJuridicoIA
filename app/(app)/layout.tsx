/**
 * Layout da Aplicação (Área Autenticada)
 *
 * Layout principal para todas as páginas autenticadas do sistema.
 * Contém header fixo, sidebar responsiva e área de conteúdo.
 * Inclui verificação de autenticação e proteção de rotas.
 *
 * Características:
 * - Header fixo no topo
 * - Sidebar responsiva com overlay
 * - Área de conteúdo principal
 * - Estado compartilhado de abertura/fechamento da sidebar
 * - Background consistente em todas as páginas
 * - Verificação de autenticação automática
 * - Redirecionamento para login se não autenticado
 *
 * Estrutura de Rotas (todas protegidas):
 * - /dashboard - Página principal com KPIs
 * - /mensagens - Mensagens atendidas
 * - /reunioes - Reuniões marcadas
 * - /leads-qualificados - Leads qualificados
 * - /leads-desqualificados - Leads desqualificados
 * - /clientes - Gestão de clientes
 * - /relatorios - Relatórios e análises
 * - /configuracoes - Configurações do sistema
 * - /perfil - Perfil do usuário
 *
 * @layout
 */

"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { DashboardHeader, DashboardSidebar } from "@/components/dashboard"
import { authService } from "@/lib/services"
import { AbilityProvider } from "@/lib/providers"
import { RequirePlan } from "@/components/auth"

/**
 * NOTA: A gestão de permissões agora é feita via CASL
 *
 * Para adicionar/remover admins por email, edite o arquivo:
 * lib/abilities/index.ts
 *
 * Para modificar permissões de roles, edite o arquivo:
 * lib/abilities/index.ts
 */

/**
 * Props do AppLayout
 */
interface AppLayoutProps {
  /** Conteúdo das páginas filhas */
  children: React.ReactNode
}

/**
 * Layout da Aplicação
 *
 * Envolve todas as páginas autenticadas com header, sidebar e estrutura comum.
 */
export default function AppLayout({ children }: AppLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()

  /**
   * Estado de abertura/fechamento da sidebar
   * Controla se o menu lateral está visível ou oculto
   */
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  /**
   * Estado para armazenar os dados do usuário
   */
  const [userInfo, setUserInfo] = useState({
    name: "Usuário",
    email: "usuario@email.com",
  })

  /**
   * Carrega os dados do usuário do localStorage e verifica autenticação
   * Executa apenas uma vez ao montar o componente
   */
  useEffect(() => {
    // Verifica autenticação primeiro
    const isAuth = authService.isAuthenticated()
    if (!isAuth) {
      router.replace("/login")
      return
    }

    // Carrega dados do usuário
    const userData = authService.getUserData()
    if (userData) {
      setUserInfo({
        name: userData.name,
        email: userData.email,
      })
    }
  }, [router])

  /**
   * Rotas que não requerem plano ativo
   * Usuários podem acessar estas rotas para contratar um plano
   */
  const routesWithoutPlanRequirement = [
    "/escolher-plano",
    "/pagamento",
    "/pagamento/sucesso",
    "/perfil", // Usuário pode acessar perfil para ver seus dados
  ]

  /**
   * Verifica se a rota atual requer plano ativo
   */
  const requiresPlan = !routesWithoutPlanRequirement.some(route =>
    pathname.startsWith(route)
  )

  return (
    <AbilityProvider>
      <div className="min-h-screen bg-background">
        {/* Header Fixo */}
        <DashboardHeader
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
          userName={userInfo.name}
          userEmail={userInfo.email}
          // userAvatar={userInfo.avatar}
        />

        {/* Sidebar Responsiva */}
        <DashboardSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Conteúdo Principal */}
        <main className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {requiresPlan ? (
            <RequirePlan>{children}</RequirePlan>
          ) : (
            children
          )}
        </main>
      </div>
    </AbilityProvider>
  )
}
