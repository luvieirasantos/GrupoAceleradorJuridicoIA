/**
 * Página de Escolha de Plano
 *
 * Permite que usuários autenticados escolham um plano de assinatura.
 * Exibe todos os planos públicos disponíveis em um grid responsivo.
 *
 * Fluxo:
 * 1. Usuário visualiza todos os planos disponíveis
 * 2. Clica no plano desejado
 * 3. É redirecionado para a página de pagamento com o ID do plano
 *
 * @page
 */

"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Check, Loader2, AlertCircle, ArrowRight, Crown } from "lucide-react"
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

export default function EscolherPlanoPage() {
  const router = useRouter()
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
          setPlans(publicPlans)
        }
      } catch (err) {
        if (isMounted) {
          setError("Não foi possível carregar os planos. Tente novamente mais tarde.")
          console.error("Erro ao carregar planos:", err)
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
   * Formata o preço para exibição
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
   * Formata o limite de mensagens
   */
  const formatMessageLimit = useCallback((limit: number) => {
    if (limit >= 1000000) {
      return `${(limit / 1000000).toFixed(0)}M`
    }
    if (limit >= 1000) {
      return `${(limit / 1000).toFixed(0)}K`
    }
    return limit.toString()
  }, [])

  /**
   * Redireciona para a página de pagamento com o plano selecionado
   */
  const handleSelectPlan = useCallback((planId: string) => {
    router.push(`/pagamento?planId=${planId}`)
  }, [router])

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
          <Crown className="mr-2 h-4 w-4" />
          Escolha seu Plano
        </div>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Selecione o Plano Ideal
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Escolha o plano que melhor atende às necessidades do seu escritório e comece a transformar sua gestão jurídica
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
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
                <Button
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`w-full h-12 text-base font-semibold transition-all group ${
                    index === 1
                      ? "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
                      : ""
                  }`}
                  variant={index === 1 ? "default" : "outline"}
                >
                  Escolher este Plano
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Info Box */}
      {!isLoading && !error && (
        <div className="mt-12 max-w-3xl mx-auto">
          <Alert className="border-primary/20 bg-primary/5">
            <AlertCircle className="h-4 w-4 text-primary" />
            <div className="ml-2">
              <p className="font-semibold text-foreground">Escolha com segurança</p>
              <p className="text-sm text-muted-foreground mt-1">
                Você poderá alterar seu plano a qualquer momento. Todos os planos incluem 7 dias de teste grátis.
              </p>
            </div>
          </Alert>
        </div>
      )}
    </div>
  )
}
