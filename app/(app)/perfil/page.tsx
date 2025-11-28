/**
 * Página de Perfil do Usuário
 *
 * Permite ao usuário visualizar e editar seus dados cadastrais.
 * Utiliza os endpoints GET /users/me e PATCH /users/profile.
 *
 * Funcionalidades:
 * - Visualizar dados do perfil (nome, email, role, tenant)
 * - Editar nome do usuário
 * - Editar nome do tenant/empresa
 * - Alterar senha
 * - Visualizar informações de conta (data de criação, última atualização)
 *
 * @page
 */

"use client"

import { useState, useEffect } from "react"
import { User, Save, Loader2, CheckCircle2, Mail, Building2, Calendar, Shield, Eye, EyeOff, CreditCard, DollarSign, Clock } from "lucide-react"
import { toast } from "sonner"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Badge,
} from "@/components/ui"
import { userService, paymentService } from "@/lib/services"
import type { User as UserType, UpdateProfileData, UpdateInternalProfileData, Subscription } from "@/lib/types"

/**
 * Mapeamento de roles para labels amigáveis
 */
const ROLE_LABELS: Record<string, string> = {
  USER: "Usuário",
  SYSTEM_ADM: "Administrador do Sistema",
  SALES: "Vendedor",
}

/**
 * Mapeamento de roles para variantes de badge
 */
const ROLE_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  USER: "default",
  SYSTEM_ADM: "destructive",
  SALES: "secondary",
}

/**
 * Componente da página de Perfil
 */
