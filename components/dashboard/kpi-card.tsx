/**
 * Componente de Card KPI (Key Performance Indicator)
 *
 * Card reutilizável para exibir indicadores chave de desempenho no dashboard.
 * Design moderno com ícone, título, valor e variação percentual.
 *
 * Características:
 * - Ícone customizável com fundo colorido
 * - Valor principal destacado
 * - Indicador de tendência (crescimento/queda) opcional
 * - Responsivo e acessível
 * - Efeito hover suave
 *
 * @component
 * @example
 * ```tsx
 * <KpiCard
 *   title="Mensagens Atendidas"
 *   value="1,234"
 *   icon={MessageSquare}
 *   iconColor="bg-primary/10"
 *   iconTextColor="text-primary"
 *   trend={{ value: 12, isPositive: true }}
 * />
 * ```
 */

"use client"

import { LucideIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui"
import { cn } from "@/lib/utils"

/**
 * Props do componente KpiCard
 */
interface KpiCardProps {
  /** Título do KPI (ex: "Mensagens Atendidas") */
  title: string

  /** Valor do KPI (ex: "1,234" ou "98%") */
  value: string | number

  /** Ícone do Lucide React */
  icon: LucideIcon

  /** Cor de fundo do ícone (ex: "bg-primary/10") */
  iconColor?: string

  /** Cor do ícone (ex: "text-primary") */
  iconTextColor?: string

  /** Descrição adicional opcional */
  description?: string

  /** Tendência de crescimento/queda */
  trend?: {
    /** Valor da variação (ex: 12 para +12%) */
    value: number
    /** Se a tendência é positiva (crescimento) ou negativa (queda) */
    isPositive: boolean
  }

  /** Classes CSS adicionais */
  className?: string
}

/**
 * Componente KpiCard
 *
 * Exibe um indicador chave de desempenho com ícone, título, valor e tendência.
 */
export function KpiCard({
  title,
  value,
  icon: Icon,
  iconColor = "bg-primary/10",
  iconTextColor = "text-primary",
  description,
  trend,
  className,
}: KpiCardProps) {
  return (
    <Card
      className={cn(
        "transition-all hover:shadow-lg hover:border-primary/50",
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        {/* Título do KPI */}
        <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>

        {/* Ícone do KPI */}
        <div
          className={cn(
            "flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg",
            iconColor
          )}
        >
          <Icon className={cn("h-4 w-4 sm:h-5 sm:w-5", iconTextColor)} />
        </div>
      </CardHeader>

      <CardContent>
        {/* Valor principal do KPI */}
        <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
          {value}
        </div>

        {/* Descrição ou Tendência */}
        <div className="mt-1 flex items-center gap-2 text-xs sm:text-sm">
          {trend && (
            <span
              className={cn(
                "font-medium",
                trend.isPositive ? "text-green-emerald" : "text-red-scarlet"
              )}
            >
              {trend.isPositive ? "+" : "-"}
              {Math.abs(trend.value)}%
            </span>
          )}

          {description && (
            <span className="text-muted-foreground">{description}</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
