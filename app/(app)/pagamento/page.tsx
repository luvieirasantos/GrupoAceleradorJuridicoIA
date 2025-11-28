/**
 * Página de Pagamento
 *
 * Permite que usuários autenticados finalizem a compra de um plano.
 * Exibe o resumo do plano selecionado e formulário de pagamento.
 *
 * Fluxo:
 * 1. Usuário chega com planId na query string
 * 2. Carrega os detalhes do plano
 * 3. Preenche informações de pagamento
 * 4. Processa o pagamento
 * 5. Redireciona para página de sucesso
 *
 * @page
 */

"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  CreditCard,
  Lock,
  Check,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck
} from "lucide-react"
import { planService, paymentService, authService } from "@/lib/services"
import type { Plan, CreateSubscriptionData } from "@/lib/types"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Alert,
  Input,
  Label,
} from "@/components/ui"
import Link from "next/link"

interface PaymentFormData {
  // Informações pessoais
  fullName: string
  email: string
  phone: string
  cpf: string

  // Informações de endereço
  zipCode: string
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string

  // Informações de pagamento
  cardNumber: string
  cardName: string
  expiryDate: string
  cvv: string
}

function PaymentPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const planId = searchParams.get("planId")

  const [plan, setPlan] = useState<Plan | null>(null)
  const [isLoadingPlan, setIsLoadingPlan] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isLoadingCEP, setIsLoadingCEP] = useState(false)
  const [cepError, setCepError] = useState<string | null>(null)

  const [formData, setFormData] = useState<PaymentFormData>({
    fullName: "",
    email: "",
    phone: "",
    cpf: "",
    zipCode: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: "",
  })

  /**
   * Carrega os detalhes do plano selecionado
   */
  useEffect(() => {
    if (!planId) {
      setError("Nenhum plano selecionado. Por favor, escolha um plano primeiro.")
      setIsLoadingPlan(false)
      return
    }

    let isMounted = true

    const loadPlan = async () => {
      try {
        setIsLoadingPlan(true)
        setError(null)

        // Busca todos os planos e encontra o selecionado
        const publicPlans = await planService.getPublicPlans()
        const selectedPlan = publicPlans.find(p => p.id === planId)

        if (!selectedPlan) {
          throw new Error("Plano não encontrado")
        }

        if (isMounted) {
          setPlan(selectedPlan)
        }
      } catch (err) {
        if (isMounted) {
          setError("Não foi possível carregar os detalhes do plano. Tente novamente.")
          console.error("Erro ao carregar plano:", err)
        }
      } finally {
        if (isMounted) {
          setIsLoadingPlan(false)
        }
      }
    }

    loadPlan()

    return () => {
      isMounted = false
    }
  }, [planId])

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
      return `${(limit / 1000000).toFixed(0)} milhão`
    }
    if (limit >= 1000) {
      return `${(limit / 1000).toFixed(0)} mil`
    }
    return limit.toString()
  }, [])

  /**
   * Atualiza um campo do formulário
   */
  const handleInputChange = useCallback((field: keyof PaymentFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }, [])

  /**
   * Formata CPF enquanto digita (000.000.000-00)
   */
  const formatCPF = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length <= 3) return cleaned
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`
    if (cleaned.length <= 9) return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9, 11)}`
  }, [])

  /**
   * Formata telefone enquanto digita (11) 99999-9999
   */
  const formatPhone = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length <= 2) return cleaned
    if (cleaned.length <= 7) return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`
    if (cleaned.length <= 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`
    }
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`
  }, [])

  /**
   * Formata CEP enquanto digita (00000-000)
   */
  const formatCEP = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length <= 5) return cleaned
    return `${cleaned.slice(0, 5)}-${cleaned.slice(5, 8)}`
  }, [])

  /**
   * Busca o endereço pela API ViaCEP
   */
  const fetchAddressByCEP = useCallback(async (cep: string) => {
    // Limpa o CEP (remove tudo que não for número)
    const cleanedCEP = cep.replace(/\D/g, "")

    // Valida se tem 8 dígitos
    if (cleanedCEP.length !== 8) {
      setCepError("CEP deve ter 8 dígitos")
      return
    }

    setIsLoadingCEP(true)
    setCepError(null)

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanedCEP}/json/`)
      const data = await response.json()

      // Verifica se o CEP é válido (API retorna erro: true quando não encontrado)
      if (data.erro) {
        setCepError("CEP não encontrado")
        return
      }

      // Preenche os campos automaticamente
      setFormData(prev => ({
        ...prev,
        street: data.logradouro || "",
        neighborhood: data.bairro || "",
        city: data.localidade || "",
        state: data.uf || "",
      }))

      console.log("✅ Endereço encontrado:", data)
    } catch (err) {
      console.error("❌ Erro ao buscar CEP:", err)
      setCepError("Erro ao buscar CEP. Tente novamente.")
    } finally {
      setIsLoadingCEP(false)
    }
  }, [])

  /**
   * Handler para quando o usuário sai do campo CEP (onBlur)
   */
  const handleCEPBlur = useCallback(() => {
    if (formData.zipCode) {
      fetchAddressByCEP(formData.zipCode)
    }
  }, [formData.zipCode, fetchAddressByCEP])

  /**
   * Formata o número do cartão enquanto digita
   */
  const formatCardNumber = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, "")
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, "$1 ")
    return formatted.slice(0, 19) // 16 dígitos + 3 espaços
  }, [])

  /**
   * Formata a data de expiração enquanto digita
   */
  const formatExpiryDate = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`
    }
    return cleaned
  }, [])

  /**
   * Valida CPF usando o algoritmo oficial
   */
  const validateCPF = useCallback((cpf: string): boolean => {
    const cleanCpf = cpf.replace(/\D/g, "")

    if (cleanCpf.length !== 11) return false

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cleanCpf)) return false

    // Validação dos dígitos verificadores
    let sum = 0
    let remainder

    for (let i = 1; i <= 9; i++) {
      sum += parseInt(cleanCpf.substring(i - 1, i)) * (11 - i)
    }

    remainder = (sum * 10) % 11
    if (remainder === 10 || remainder === 11) remainder = 0
    if (remainder !== parseInt(cleanCpf.substring(9, 10))) return false

    sum = 0
    for (let i = 1; i <= 10; i++) {
      sum += parseInt(cleanCpf.substring(i - 1, i)) * (12 - i)
    }

    remainder = (sum * 10) % 11
    if (remainder === 10 || remainder === 11) remainder = 0
    if (remainder !== parseInt(cleanCpf.substring(10, 11))) return false

    return true
  }, [])

  /**
   * Valida formato de email
   */
  const validateEmail = useCallback((email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }, [])

  /**
   * Verifica se um campo específico tem erro
   */
  const isFieldInvalid = useCallback((fieldName: keyof PaymentFormData): boolean => {
    if (!hasSubmitted) return false

    switch (fieldName) {
      case "fullName":
        return !formData.fullName?.trim()
      case "email":
        return !formData.email?.trim() || !validateEmail(formData.email)
      case "phone": {
        const cleanPhone = formData.phone.replace(/\D/g, "")
        return !formData.phone?.trim() || cleanPhone.length < 10 || cleanPhone.length > 11
      }
      case "cpf":
        return !formData.cpf?.trim() || !validateCPF(formData.cpf)
      case "zipCode":
        return !formData.zipCode?.trim()
      case "number":
        return !formData.number?.trim()
      case "cardNumber": {
        const cleanCard = formData.cardNumber.replace(/\s/g, "")
        return !formData.cardNumber?.trim() || cleanCard.length !== 16
      }
      case "cardName":
        return !formData.cardName?.trim()
      case "expiryDate":
        return !formData.expiryDate?.trim()
      case "cvv":
        return !formData.cvv?.trim() || formData.cvv.length < 3
      default:
        return false
    }
  }, [formData, hasSubmitted, validateEmail, validateCPF])

  /**
   * Valida o formulário com feedback visual
   */
  const validateForm = useCallback((): boolean => {
    const errors: string[] = []

    // Valida campos obrigatórios
    if (!formData.fullName?.trim()) {
      errors.push("Nome completo é obrigatório")
    }

    if (!formData.email?.trim()) {
      errors.push("E-mail é obrigatório")
    } else if (!validateEmail(formData.email)) {
      errors.push("E-mail inválido")
    }

    if (!formData.phone?.trim()) {
      errors.push("Telefone é obrigatório")
    } else {
      const cleanPhone = formData.phone.replace(/\D/g, "")
      if (cleanPhone.length < 10 || cleanPhone.length > 11) {
        errors.push("Telefone inválido - use (11) 99999-9999")
      }
    }

    if (!formData.cpf?.trim()) {
      errors.push("CPF é obrigatório")
    } else if (!validateCPF(formData.cpf)) {
      errors.push("CPF inválido")
    }

    if (!formData.zipCode?.trim()) {
      errors.push("CEP é obrigatório")
    }

    if (!formData.number?.trim()) {
      errors.push("Número é obrigatório")
    }

    if (!formData.cardNumber?.trim()) {
      errors.push("Número do cartão é obrigatório")
    } else if (formData.cardNumber.replace(/\s/g, "").length !== 16) {
      errors.push("Número do cartão deve ter 16 dígitos")
    }

    if (!formData.cardName?.trim()) {
      errors.push("Nome no cartão é obrigatório")
    }

    if (!formData.expiryDate?.trim()) {
      errors.push("Data de validade é obrigatória")
    }

    if (!formData.cvv?.trim()) {
      errors.push("CVV é obrigatório")
    } else if (formData.cvv.length < 3) {
      errors.push("CVV deve ter 3 ou 4 dígitos")
    }

    if (errors.length > 0) {
      setError(errors.join(" • "))
      return false
    }

    return true
  }, [formData, validateEmail, validateCPF])

  /**
   * Processa o pagamento
   */
  const handleSubmitPayment = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setHasSubmitted(true)

    if (!validateForm() || !planId) {
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      // Verifica se o usuário está autenticado
      const token = authService.getAuthToken()
      const userData = authService.getUserData()

      console.log("=== Debug de Autenticação ===")
      console.log("Token presente:", !!token)
      console.log("UserData:", userData)

      if (!token) {
        setError("Você precisa estar logado para realizar a compra. Por favor, faça login novamente.")
        setIsProcessing(false)
        return
      }

      // Verifica se é um usuário USER (com tenant)
      if (userData?.role !== "USER") {
        setError("Apenas usuários podem realizar compras. Usuários administrativos não podem fazer pagamentos.")
        setIsProcessing(false)
        return
      }

      if (!userData?.tenantId) {
        setError("Sua conta não está vinculada a uma empresa. Entre em contato com o suporte.")
        setIsProcessing(false)
        return
      }

      // Extrai mês e ano da data de expiração
      const [expiryMonth, expiryYear] = formData.expiryDate.split("/")
      const fullYear = `20${expiryYear}`

      // Limpa o número do cartão (remove espaços)
      const cleanCardNumber = formData.cardNumber.replace(/\s/g, "")

      // Limpa telefone e CPF (remove caracteres especiais)
      const cleanPhone = formData.phone.replace(/\D/g, "")
      const cleanCpf = formData.cpf.replace(/\D/g, "")

      // CEP: mantém o hífen se existir, ou formata se necessário
      let postalCode = formData.zipCode
      if (postalCode && !postalCode.includes("-")) {
        // Se não tem hífen, adiciona: 01310100 -> 01310-100
        const cleaned = postalCode.replace(/\D/g, "")
        if (cleaned.length === 8) {
          postalCode = `${cleaned.slice(0, 5)}-${cleaned.slice(5)}`
        }
      }

      // Monta os dados da assinatura
      const subscriptionData: CreateSubscriptionData = {
        planId,
        billingType: "CREDIT_CARD",
        creditCard: {
          holderName: formData.cardName,
          number: cleanCardNumber,
          expiryMonth,
          expiryYear: fullYear,
          ccv: formData.cvv,
        },
        creditCardHolderInfo: {
          name: formData.fullName,
          email: formData.email,
          cpfCnpj: cleanCpf,
          postalCode: postalCode,
          addressNumber: formData.number,
          phone: cleanPhone,
          mobilePhone: cleanPhone,
        },
      }

      console.log("📦 Dados da assinatura:", JSON.stringify(subscriptionData, null, 2))

      // Cria a assinatura
      console.log("Criando assinatura...", { planId, tenantId: userData.tenantId })
      const subscription = await paymentService.createSubscription(subscriptionData)
      console.log("✅ Assinatura criada com sucesso:", subscription)

      // O plano é associado automaticamente pelo backend ao criar a subscription
      // Não é necessário chamar assignPlanToTenant aqui (rota apenas para admins)

      // Redireciona para página de sucesso
      router.push(`/pagamento/sucesso?planId=${planId}`)
    } catch (err: any) {
      console.error("Erro ao processar pagamento:", err)
      setError(err?.message || "Erro ao processar pagamento. Por favor, tente novamente.")
    } finally {
      setIsProcessing(false)
    }
  }, [planId, router, validateForm, formData])

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50/30 via-background to-purple-50/30">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/escolher-plano"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para escolha de planos
          </Link>
        </div>

        {/* Loading State */}
        {isLoadingPlan && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Carregando informações do plano...</p>
          </div>
        )}

        {/* Error State - No Plan */}
        {!isLoadingPlan && !plan && (
          <div className="max-w-2xl mx-auto">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <div className="ml-2">
                <p className="font-semibold">Erro ao carregar plano</p>
                <p className="text-sm mt-1">{error || "Plano não encontrado"}</p>
              </div>
            </Alert>
            <div className="mt-6 text-center">
              <Link href="/escolher-plano">
                <Button variant="outline">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Escolher um plano
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Main Content */}
        {!isLoadingPlan && plan && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Resumo do Pedido - Sidebar */}
            <div className="lg:col-span-1 order-2 lg:order-1">
              <div className="sticky top-8">
                <Card className="border-2 border-primary/20 shadow-xl">
                  <CardHeader className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20">
                    <CardTitle className="text-xl">Resumo do Pedido</CardTitle>
                    <CardDescription>Detalhes da sua assinatura</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    {/* Nome do Plano */}
                    <div>
                      <h3 className="text-2xl font-bold text-foreground mb-2">
                        {plan.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Plano mensal com renovação automática
                      </p>
                    </div>

                    {/* Recursos Incluídos */}
                    <div className="space-y-3 py-4 border-y border-border">
                      <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                        Recursos Incluídos
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">
                            {formatMessageLimit(plan.messageLimit)} mensagens por mês
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">Atendimento inteligente 24/7</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">Qualificação automática de leads</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">Agendamento de reuniões</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">Suporte técnico prioritário</span>
                        </div>
                      </div>
                    </div>

                    {/* Valor */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-medium">{formatPrice(plan.price)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Taxas</span>
                        <span className="font-medium text-green-600">R$ 0,00</span>
                      </div>
                      <div className="h-px bg-border" />
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">Total</span>
                        <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                          {formatPrice(plan.price)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground text-center">
                        /mês • Renovação automática
                      </p>
                    </div>

                    {/* Garantia */}
                    <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ShieldCheck className="h-5 w-5 text-green-600" />
                        <span className="font-semibold text-green-900 dark:text-green-100 text-sm">
                          Garantia de 7 dias
                        </span>
                      </div>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        Satisfação garantida ou seu dinheiro de volta, sem perguntas.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Formulário de Pagamento */}
            <div className="lg:col-span-2 order-1 lg:order-2">
              <Card className="border-2 border-border shadow-xl">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <CreditCard className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">Informações de Pagamento</CardTitle>
                      <CardDescription>Preencha seus dados para finalizar a compra</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitPayment} className="space-y-8">
                    {/* Informações Pessoais */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <User className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-semibold">Informações Pessoais</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="fullName">Nome Completo *</Label>
                          <Input
                            id="fullName"
                            placeholder="João Silva"
                            value={formData.fullName}
                            onChange={(e) => handleInputChange("fullName", e.target.value)}
                            required
                            disabled={isProcessing}
                            className={isFieldInvalid("fullName") ? "border-red-500 focus-visible:ring-red-500" : ""}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">E-mail *</Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="joao@exemplo.com"
                            value={formData.email}
                            onChange={(e) => handleInputChange("email", e.target.value)}
                            required
                            disabled={isProcessing}
                            className={isFieldInvalid("email") ? "border-red-500 focus-visible:ring-red-500" : ""}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone">Telefone *</Label>
                          <Input
                            id="phone"
                            placeholder="(11) 99999-9999"
                            value={formData.phone}
                            onChange={(e) => handleInputChange("phone", formatPhone(e.target.value))}
                            required
                            disabled={isProcessing}
                            maxLength={15}
                            className={isFieldInvalid("phone") ? "border-red-500 focus-visible:ring-red-500" : ""}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="cpf">CPF *</Label>
                          <Input
                            id="cpf"
                            placeholder="000.000.000-00"
                            value={formData.cpf}
                            onChange={(e) => handleInputChange("cpf", formatCPF(e.target.value))}
                            required
                            disabled={isProcessing}
                            maxLength={14}
                            className={isFieldInvalid("cpf") ? "border-red-500 focus-visible:ring-red-500" : ""}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Informações de Endereço */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <MapPin className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-semibold">Endereço de Cobrança</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="zipCode">CEP *</Label>
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <Input
                                id="zipCode"
                                placeholder="00000-000"
                                value={formData.zipCode}
                                onChange={(e) => handleInputChange("zipCode", formatCEP(e.target.value))}
                                onBlur={handleCEPBlur}
                                disabled={isProcessing || isLoadingCEP}
                                maxLength={9}
                                className={isFieldInvalid("zipCode") || cepError ? "border-red-500 focus-visible:ring-red-500" : ""}
                              />
                              {isLoadingCEP && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                </div>
                              )}
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => fetchAddressByCEP(formData.zipCode)}
                              disabled={isProcessing || isLoadingCEP || !formData.zipCode}
                              className="shrink-0"
                            >
                              {isLoadingCEP ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                  Buscando...
                                </>
                              ) : (
                                <>
                                  <MapPin className="h-4 w-4 mr-2" />
                                  Buscar CEP
                                </>
                              )}
                            </Button>
                          </div>
                          {cepError && (
                            <p className="text-xs text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {cepError}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Digite o CEP e clique em "Buscar CEP" ou pressione Tab para preencher automaticamente
                          </p>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="street">Rua</Label>
                          <Input
                            id="street"
                            placeholder="Rua Exemplo"
                            value={formData.street}
                            onChange={(e) => handleInputChange("street", e.target.value)}
                            disabled={isProcessing}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="number">Número *</Label>
                          <Input
                            id="number"
                            placeholder="123"
                            value={formData.number}
                            onChange={(e) => handleInputChange("number", e.target.value)}
                            disabled={isProcessing}
                            className={isFieldInvalid("number") ? "border-red-500 focus-visible:ring-red-500" : ""}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="complement">Complemento</Label>
                          <Input
                            id="complement"
                            placeholder="Apto 45"
                            value={formData.complement}
                            onChange={(e) => handleInputChange("complement", e.target.value)}
                            disabled={isProcessing}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="neighborhood">Bairro</Label>
                          <Input
                            id="neighborhood"
                            placeholder="Centro"
                            value={formData.neighborhood}
                            onChange={(e) => handleInputChange("neighborhood", e.target.value)}
                            disabled={isProcessing}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="city">Cidade</Label>
                          <Input
                            id="city"
                            placeholder="São Paulo"
                            value={formData.city}
                            onChange={(e) => handleInputChange("city", e.target.value)}
                            disabled={isProcessing}
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="state">Estado</Label>
                          <Input
                            id="state"
                            placeholder="SP"
                            value={formData.state}
                            onChange={(e) => handleInputChange("state", e.target.value)}
                            disabled={isProcessing}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Informações do Cartão */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <CreditCard className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-semibold">Dados do Cartão</h3>
                      </div>

                      <div className="bg-gradient-to-br from-violet-600 to-purple-600 rounded-xl p-6 text-white shadow-2xl mb-6">
                        <div className="flex justify-between items-start mb-8">
                          <div className="text-sm opacity-80">Cartão de Crédito</div>
                          <CreditCard className="h-8 w-8 opacity-80" />
                        </div>
                        <div className="mb-6">
                          <div className="text-xl font-mono tracking-wider">
                            {formData.cardNumber || "0000 0000 0000 0000"}
                          </div>
                        </div>
                        <div className="flex justify-between items-end">
                          <div>
                            <div className="text-xs opacity-70 mb-1">Nome no Cartão</div>
                            <div className="text-sm font-semibold uppercase">
                              {formData.cardName || "NOME NO CARTÃO"}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs opacity-70 mb-1">Validade</div>
                            <div className="text-sm font-semibold">
                              {formData.expiryDate || "MM/AA"}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="cardNumber">Número do Cartão *</Label>
                          <Input
                            id="cardNumber"
                            placeholder="0000 0000 0000 0000"
                            value={formData.cardNumber}
                            onChange={(e) => handleInputChange("cardNumber", formatCardNumber(e.target.value))}
                            required
                            disabled={isProcessing}
                            className={isFieldInvalid("cardNumber") ? "border-red-500 focus-visible:ring-red-500" : ""}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="cardName">Nome no Cartão *</Label>
                          <Input
                            id="cardName"
                            placeholder="Nome como está no cartão"
                            value={formData.cardName}
                            onChange={(e) => handleInputChange("cardName", e.target.value.toUpperCase())}
                            required
                            disabled={isProcessing}
                            className={isFieldInvalid("cardName") ? "border-red-500 focus-visible:ring-red-500" : ""}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="expiryDate">Validade *</Label>
                            <Input
                              id="expiryDate"
                              placeholder="MM/AA"
                              value={formData.expiryDate}
                              onChange={(e) => handleInputChange("expiryDate", formatExpiryDate(e.target.value))}
                              required
                              disabled={isProcessing}
                              maxLength={5}
                              className={isFieldInvalid("expiryDate") ? "border-red-500 focus-visible:ring-red-500" : ""}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="cvv">CVV *</Label>
                            <Input
                              id="cvv"
                              placeholder="123"
                              type="password"
                              value={formData.cvv}
                              onChange={(e) => handleInputChange("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
                              required
                              disabled={isProcessing}
                              maxLength={4}
                              className={isFieldInvalid("cvv") ? "border-red-500 focus-visible:ring-red-500" : ""}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Error Alert */}
                    {error && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <p className="ml-2">{error}</p>
                      </Alert>
                    )}

                    {/* Submit Button */}
                    <div className="space-y-4 pt-4">
                      <Button
                        type="submit"
                        size="lg"
                        className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Processando pagamento...
                          </>
                        ) : (
                          <>
                            <Lock className="mr-2 h-5 w-5" />
                            Finalizar Pagamento - {formatPrice(plan.price)}
                          </>
                        )}
                      </Button>

                      <p className="text-xs text-center text-muted-foreground">
                        Ao clicar em "Finalizar Pagamento", você concorda com nossos{" "}
                        <Link href="/termos" className="text-primary hover:underline">
                          Termos de Serviço
                        </Link>{" "}
                        e{" "}
                        <Link href="/privacidade" className="text-primary hover:underline">
                          Política de Privacidade
                        </Link>
                      </p>

                      <div className="flex items-center justify-center gap-4 pt-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Pagamento 100% seguro e criptografado
                        </span>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PaymentPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    }>
      <PaymentPageContent />
    </Suspense>
  )
}
