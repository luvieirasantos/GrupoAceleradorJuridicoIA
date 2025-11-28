/**
 * Layout de Autenticação - Redesenhado com Princípios Modernos de UX/UI
 *
 * Design moderno e profissional alinhado com a identidade visual da marca.
 * Melhorias implementadas:
 * - Paleta de cores consistente com globals.css (violet-royal, indigo-deep)
 * - Elementos de confiança e credibilidade
 * - Hierarquia visual aprimorada
 * - Micro-animações e transições suaves
 * - Design responsivo otimizado
 *
 * @layout
 */

import Image from "next/image"
import { Shield, Users, UserStar, TrendingUp, Sparkles } from "lucide-react"

/**
 * Componente AuthLayout
 *
 * @param children - Páginas filhas que serão renderizadas (LoginForm, RegisterForm, etc)
 * @returns Layout de autenticação com design split-screen moderno
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-950">
      {/* Elementos decorativos de fundo */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-4 top-0 h-72 w-72 animate-blob rounded-full bg-violet-400/20 blur-3xl" />
        <div className="animation-delay-2000 absolute -right-4 top-0 h-72 w-72 animate-blob rounded-full bg-indigo-400/20 blur-3xl" />
        <div className="animation-delay-4000 absolute -bottom-8 left-20 h-72 w-72 animate-blob rounded-full bg-purple-400/20 blur-3xl" />
      </div>

      <div className="container relative h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">

        {/* SEÇÃO ESQUERDA - Branding e Confiança */}
        <div className="relative hidden h-full flex-col bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-800 p-6 text-white lg:flex">
          {/* Pattern overlay sutil */}
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

          {/* Header com logo */}
          <div className="relative z-20 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
              <Image
                src="/logo simbol.png"
                alt="Logo"
                width={24}
                height={24}
                className="h-auto"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold">Orion Prospect</span>
              <span className="text-xs text-white/70">Powered by AI</span>
            </div>
          </div>

          {/* Conteúdo central */}
          <div className="relative z-20 my-auto space-y-3">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold leading-tight">
                Transforme seu Escritório com IA
              </h2>
              <p className="text-base text-white/80">
                Automatize processos, aumente produtividade e ofereça serviços de excelência.
              </p>
            </div>

            {/* Stats - Elementos de Prova Social */}
            <div className="grid grid-cols-3 gap-3 py-2">
              <div className="space-y-0.5">
                <div className="text-2xl font-bold">10k+</div>
                <div className="text-xs text-white/70">Usuários Ativos</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-2xl font-bold">98%</div>
                <div className="text-xs text-white/70">Satisfação</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-2xl font-bold">50h</div>
                <div className="text-xs text-white/70">Economizadas</div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid gap-2.5">
              <div className="flex items-center gap-2.5 rounded-lg bg-white/5 p-3 backdrop-blur-sm transition-all hover:bg-white/10">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <UserStar className="h-4 w-4" />
                </div>
                <div className="space-y-0">
                  <div className="text-sm font-semibold">Atendimento humanizado</div>
                  <div className="text-xs text-white/70">Respostas personalizadas</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-white/5 p-3 backdrop-blur-sm transition-all hover:bg-white/10">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="space-y-0">
                  <div className="text-sm font-semibold">IA Avançada</div>
                  <div className="text-xs text-white/70">Tecnologia de última geração</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-white/5 p-3 backdrop-blur-sm transition-all hover:bg-white/10">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="space-y-0">
                  <div className="text-sm font-semibold">Análise Preditiva</div>
                  <div className="text-xs text-white/70">Insights baseados em dados</div>
                </div>
              </div>
            </div>

            {/* Depoimento - Logo após Features com espaçamento mínimo */}
            <div className="pt-3">
              <div className="rounded-lg bg-white/5 p-3.5 backdrop-blur-sm">
                <div className="mb-2 flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="h-4 w-4 fill-yellow-400" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="mb-2 text-xs leading-relaxed">
                  "Reduzi meu tempo em tarefas administrativas em 70%. A plataforma é intuitiva e realmente entrega o que promete."
                </p>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-white/20" />
                  <div>
                    <div className="text-xs font-semibold">Dr. Carlos Silva</div>
                    <div className="text-[10px] text-white/70">Advogado, São Paulo</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SEÇÃO DIREITA - Formulários */}
        <div className="relative flex items-center justify-center p-4 lg:p-6">
          {/* Logo mobile */}
          <div className="absolute left-4 top-4 flex items-center gap-2 lg:hidden">
            <Image
              src="/logo simbol.png"
              alt="Logo"
              width={20}
              height={20}
              className="h-auto"
            />
            <span className="text-xs font-bold text-foreground">Orion Prospect</span>
          </div>

          <div className="mx-auto w-full max-w-[420px]">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
