/**
 * Componente de Sidebar/Menu Lateral
 *
 * Menu lateral responsivo que aparece ao clicar no menu sanduíche.
 * Design moderno com overlay, animações suaves e navegação completa.
 *
 * Características:
 * - Animação de slide-in/out
 * - Overlay escuro com blur
 * - Links de navegação com ícones
 * - Botões de ação (Login/Cadastro)
 * - Fecha ao clicar fora
 * - Totalmente acessível
 *
 * Responsividade:
 * - Mobile (< 640px): 85% da largura da tela (min 280px, max 320px)
 * - Tablet+ (> 640px): Largura fixa de 320px
 *
 * @component
 */

"use client"

import { useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Home,
  Sparkles,
  Info,
  DollarSign,
  Mail,
  LogIn,
  UserPlus,
  X,
} from "lucide-react"
import { Button } from "@/components/ui"

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * Função para fazer scroll suave até uma seção e fechar o sidebar
 */
const scrollToSection = (sectionId: string, onClose: () => void) => {
  // Fecha o sidebar primeiro
  onClose()

  // Aguarda a animação de fechamento do sidebar antes de fazer o scroll
  setTimeout(() => {
    const element = document.getElementById(sectionId)
    if (element) {
      const headerOffset = 80 // Altura do header fixo
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      })
    }
  }, 300) // 300ms é o tempo da animação do sidebar
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  // Fecha a sidebar ao pressionar Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }

    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [isOpen, onClose])

  // Previne scroll do body quando sidebar está aberta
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
        className={`fixed left-0 top-0 z-50 h-full w-[85vw] min-w-[280px] max-w-[320px] sm:w-[320px] transform bg-sidebar shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Menu de navegação"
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
              Orion Prospect AI
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 sm:p-1.5 text-muted-foreground transition-all duration-300 hover:bg-primary/10 hover:text-primary hover:rotate-90 hover:scale-110 active:scale-95"
            aria-label="Fechar menu"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        {/* Links de Navegação */}
        <nav className="flex flex-col gap-0.5 sm:gap-1 p-3 sm:p-4">
          <Link
            href="/"
            onClick={onClose}
            className="group flex items-center gap-2 sm:gap-3 rounded-md px-2 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-sidebar-foreground transition-all duration-300 hover:bg-primary/10 hover:text-primary hover:pl-4"
          >
            <Home className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
            Início
          </Link>

          <button
            onClick={() => scrollToSection("features", onClose)}
            className="group flex items-center gap-2 sm:gap-3 rounded-md px-2 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-sidebar-foreground transition-all duration-300 hover:bg-primary/10 hover:text-primary hover:pl-4 text-left w-full"
          >
            <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
            Recursos
          </button>

          <button
            onClick={() => scrollToSection("pricing", onClose)}
            className="group flex items-center gap-2 sm:gap-3 rounded-md px-2 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-sidebar-foreground transition-all duration-300 hover:bg-primary/10 hover:text-primary hover:pl-4 text-left w-full"
          >
            <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
            Planos
          </button>
        </nav>

        {/* Divisor */}
        <div className="mx-3 sm:mx-4 my-2 border-t border-border" />

        {/* Botões de Ação */}
        <div className="flex flex-col gap-2 p-3 sm:p-4">
          <Link href="/login" onClick={onClose}>
            <Button
              variant="outline"
              className="w-full justify-start gap-2 text-xs sm:text-sm h-9 sm:h-10"
              size="sm"
            >
              <LogIn className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Entrar
            </Button>
          </Link>

          <Link href="/cadastro" onClick={onClose}>
            <Button
              className="w-full justify-start gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm h-9 sm:h-10"
              size="sm"
            >
              <UserPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Começar Agora
            </Button>
          </Link>
        </div>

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
