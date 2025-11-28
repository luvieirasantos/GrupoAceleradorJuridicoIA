/**
 * Página de Relatórios
 *
 * Centro de relatórios e análises do sistema.
 * Exibe gráficos, métricas e exportações de dados.
 *
 * Funcionalidades:
 * - Dashboard analítico
 * - Gráficos de desempenho
 * - Filtros de período
 * - Exportação (PDF, Excel, CSV)
 * - Comparativos históricos
 * - Previsões e tendências]
 */

"use client"

import { BarChart3 } from "lucide-react"

export default function RelatoriosPage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cabeçalho da Página */}
      <div className="space-y-1 sm:space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
            <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
              Relatórios
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Análises e métricas de desempenho
            </p>
          </div>
        </div>
      </div>

      {/* Conteúdo - Placeholder */}
      <div className="rounded-lg border-2 border-dashed border-border p-8 sm:p-12 text-center">
        <BarChart3 className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg sm:text-xl font-semibold text-foreground">
          Página em Desenvolvimento
        </h3>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-md mx-auto">
          A funcionalidade de relatórios está sendo implementada.
          Em breve você poderá visualizar e exportar relatórios detalhados aqui.
        </p>
      </div>
    </div>
  )
}
