/**
 * Página Principal do Dashboard
 *
 * Dashboard estilo PowerBI com visão geral completa da conta.
 * Exibe métricas, status de instâncias, uso do plano e informações de pagamento.
 *
 * @page
 */

"use client"

import { useState, useEffect } from "react"
import {
  Smartphone,
  CalendarDays,
  TrendingUp,
  Activity,
  CheckCircle2,
  XCircle,
  Loader2,
  CreditCard,
  Package,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  Badge,
  Skeleton,
} from "@/components/ui"
import { tenantService, uazapiService, paymentService } from "@/lib/services"
import type { TenantPlanStatus, WhatsAppInstance, Subscription } from "@/lib/types"

/**
 * Componente da página Dashboard
 */
export default function DashboardPage() {
  // Estados de dados
  const [planStatus, setPlanStatus] = useState<TenantPlanStatus | null>(null)
  const [instances, setInstances] = useState<WhatsAppInstance[]>([])
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])

  // Estados de loading
  const [isLoadingPlan, setIsLoadingPlan] = useState(true)
  const [isLoadingInstances, setIsLoadingInstances] = useState(true)
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(true)

  /**
   * Busca os dados do dashboard ao montar o componente
   */
  useEffect(() => {
    const fetchDashboardData = async () => {
      // Busca status do plano
      try {
        const status = await tenantService.getMyTenantStatus()
        setPlanStatus(status)
      } catch (err: any) {
        console.warn("⚠️ Status do plano não disponível:", err?.message)
      } finally {
        setIsLoadingPlan(false)
      }

      // Busca instâncias do WhatsApp
      try {
        const whatsappInstances = await uazapiService.listInstances()
        setInstances(whatsappInstances)
      } catch (err: any) {
        console.warn("⚠️ Nenhuma instância encontrada:", err?.message)
      } finally {
        setIsLoadingInstances(false)
      }

      // Busca assinaturas
      try {
        const subs = await paymentService.listSubscriptions()
        setSubscriptions(subs)
      } catch (err: any) {
        console.warn("⚠️ Assinaturas não disponíveis:", err?.message)
      } finally {
        setIsLoadingSubscriptions(false)
      }
    }

    fetchDashboardData()
  }, [])

  /**
   * Formata números grandes para exibição
   * Exemplo: 1234 -> "1.234"
   */
  const formatNumber = (num: number): string => {
    return num.toLocaleString("pt-BR")
  }

  /**
   * Formata data para exibição
   */
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  }

  // Métricas calculadas
  const connectedInstances = instances.filter(i => i.status === "CONNECTED").length
  const activeSubscription = subscriptions.find(s => s.status === "ACTIVE")

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Visão Geral</h1>
        <p className="text-muted-foreground">
          Acompanhe suas métricas e status da conta em tempo real
        </p>
      </div>

      {/* Cards de Métricas Principais - Grid 3 colunas */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Métrica 1: Números Conectados */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Números Conectados
            </CardTitle>
            <Smartphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingInstances ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold">{connectedInstances}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {instances.length} total{instances.length !== 1 ? '' : ''}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Métrica 2: Uso do Plano */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Uso do Plano
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingPlan ? (
              <Skeleton className="h-8 w-24" />
            ) : planStatus ? (
              <>
                <div className="text-2xl font-bold">
                  {planStatus.usagePercentage.toFixed(0)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatNumber(planStatus.messagesRemaining)} mensagens restantes
                </p>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">Sem dados</div>
            )}
          </CardContent>
        </Card>

        {/* Métrica 3: Status da Assinatura */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Status da Assinatura
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingSubscriptions ? (
              <Skeleton className="h-8 w-20" />
            ) : activeSubscription ? (
              <>
                <div className="text-2xl font-bold">
                  <Badge variant="default" className="text-sm">
                    Ativo
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Próximo pagamento em breve
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  <Badge variant="secondary" className="text-sm">
                    Inativo
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Nenhuma assinatura ativa
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Uso do Plano - Destaque */}
      {planStatus && !isLoadingPlan && (
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Plano {planStatus.currentPlan.name}</CardTitle>
                <CardDescription className="mt-1">
                  {formatNumber(planStatus.currentPlan.messageLimit)} mensagens por mês
                </CardDescription>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Barra de Progresso */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Mensagens Enviadas</span>
                <span className="font-bold text-lg">
                  {formatNumber(planStatus.messagesSent)} <span className="text-muted-foreground font-normal">/ {formatNumber(planStatus.currentPlan.messageLimit)}</span>
                </span>
              </div>
              <Progress
                value={planStatus.usagePercentage}
                className="h-3"
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{planStatus.usagePercentage.toFixed(1)}% utilizado</span>
                <span>{formatNumber(planStatus.messagesRemaining)} restantes</span>
              </div>
            </div>

            {/* Renovação */}
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                Renovação em <strong>{formatDate(planStatus.renewalDate)}</strong> ({planStatus.daysUntilRenewal} dias)
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grid 2 Colunas: Instâncias e Assinaturas */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Instâncias WhatsApp */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Números WhatsApp
            </CardTitle>
            <CardDescription>
              Seus números conectados e status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingInstances ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : instances.length > 0 ? (
              <div className="space-y-3">
                {instances.map((instance) => (
                  <div
                    key={instance.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      {instance.status === "CONNECTED" ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : instance.status === "CONNECTING" ? (
                        <Loader2 className="h-5 w-5 text-yellow-500 animate-spin" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                      <div>
                        <p className="font-medium">+{instance.ownerNumber.toString()}</p>
                        <p className="text-xs text-muted-foreground">
                          {instance.status === "CONNECTED" ? "Conectado" : instance.status === "CONNECTING" ? "Conectando" : "Desconectado"}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={instance.status === "CONNECTED" ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {instance.webhookConfigured ? "Webhook OK" : "Sem Webhook"}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Smartphone className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Nenhum número conectado</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Assinaturas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Assinaturas
            </CardTitle>
            <CardDescription>
              Histórico e status de pagamentos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingSubscriptions ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
              </div>
            ) : subscriptions.length > 0 ? (
              <div className="space-y-3">
                {subscriptions.slice(0, 3).map((subscription) => (
                  <div
                    key={subscription.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div>
                      <p className="font-medium">Plano {subscription.planId}</p>
                      <p className="text-xs text-muted-foreground">
                        ID: {subscription.id.slice(0, 8)}...
                      </p>
                    </div>
                    <Badge
                      variant={subscription.status === "ACTIVE" ? "default" : "secondary"}
                    >
                      {subscription.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Nenhuma assinatura encontrada</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