export default function PerfilPage() {
  /**
   * Estado do usuário carregado
   */
  const [user, setUser] = useState<UserType | null>(null)

  /**
   * Estado das assinaturas
   */
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(false)

  /**
   * Estados do formulário de edição
   */
  const [name, setName] = useState("")
  const [tenantName, setTenantName] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  /**
   * Estados de controle
   */
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Carrega os dados do perfil ao montar o componente
   */
  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const userData = await userService.getMyProfile()
        setUser(userData)
        setName(userData.name)
        setTenantName(userData.tenantName || "")

        // Carrega assinaturas apenas para usuários USER
        if (userData.role === "USER") {
          setIsLoadingSubscriptions(true)
          try {
            const subs = await paymentService.listSubscriptions()
            setSubscriptions(subs)
          } catch (err) {
            console.error("Erro ao carregar assinaturas:", err)
            // Não exibe erro, apenas não mostra assinaturas
          } finally {
            setIsLoadingSubscriptions(false)
          }
        }
      } catch (err) {
        console.error("Erro ao carregar perfil:", err)
        setError("Não foi possível carregar os dados do perfil. Tente novamente.")
        toast.error("Erro ao carregar perfil")
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [])

  /**
   * Função de submissão do formulário
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validação de senha
    if (newPassword && newPassword !== confirmPassword) {
      toast.error("As senhas não coincidem")
      return
    }

    if (newPassword && newPassword.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres")
      return
    }

    setIsSaving(true)
    setSaveSuccess(false)

    try {
      const isInternalUser = user?.role === "SALES" || user?.role === "SYSTEM_ADM"
      let updatedUser: UserType

      if (isInternalUser) {
        // Usuários internos (SALES/SYSTEM_ADM) usam endpoint interno
        const updateData: UpdateInternalProfileData = {}

        if (name !== user?.name) {
          updateData.name = name
        }

        if (newPassword) {
          updateData.password = newPassword
        }

        // Verifica se há algo para atualizar
        if (Object.keys(updateData).length === 0) {
          toast.info("Nenhuma alteração detectada")
          setIsSaving(false)
          return
        }

        updatedUser = await userService.updateInternalProfile(updateData)
      } else {
        // Usuários comuns (USER) usam endpoint de perfil
        const updateData: UpdateProfileData = {}

        if (name !== user?.name) {
          updateData.name = name
        }

        if (tenantName !== (user?.tenantName || "")) {
          updateData.tenantName = tenantName
        }

        if (newPassword) {
          updateData.password = newPassword
        }

        // Verifica se há algo para atualizar
        if (Object.keys(updateData).length === 0) {
          toast.info("Nenhuma alteração detectada")
          setIsSaving(false)
          return
        }

        updatedUser = await userService.updateMyProfile(updateData)
      }

      setUser(updatedUser)
      setName(updatedUser.name)
      setTenantName(updatedUser.tenantName || "")
      setNewPassword("")
      setConfirmPassword("")

      setSaveSuccess(true)
      toast.success("Perfil atualizado com sucesso!")

      // Remove mensagem de sucesso após 3 segundos
      setTimeout(() => {
        setSaveSuccess(false)
      }, 3000)
    } catch (err) {
      console.error("Erro ao atualizar perfil:", err)
      toast.error("Erro ao atualizar perfil. Tente novamente.")
    } finally {
      setIsSaving(false)
    }
  }

  /**
   * Formata data para exibição
   */
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  /**
   * Formata data simples (sem hora)
   */
  const formatSimpleDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  /**
   * Formata valor em reais
   * Converte de centavos para reais (divide por 100)
   */
  const formatCurrency = (valueInCents: number) => {
    const valueInReais = valueInCents / 100
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valueInReais)
  }

  /**
   * Mapeia status da assinatura para badge variant
   */
  const getSubscriptionStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "ACTIVE":
        return "default"
      case "OVERDUE":
        return "destructive"
      case "CANCELED":
        return "secondary"
      case "EXPIRED":
        return "outline"
      default:
        return "outline"
    }
  }

  /**
   * Mapeia status da assinatura para label
   */
  const getSubscriptionStatusLabel = (status: string): string => {
    switch (status) {
      case "ACTIVE":
        return "Ativa"
      case "OVERDUE":
        return "Atrasada"
      case "CANCELED":
        return "Cancelada"
      case "EXPIRED":
        return "Expirada"
      default:
        return status
    }
  }

  /**
   * Mapeia ciclo de cobrança para label
   */
  const getBillingCycleLabel = (cycle: string): string => {
    switch (cycle) {
      case "MONTHLY":
        return "Mensal"
      case "QUARTERLY":
        return "Trimestral"
      case "SEMIANNUALLY":
        return "Semestral"
      case "YEARLY":
        return "Anual"
      default:
        return cycle
    }
  }

  /**
   * Mapeia tipo de pagamento para label
   */
  const getBillingTypeLabel = (type: string): string => {
    switch (type) {
      case "CREDIT_CARD":
        return "Cartão de Crédito"
      case "PIX":
        return "PIX"
      case "BOLETO":
        return "Boleto"
      default:
        return type
    }
  }

  /**
   * Exibe loading enquanto carrega o perfil
   */
  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <div className="space-y-1 sm:space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
              <User className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
                Meu Perfil
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Gerencie suas informações pessoais
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  /**
   * Exibe erro se houver falha ao carregar
   */
  if (error) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <div className="space-y-1 sm:space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
              <User className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
                Meu Perfil
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Gerencie suas informações pessoais
              </p>
            </div>
          </div>
        </div>

        <Card>
          <CardContent className="py-12">
            <div className="text-center text-destructive">
              <p>{error}</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                Tentar novamente
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  /**
   * Renderiza o formulário de perfil
   */
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cabeçalho da Página */}
      <div className="space-y-1 sm:space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
            <User className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
              Meu Perfil
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Gerencie suas informações pessoais
            </p>
          </div>
        </div>
      </div>

      {/* Grid de Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Coluna Principal - Formulário de Edição */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Card: Informações Pessoais */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Informações Pessoais</CardTitle>
                <CardDescription>
                  Atualize seu nome e dados de contato
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Nome */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm sm:text-base font-medium">
                    Nome Completo
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                    maxLength={100}
                    required
                  />
                </div>

                {/* Email (somente leitura) */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm sm:text-base font-medium">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="pl-10 bg-muted"
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    O email não pode ser alterado
                  </p>
                </div>

                {/* Nome do Tenant/Empresa - Apenas para usuários USER */}
                {user?.role === "USER" && (
                  <div className="space-y-2">
                    <Label htmlFor="tenantName" className="text-sm sm:text-base font-medium">
                      Nome da Empresa/Escritório
                    </Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="tenantName"
                        type="text"
                        value={tenantName}
                        onChange={(e) => setTenantName(e.target.value)}
                        placeholder="Nome da sua empresa ou escritório"
                        className="pl-10"
                        maxLength={100}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Card: Alterar Senha */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Alterar Senha</CardTitle>
                <CardDescription>
                  Deixe em branco para manter a senha atual
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Nova Senha */}
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm sm:text-base font-medium">
                    Nova Senha
                  </Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Digite a nova senha"
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirmar Senha */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm sm:text-base font-medium">
                    Confirmar Nova Senha
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirme a nova senha"
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {newPassword && confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-xs sm:text-sm text-destructive">
                      As senhas não coincidem
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Botões de Ação */}
            <div className="flex items-center gap-4">
              <Button
                type="submit"
                size="lg"
                disabled={isSaving}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Alterações
                  </>
                )}
              </Button>

              {saveSuccess && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-medium">Perfil atualizado!</span>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Coluna Lateral - Informações da Conta e Assinatura */}
        <div className="space-y-6">
          {/* Card: Assinatura Ativa - Apenas para usuários USER */}
          {user?.role === "USER" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Assinatura</CardTitle>
                <CardDescription>
                  Informações do seu plano
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoadingSubscriptions ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : subscriptions.length > 0 ? (
                  <>
                    {subscriptions.map((subscription) => (
                      <div key={subscription.id} className="space-y-4 pb-4 border-b last:border-b-0 last:pb-0">
                        {/* Status */}
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Status</span>
                          <Badge variant={getSubscriptionStatusVariant(subscription.status)}>
                            {getSubscriptionStatusLabel(subscription.status)}
                          </Badge>
                        </div>

                        {/* Valor */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Valor</span>
                          </div>
                          <span className="text-sm font-semibold">
                            {formatCurrency(subscription.value)}
                          </span>
                        </div>

                        {/* Ciclo */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Ciclo</span>
                          </div>
                          <span className="text-sm">
                            {getBillingCycleLabel(subscription.cycle)}
                          </span>
                        </div>

                        {/* Forma de Pagamento */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Pagamento</span>
                          </div>
                          <span className="text-sm">
                            {getBillingTypeLabel(subscription.billingType)}
                          </span>
                        </div>

                        {/* Próximo Vencimento */}
                        {subscription.nextDueDate && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm font-medium">Próximo vencimento</span>
                            </div>
                            <span className="text-sm">
                              {formatSimpleDate(subscription.nextDueDate)}
                            </span>
                          </div>
                        )}

                        {/* Data de Cancelamento */}
                        {subscription.canceledAt && (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm font-medium">Cancelada em</span>
                            </div>
                            <p className="text-sm text-muted-foreground pl-6">
                              {formatSimpleDate(subscription.canceledAt)}
                            </p>
                            {subscription.cancellationReason && (
                              <p className="text-xs text-muted-foreground pl-6 italic">
                                {subscription.cancellationReason}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Descrição */}
                        {subscription.description && (
                          <div className="space-y-1">
                            <span className="text-sm font-medium">Descrição</span>
                            <p className="text-xs text-muted-foreground">
                              {subscription.description}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="text-center py-6 text-sm text-muted-foreground">
                    Nenhuma assinatura encontrada
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Card: Informações da Conta */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Informações da Conta</CardTitle>
              <CardDescription>
                Detalhes sobre sua conta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Role/Função */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Função</span>
                </div>
                <Badge variant={ROLE_VARIANTS[user?.role || "USER"]}>
                  {ROLE_LABELS[user?.role || "USER"]}
                </Badge>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <Badge variant={user?.active ? "default" : "secondary"}>
                  {user?.active ? "Ativo" : "Inativo"}
                </Badge>
              </div>

              {/* Data de Criação */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Conta criada em</span>
                </div>
                <p className="text-sm text-muted-foreground pl-6">
                  {user?.createdAt ? formatDate(user.createdAt) : "-"}
                </p>
              </div>

              {/* Última Atualização */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Última atualização</span>
                </div>
                <p className="text-sm text-muted-foreground pl-6">
                  {user?.updatedAt ? formatDate(user.updatedAt) : "-"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Card: ID da Conta */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Identificadores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <span className="text-sm font-medium">ID do Usuário</span>
                <p className="text-xs text-muted-foreground font-mono break-all">
                  {user?.id}
                </p>
              </div>
              {user?.tenantId && (
                <div className="space-y-1">
                  <span className="text-sm font-medium">ID do Tenant</span>
                  <p className="text-xs text-muted-foreground font-mono break-all">
                    {user.tenantId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
