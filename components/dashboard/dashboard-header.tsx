/**
 * Componente de Header do Dashboard
 *
 * Header fixo para área autenticada do sistema.
 * Contém menu sanduíche, logo, busca e menu de usuário.
 *
 * Características:
 * - Fixo no topo (sticky)
 * - Menu sanduíche para abrir/fechar sidebar
 * - Logo e nome da empresa
 * - Menu dropdown do usuário (perfil, configurações, logout)
 * - Notificações (opcional)
 * - Totalmente responsivo
 *
 * Responsividade:
 * - Mobile (< 640px): Menu sanduíche + logo compacto + avatar
 * - Tablet (640px - 1024px): + nome da empresa
 * - Desktop (> 1024px): Layout completo com espaçamentos otimizados
 *
 * @component
 */

"use client"

import { useState, memo, useCallback, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Menu, X, Bell, Search, LogOut, Settings, User } from "lucide-react"
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui"
import { authService } from "@/lib/services"

/**
 * Props do DashboardHeader
 */
interface DashboardHeaderProps {
  /** Callback ao clicar no menu sanduíche */
  onMenuClick: () => void

  /** Estado atual da sidebar (aberta/fechada) */
  isSidebarOpen: boolean

  /** Nome do usuário logado */
  userName?: string

  /** Email do usuário logado */
  userEmail?: string

  /** URL da foto do usuário */
  userAvatar?: string
}

/**
 * Componente DashboardHeader
 *
 * Header principal da área autenticada do sistema.
 */
const DashboardHeaderComponent = ({
  onMenuClick,
  isSidebarOpen,
  userName = "Usuário",
  userEmail = "usuario@email.com",
  userAvatar,
}: DashboardHeaderProps) => {
  const router = useRouter()

  // Estado para controlar notificações
  const [notificationCount] = useState(3)

  /**
   * Função para fazer logout com useCallback para evitar re-renders
   */
  const handleLogout = useCallback(() => {
    authService.logout()
    router.push("/")
  }, [router])

  /**
   * Obtém as iniciais do nome do usuário para o avatar (memoizado)
   */
  const userInitials = useMemo(() => {
    return userName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }, [userName])

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Container com max-width para telas grandes */}
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 sm:h-16 lg:h-18 items-center justify-between gap-4">
          {/* Lado Esquerdo: Menu e Logo */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
            {/* Botão de Menu Sanduíche */}
            <button
              onClick={onMenuClick}
              className="inline-flex items-center justify-center rounded-md p-1.5 sm:p-2 text-primary transition-colors hover:bg-secondary hover:text-secondary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label={isSidebarOpen ? "Fechar menu" : "Abrir menu"}
            >
              {isSidebarOpen ? (
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </button>

            {/* Logo e Título */}
            <Link href="/dashboard" className="flex items-center space-x-2 sm:space-x-3">
              <Image
                src="/logo simbol.png"
                alt="Logo"
                width={28}
                height={28}
                className="h-7 w-7 sm:h-8 sm:w-8 lg:h-9 lg:w-9"
              />
              <span className="hidden sm:inline-block text-sm sm:text-base lg:text-lg font-bold text-primary">
                Orion Prospect AI
              </span>
            </Link>
          </div>

          {/* Lado Direito: Notificações e Usuário */}
          <div className="flex items-center gap-2 sm:gap-3">


            {/* Menu Dropdown do Usuário */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 rounded-full px-1 py-1 sm:px-1.5 sm:py-1 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  aria-label="Menu do usuário"
                >
                  <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
                    <AvatarImage src={userAvatar} alt={userName} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs sm:text-sm">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  {/* Nome do usuário - visível apenas em tablets+ */}
                  <span className="hidden md:inline-block text-sm font-medium text-foreground max-w-[120px] truncate">
                    {userName}
                  </span>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userName}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userEmail}
                    </p>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                  <Link href="/perfil" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Meu Perfil</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/configuracoes" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Configurações</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-red-scarlet focus:text-red-scarlet"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}

// Exporta o componente com memo para evitar re-renders desnecessários
export const DashboardHeader = memo(DashboardHeaderComponent)
