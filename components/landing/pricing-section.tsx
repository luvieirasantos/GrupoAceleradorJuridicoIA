/**
 * Componente de Seção de Preços
 *
 * Exibe os planos públicos disponíveis na página inicial.
 * Busca os planos da API e renderiza cards de pricing responsivos.
 *
 * @component
 */

"use client"

import { useEffect, useState, memo, useCallback, useMemo } from "react"
import { Check, Loader2, AlertCircle } from "lucide-react"
import { planService } from "@/lib/services"
import type { Plan } from "@/lib/types"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Alert,
} from "@/components/ui"
import Link from "next/link"

/**
 * Componente PricingSection
 *
 * Renderiza a seção de preços com todos os planos públicos
 */
const PricingSectionComponent = () => {
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /**
   * Carrega os planos públicos ao montar o componente
   */
  useEffect(() => {
    let isMounted = true

    const loadPlans = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const publicPlans = await planService.getPublicPlans()

        if (isMounted) {
          console.log("📊 Planos públicos carregados:", publicPlans.length, publicPlans)
          setPlans(publicPlans)
        }
      } catch (err) {
        if (isMounted) {
          console.error("❌ Erro ao carregar planos:", err)
          setError("Não foi possível carregar os planos. Tente novamente mais tarde.")
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadPlans()

    return () => {
      isMounted = false
    }
  }, [])

  /**
   * Formata o preço para exibição (memoizado)
   * Converte de centavos para reais (divide por 100)
   */
  const formatPrice = useCallback((priceInCents: number) => {
    const priceInReais = priceInCents / 100
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(priceInReais)
  }, [])

  /**
   * Formata o limite de mensagens (memoizado)
   */
  const formatMessageLimit = useCallback((limit: number) => {
    if (limit >= 1000000) {
      return `${(limit / 1000000).toFixed(0)}M`
    }
    if (limit >= 1000) {
      return `${(limit / 1000).toFixed(0)} mil`
    }
    return limit.toString()
  }, [])

  return (
    <section id="pricing" className="py-20 px-4 bg-gradient-to-b from-white to-violet-50/30">
      <div className="container mx-auto max-w-7xl">
        {/* Header da Seção */}
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Planos e Preços
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Escolha o plano ideal para o seu escritório e comece a transformar sua gestão jurídica hoje mesmo
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Carregando planos...</p>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <Alert variant="destructive" className="max-w-2xl mx-auto">
            <AlertCircle className="h-4 w-4" />
            <p className="ml-2">{error}</p>
          </Alert>
        )}

        {/* Plans Grid */}
        {!isLoading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {/* Exibe todos os planos públicos */}
            {plans.map((plan, index) => (
              <Card
                key={plan.id}
                className={`relative border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${
                  index === 1
                    ? "border-primary shadow-xl scale-105 bg-gradient-to-br from-violet-50 to-purple-50"
                    : "border-border hover:border-primary/50"
                }`}
              >
                {/* Popular Badge */}
                {index === 1 && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg">
                      Mais Popular
                    </span>
                  </div>
                )}

                <CardHeader className="text-center pb-8 pt-6">
                  <CardTitle className="text-2xl font-bold text-foreground mb-2">
                    {plan.name}
                  </CardTitle>
                  <CardDescription className="text-base">
                    Até {formatMessageLimit(plan.messageLimit)} mensagens/mês
                  </CardDescription>
                  <div className="mt-6">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-5xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                        {formatPrice(plan.price)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">/mês</p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pb-8">
                  {/* Features List */}
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                        <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-sm text-foreground">
                        {formatMessageLimit(plan.messageLimit)} mensagens por mês
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                        <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-sm text-foreground">
                        Atendimento inteligente 24/7
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                        <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-sm text-foreground">
                        Qualificação automática de leads
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                        <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-sm text-foreground">
                        Agendamento de reuniões
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                        <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-sm text-foreground">
                        Relatórios e analytics
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                        <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-sm text-foreground">
                        Suporte técnico prioritário
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter>
                  <Link href="/cadastro" className="w-full">
                    <Button
                      className={`w-full h-12 text-base font-semibold transition-all ${
                        index === 1
                          ? "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
                          : ""
                      }`}
                      variant={index === 1 ? "default" : "outline"}
                    >
                      Começar Agora
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}

            {/* Card de Plano Personalizado (sempre exibido como 4º plano) */}
            <Card className="relative border-2 border-primary transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 bg-gradient-to-br from-primary/5 to-purple-50">
              <CardHeader className="text-center pb-8 pt-6">
                <CardTitle className="text-2xl font-bold text-foreground mb-2">
                  Personalizado
                </CardTitle>
                <CardDescription className="text-base">
                  Sob medida para seu escritório
                </CardDescription>
                <div className="mt-6">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-5xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                      Sob Consulta
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Preço personalizado</p>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pb-8">
                {/* Features List */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                      <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-sm text-foreground">
                      Mensagens ilimitadas ou customizadas
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                      <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-sm text-foreground">
                      Recursos exclusivos e personalizados
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                      <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-sm text-foreground">
                      Integração com seus sistemas
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                      <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-sm text-foreground">
                      Suporte dedicado 24/7
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                      <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-sm text-foreground">
                      Treinamento personalizado
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                      <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-sm text-foreground">
                      SLA garantido
                    </span>
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Link href="/contato" className="w-full">
                  <Button
                    className="w-full h-auto py-3 px-4 text-sm font-semibold transition-all border-2 border-primary flex items-center justify-center whitespace-normal text-center leading-tight"
                    variant="outline"
                  >
                    Entre em Contato com Nossos Especialistas
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && plans.length === 0 && (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">
              Nenhum plano disponível no momento.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

// Exporta o componente com memo para evitar re-renders desnecessários
export const PricingSection = memo(PricingSectionComponent)
