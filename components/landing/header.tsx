"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui"

interface HeaderProps {
  onMenuClick: () => void
  isSidebarOpen: boolean
}

/**
 * Função para fazer scroll suave até uma seção
 */
const scrollToSection = (sectionId: string) => {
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
}

export function Header({ onMenuClick, isSidebarOpen }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Container com max-width para telas grandes */}
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 sm:h-16 lg:h-18 items-center justify-between">
          {/* Logo e Nome */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
            {/* Botão de Menu Sanduíche */}
            <button
              onClick={onMenuClick}
              className="inline-flex items-center justify-center rounded-md p-1.5 sm:p-2 text-primary transition-all duration-300 hover:bg-primary/10 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/50"
              aria-label={isSidebarOpen ? "Fechar menu" : "Abrir menu"}
            >
              {isSidebarOpen ? (
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </button>

            {/* Logo e Título */}
            <Link href="/" className="flex items-center space-x-2 sm:space-x-3 group transition-all duration-300 hover:scale-105">
              <Image
                src="/logo simbol.png"
                alt="Logo"
                width={28}
                height={28}
                className="h-7 w-7 sm:h-8 sm:w-8 lg:h-9 lg:w-9 transition-transform duration-300 group-hover:rotate-12"
              />
              <span className="hidden text-sm sm:inline-block sm:text-base lg:text-lg font-bold text-primary transition-colors duration-300 group-hover:text-purple-700">
                Orion Prospect AI
              </span>
            </Link>
          </div>

          {/* Navegação Desktop - Hidden on Mobile/Tablet */}
          <nav className="hidden lg:flex items-center space-x-4 xl:space-x-8">
            <button
              onClick={() => scrollToSection("features")}
              className="relative text-sm xl:text-base font-medium text-muted-foreground transition-all duration-300 hover:text-primary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full cursor-pointer"
            >
              Recursos
            </button>
            <button
              onClick={() => scrollToSection("pricing")}
              className="relative text-sm xl:text-base font-medium text-muted-foreground transition-all duration-300 hover:text-primary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full cursor-pointer"
            >
              Planos
            </button>
          </nav>

          {/* Botões de Ação */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="hidden md:block">
              <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                Entrar
              </Button>
            </Link>
            <Link href="/cadastro">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm px-3 sm:px-4"
              >
                <span className="hidden xs:inline">Começar Agora</span>
                <span className="xs:hidden">Começar</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
