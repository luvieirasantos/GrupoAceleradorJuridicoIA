/**
 * Componente de Sidebar do Dashboard
 *
 * Menu lateral de navegação para a área autenticada do sistema.
 * Design moderno com overlay, animações suaves e navegação completa.
 *
 * Características:
 * - Animação de slide-in/out
 * - Overlay escuro com blur
 * - Links de navegação com ícones
 * - Indicador de rota ativa
 * - Fecha ao clicar fora ou pressionar ESC
 * - Totalmente acessível
 *
 * Responsividade:
 * - Mobile (< 640px): 85% da largura da tela (min 280px, max 320px)
 * - Tablet+ (> 640px): Largura fixa de 280px
 *
 * @component
 */

"use client"

import { useEffect, useMemo, memo, useCallback } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  Shield,
  ShoppingCart,
  X,
  User,
  Smartphone,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAbility } from "@/lib/hooks"
import type { Subject } from "@/lib/types/permissions.types"

/**
 * Props da DashboardSidebar
 */
interface DashboardSidebarProps {
  /** Estado de abertura da sidebar */
  isOpen: boolean

  /** Callback para fechar a sidebar */
  onClose: () => void
}

/**
 * Interface para item do menu de navegação
 */
interface NavItem {
  /** Nome exibido do item */
  label: string

  /** URL de destino */
  href: string

  /** Ícone do Lucide React */
  icon: React.ElementType

  /** Badge opcional (ex: contador de notificações) */
  badge?: number

  /** Subject/Recurso do CASL para verificação de permissão */
  subject: Subject
}

/**
 * Itens do menu de navegação
 */
const navigationItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    subject: "Dashboard",
  },
  {
    label: "Clientes",
    href: "/clientes",
    icon: Users,
    subject: "Clients",
  },
  {
    label: "Relatórios",
    href: "/relatorios",
    icon: BarChart3,
    subject: "Reports",
  },
  {
    label: "Configurações",
    href: "/configuracoes",
    icon: Settings,
    subject: "Settings",
  },
  {
    label: "Perfil",
    href: "/perfil",
    icon: User,
    subject: "Profile",
  },
  {
    label: "Admin",
    href: "/admin",
    icon: Shield,
    subject: "Admin",
  },
  {
    label: "Planos",
    href: "/admin/planos",
    icon: ShoppingCart,
    subject: "AdminPlans",
  },
  {
    label: "Vendedor",
    href: "/admin/vendedor",
    icon: ShoppingCart,
    subject: "Seller",
  },
]

/**
 * Componente DashboardSidebar
 *
 * Sidebar de navegação principal da área autenticada.
 */
const DashboardSidebarComponent = ({ isOpen, onClose }: DashboardSidebarProps) => {
  // Obtém a rota atual para destacar o item ativo
  const pathname = usePathname()

  // Obtém as habilidades do usuário atual
  const ability = useAbility()

  /**
   * Filtra os itens do menu baseado nas permissões do usuário (memoizado)
   * Remove itens que o usuário não tem permissão para visualizar
   */
  const visibleNavigationItems = useMemo(() => {
    return navigationItems.filter((item) => {
      // Verifica se o usuário tem permissão para visualizar este item
      return ability.can('view', item.subject)
    })
  }, [ability])

  /**
   * Fecha a sidebar ao pressionar Escape
   */
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }

    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [isOpen, onClose])

  /**
   * Previne scroll do body quando sidebar está aberta
   */
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }

    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  /**
   * Verifica se o item do menu está ativo (memoizado com useCallback)
   * Compara exatamente o pathname ou verifica se começa com href seguido de "/"
   */
  const isActiveRoute = useCallback((href: string) => {
    if (!pathname) return false
    if (pathname === href) return true
    return pathname.startsWith(href + "/")
  }, [pathname])

  return (
    <>
      {/* Overlay - Fundo escuro com blur */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar com largura responsiva */}
      <aside
        className={`fixed left-0 top-0 z-50 h-full w-[85vw] min-w-[280px] max-w-[320px] sm:w-[280px] transform bg-sidebar shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Menu de navegação do dashboard"
      >
        {/* Header da Sidebar */}
        <div className="flex items-center justify-between border-b border-border p-3 sm:p-4">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <Image
              src="/logo simbol.png"
              alt="Logo"
              width={28}
              height={28}
              className="h-7 w-7 sm:h-8 sm:w-8"
            />
            <span className="text-sm sm:text-base font-bold text-primary truncate">
              Dashboard
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 sm:p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Fechar menu"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        {/* Links de Navegação */}
        <nav className="flex flex-col gap-0.5 sm:gap-1 p-3 sm:p-4">
          {visibleNavigationItems.map((item) => {
            const Icon = item.icon
            const isActive = isActiveRoute(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                prefetch={true}
                className={cn(
                  "flex items-center justify-between gap-2 sm:gap-3 rounded-md px-2 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                  <span>{item.label}</span>
                </div>

                {/* Badge de notificação */}
                {item.badge && item.badge > 0 && (
                  <span
                    className={cn(
                      "flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                      isActive
                        ? "bg-primary-foreground text-primary"
                        : "bg-primary text-primary-foreground"
                    )}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Footer da Sidebar */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-border p-3 sm:p-4">
          <p className="text-center text-[10px] sm:text-xs text-muted-foreground">
            © 2025 Orion Prospect AI
          </p>
        </div>
      </aside>
    </>
  )
}

// Exporta o componente com memo para evitar re-renders desnecessários
export const DashboardSidebar = memo(DashboardSidebarComponent)
