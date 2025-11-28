/**
 * Página de Configurações do Usuário
 *
 * Permite ao usuário configurar preferências e parâmetros do sistema.
 * Gerencia informações de IA, áreas de atuação e conexão WhatsApp.
 *
 * Funcionalidades:
 * - Visualizar uso do plano de mensagens (barra de progresso)
 * - Definir nome da assistente IA
 * - Definir nome do escritório
 * - Definir nome do advogado
 * - Selecionar áreas de atuação (multi-select)
 * - Conectar/Desconectar WhatsApp via QR Code
 * - Gerenciar instância do WhatsApp
 * - Salvar configurações via API
 *
 * @page
 */

"use client"

import { useState, useEffect } from "react"
import {
  Settings,
  Save,
  Loader2,
  CheckCircle2,
  Smartphone,
  QrCode,
  XCircle,
  Trash2,
  RefreshCw,
  Unplug,
  CalendarDays,
} from "lucide-react"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Progress,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  MultiSelect,
} from "@/components/ui"
import type { MultiSelectOption } from "@/components/ui"
import { tenantService, uazapiService, googleService } from "@/lib/services"
import type { TenantPlanStatus, AISettingsResponse, WhatsAppInstance } from "@/lib/types"

/**
 * Áreas do Direito disponíveis para seleção
 */
const PRACTICE_AREAS: MultiSelectOption[] = [
  { label: "Direito Civil", value: "Direito Civil" },
  { label: "Direito Penal", value: "Direito Penal" },
  { label: "Direito do Trabalho", value: "Direito do Trabalho" },
  { label: "Direito Tributário", value: "Direito Tributário" },
  { label: "Direito Empresarial", value: "Direito Empresarial" },
  { label: "Direito de Família", value: "Direito de Família" },
  { label: "Direito do Consumidor", value: "Direito do Consumidor" },
  { label: "Direito Previdenciário", value: "Direito Previdenciário" },
  { label: "Direito Administrativo", value: "Direito Administrativo" },
  { label: "Direito Constitucional", value: "Direito Constitucional" },
  { label: "Direito Ambiental", value: "Direito Ambiental" },
  { label: "Direito Imobiliário", value: "Direito Imobiliário" },
  { label: "Direito Digital", value: "Direito Digital" },
  { label: "Direito Eleitoral", value: "Direito Eleitoral" },
  { label: "Direito Internacional", value: "Direito Internacional" },
  { label: "Direito Bancário", value: "Direito Bancário" },
  { label: "Direito do Agronegócio", value: "Direito do Agronegócio" },
  { label: "Direito Contratual", value: "Direito Contratual" },
  { label: "Direito de Sucessões", value: "Direito de Sucessões" },
  { label: "Direito Autoral", value: "Direito Autoral" },
]

/**
 * Estados possíveis da conexão WhatsApp
 */
type ConnectionStatus = "disconnected" | "connecting" | "connected"

/**
 * Componente da página de Configurações
 */
export default function ConfiguracoesPage() {
  /**
   * Estados dos dados de plano
   */
  const [planStatus, setPlanStatus] = useState<TenantPlanStatus | null>(null)

  /**
   * Estados do formulário de configurações de IA
   */
  const [aiAgentName, setAiAgentName] = useState("")
  const [lawFirmName, setLawFirmName] = useState("")
  const [lawyerName, setLawyerName] = useState("")
  const [selectedAreas, setSelectedAreas] = useState<string[]>([])

  /**
   * Estados de controle de configurações
   */
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Estados da conexão WhatsApp
   */
  const [whatsappStatus, setWhatsappStatus] = useState<ConnectionStatus>("disconnected")
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [instanceName, setInstanceName] = useState<string | null>(null)
  const [instanceToken, setInstanceToken] = useState<string | null>(null)

  /**
   * Estados de loading WhatsApp
   */
  const [isCreatingInstance, setIsCreatingInstance] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [isDeletingInstance, setIsDeletingInstance] = useState(false)
  const [isSettingUpWebhook, setIsSettingUpWebhook] = useState(false)

  /**
   * Estado de erro WhatsApp
   */
  const [whatsappError, setWhatsappError] = useState<string | null>(null)

  /**
   * Estados do Google Calendar
   */
  const [isConnectingGoogle, setIsConnectingGoogle] = useState(false)
  const [googleError, setGoogleError] = useState<string | null>(null)

  /**
   * Estados das instâncias WhatsApp
   */
  const [instances, setInstances] = useState<WhatsAppInstance[]>([])
  const [isLoadingInstances, setIsLoadingInstances] = useState(false)

  /**
   * Busca dados do backend ao carregar a página
   */
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Busca configurações de IA
        const settings = await tenantService.getAISettings()

        setAiAgentName(settings.aiAgentName)
        setLawFirmName(settings.lawFirmName)
        setLawyerName(settings.lawyerName)

        // Converte string separada por vírgula em array
        const areas = settings.practiceAreas
          ? settings.practiceAreas.split(",").map(area => area.trim()).filter(Boolean)
          : []
        setSelectedAreas(areas)

        console.log("✅ Configurações carregadas:", settings)

        // Tenta buscar status do plano (opcional - não bloqueia se falhar)
        try {
          const status = await tenantService.getMyTenantStatus()
          setPlanStatus(status)
          console.log("✅ Status do plano carregado:", status)
        } catch (statusErr: any) {
          console.warn("⚠️ Status do plano não disponível:", statusErr?.message)
          // Não mostra erro para o usuário, apenas não exibe o card de uso
        }

        // Busca instâncias do WhatsApp
        try {
          const whatsappInstances = await uazapiService.listInstances()
          setInstances(whatsappInstances)
          console.log("✅ Instâncias do WhatsApp carregadas:", whatsappInstances)
        } catch (instancesErr: any) {
          console.warn("⚠️ Nenhuma instância encontrada:", instancesErr?.message)
          // Não mostra erro, apenas não exibe instâncias
        }
      } catch (err: any) {
        console.error("❌ Erro ao carregar configurações:", err)
        setError(err?.message || "Erro ao carregar configurações. Tente novamente.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  /**
   * Função de submissão do formulário
   * Envia apenas os campos de configuração de IA
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setIsSaving(true)
    setSaveSuccess(false)
    setError(null)

    try {
      // Converte array de áreas em string separada por vírgula
      const practiceAreasString = selectedAreas.join(", ")

      // Monta objeto com campos que podem ter sido alterados
      const updates = {
        aiAgentName,
        lawFirmName,
        lawyerName,
        practiceAreas: practiceAreasString,
      }

      console.log("📤 Enviando atualizações:", updates)

      // Envia atualização via API
      const updatedSettings = await tenantService.updateAISettings(updates)

      console.log("✅ Configurações atualizadas:", updatedSettings)

      // Atualiza estado local com resposta da API
      setAiAgentName(updatedSettings.aiAgentName)
      setLawFirmName(updatedSettings.lawFirmName)
      setLawyerName(updatedSettings.lawyerName)

      const updatedAreas = updatedSettings.practiceAreas
        ? updatedSettings.practiceAreas.split(",").map(area => area.trim()).filter(Boolean)
        : []
      setSelectedAreas(updatedAreas)

      // Exibe mensagem de sucesso
      setSaveSuccess(true)

      // Remove mensagem de sucesso após 3 segundos
      setTimeout(() => {
        setSaveSuccess(false)
      }, 3000)
    } catch (err: any) {
      console.error("❌ Erro ao salvar configurações:", err)
      setError(err?.message || "Erro ao salvar configurações. Tente novamente.")
    } finally {
      setIsSaving(false)
    }
  }

  /**
   * Recarrega a lista de instâncias
   */
  const reloadInstances = async () => {
    try {
      const whatsappInstances = await uazapiService.listInstances()
      setInstances(whatsappInstances)
      console.log("✅ Instâncias recarregadas:", whatsappInstances)
    } catch (err: any) {
      console.warn("⚠️ Erro ao recarregar instâncias:", err?.message)
    }
  }

  /**
   * Cria uma nova instância do WhatsApp
   */
  const handleCreateInstance = async () => {
    setIsCreatingInstance(true)
    setWhatsappError(null)

    try {
      const response = await uazapiService.createInstance()

      setQrCode(response.qrCode)
      setInstanceName(response.name)
      setWhatsappStatus("connecting")
      setInstanceToken(response.name)

      // Recarrega lista de instâncias
      await reloadInstances()
    } catch (err: any) {
      console.error("Erro ao criar instância:", err)
      setWhatsappError(err?.message || "Erro ao criar instância. Tente novamente.")
    } finally {
      setIsCreatingInstance(false)
    }
  }

  /**
   * Reconecta uma instância existente
   */
  const handleReconnect = async () => {
    if (!instanceToken) return

    setIsCreatingInstance(true)
    setWhatsappError(null)

    try {
      const response = await uazapiService.connectInstance(instanceToken)

      setQrCode(response.qrCode)
      setWhatsappStatus("connecting")
    } catch (err: any) {
      console.error("Erro ao reconectar instância:", err)
      setWhatsappError(err?.message || "Erro ao reconectar. Tente novamente.")
    } finally {
      setIsCreatingInstance(false)
    }
  }

  /**
   * Desconecta a instância do WhatsApp
   */
  const handleDisconnect = async () => {
    if (!instanceName) return

    setIsDisconnecting(true)
    setWhatsappError(null)

    try {
      await uazapiService.disconnectInstance(instanceName)

      setWhatsappStatus("disconnected")
      setQrCode(null)
    } catch (err: any) {
      console.error("Erro ao desconectar instância:", err)
      setWhatsappError(err?.message || "Erro ao desconectar. Tente novamente.")
    } finally {
      setIsDisconnecting(false)
    }
  }

  /**
   * Deleta a instância permanentemente
   */
  const handleDelete = async (instanceId: string) => {
    setIsDeletingInstance(true)
    setWhatsappError(null)

    try {
      await uazapiService.deleteInstance(instanceId)

      // Reset completo
      setWhatsappStatus("disconnected")
      setQrCode(null)
      setInstanceName(null)
      setInstanceToken(null)

      // Recarrega lista de instâncias
      await reloadInstances()
    } catch (err: any) {
      console.error("Erro ao deletar instância:", err)
      setWhatsappError(err?.message || "Erro ao deletar instância. Tente novamente.")
    } finally {
      setIsDeletingInstance(false)
    }
  }

  /**
   * Configura o webhook e verifica se a conexão está estabelecida
   */
  const handleWebhookSetup = async () => {
    setIsSettingUpWebhook(true)
    setWhatsappError(null)

    try {
      const response = await uazapiService.setupWebhook()

      if (response.success) {
        console.log("✅ Webhook configurado:", response.message)
        setWhatsappStatus("connected")
        setQrCode(null)

        // Recarrega lista de instâncias
        await reloadInstances()
      } else {
        setWhatsappError("Webhook não configurado. Verifique se você escaneou o QR Code.")
      }
    } catch (err: any) {
      console.error("Erro ao configurar webhook:", err)
      setWhatsappError(
        err?.message ||
        "Erro ao verificar conexão. Certifique-se de que você escaneou o QR Code primeiro."
      )
    } finally {
      setIsSettingUpWebhook(false)
    }
  }

  /**
   * Conecta com Google Calendar
   * Abre popup para autorização OAuth2
   */
  const handleConnectGoogle = async () => {
    setIsConnectingGoogle(true)
    setGoogleError(null)

    try {
      const response = await googleService.getAuthUrl()

      // Abre popup centralizado
      const width = 500
      const height = 600
      const left = window.screen.width / 2 - width / 2
      const top = window.screen.height / 2 - height / 2

      const popup = window.open(
        response.url,
        "GoogleAuth",
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`
      )

      if (!popup) {
        setGoogleError("Não foi possível abrir a janela de autenticação. Verifique se o bloqueador de pop-ups está desabilitado.")
        return
      }

      console.log("✅ Popup do Google aberto:", response.url)

      // Monitora o fechamento do popup
      const checkPopup = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopup)
          setIsConnectingGoogle(false)
          console.log("ℹ️ Popup fechado")
        }
      }, 500)

    } catch (err: any) {
      console.error("❌ Erro ao conectar com Google:", err)
      setGoogleError(err?.message || "Erro ao conectar com Google Calendar. Tente novamente.")
    } finally {
      setIsConnectingGoogle(false)
    }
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

  /**
   * Exibe loading enquanto carrega as configurações
   */
  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <div className="space-y-1 sm:space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
              <Settings className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
                Configurações
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Personalize suas preferências e integrações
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
   * Renderiza o formulário de configurações
   */
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cabeçalho da Página */}
      <div className="space-y-1 sm:space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
            <Settings className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
              Configurações
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Personalize suas preferências e integrações
            </p>
          </div>
        </div>
      </div>

      {/* Erro global */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Formulário de Configurações */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Uso do Plano */}
        {planStatus && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Uso do Plano</CardTitle>
              <CardDescription>
                Acompanhe seu consumo de mensagens do plano {planStatus.currentPlan.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Barra de Progresso */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm sm:text-base font-medium">
                    Uso de Mensagens
                  </Label>
                  <span className="text-sm sm:text-base font-bold text-primary">
                    {planStatus.usagePercentage.toFixed(1)}%
                  </span>
                </div>

                <Progress
                  value={planStatus.usagePercentage}
                  className="h-3"
                />

                <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground">
                  <span>
                    {planStatus.messagesSent.toLocaleString('pt-BR')} mensagens enviadas
                  </span>
                  <span>
                    {planStatus.currentPlan.messageLimit.toLocaleString('pt-BR')} no total
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-muted-foreground">
                  Ainda restam {planStatus.messagesRemaining.toLocaleString('pt-BR')} mensagens disponíveis
                </p>

                {planStatus.limitReached && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 text-sm font-medium">
                      ⚠️ Limite de mensagens atingido! Considere fazer upgrade do seu plano.
                    </p>
                  </div>
                )}
              </div>

              {/* Informações do Plano */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                <span>
                  Renovação em {formatDate(planStatus.renewalDate)} ({planStatus.daysUntilRenewal} dias)
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Card 2: Conexão com Google Agenda */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Google Agenda
            </CardTitle>
            <CardDescription>
              Conecte sua conta do Google para permitir que o agente de IA agende reuniões automaticamente
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Erro de conexão */}
            {googleError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">{googleError}</p>
              </div>
            )}

            {/* Descrição */}
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Nosso agente de IA atua como um SDR (Sales Development Representative) que:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-2">
                <li>Qualifica leads automaticamente</li>
                <li>Agenda reuniões diretamente na sua agenda</li>
                <li>Sincroniza compromissos em tempo real</li>
              </ul>
            </div>

            {/* Botão de conexão */}
            <Button
              onClick={handleConnectGoogle}
              disabled={isConnectingGoogle}
              className="w-full sm:w-auto"
            >
              {isConnectingGoogle ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  <CalendarDays className="mr-2 h-4 w-4" />
                  Conectar Google Agenda
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Card 3: Configurações do Agente de IA */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Agente de IA</CardTitle>
            <CardDescription>
              Personalize as informações do seu agente virtual
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Nome da IA */}
            <div className="space-y-2">
              <Label htmlFor="ai-name" className="text-sm sm:text-base font-medium">
                Nome do Agente de IA
              </Label>
              <Input
                id="ai-name"
                type="text"
                value={aiAgentName}
                onChange={(e) => setAiAgentName(e.target.value)}
                placeholder="Ex: Dr. Silva Virtual"
                maxLength={100}
              />
              <p className="text-xs sm:text-sm text-muted-foreground">
                Como você gostaria de chamar seu assistente virtual
              </p>
            </div>

            {/* Nome do Escritório */}
            <div className="space-y-2">
              <Label htmlFor="firm-name" className="text-sm sm:text-base font-medium">
                Nome do Escritório
              </Label>
              <Input
                id="firm-name"
                type="text"
                value={lawFirmName}
                onChange={(e) => setLawFirmName(e.target.value)}
                placeholder="Ex: Silva & Advogados Associados"
                maxLength={150}
              />
              <p className="text-xs sm:text-sm text-muted-foreground">
                Nome do seu escritório de advocacia
              </p>
            </div>

            {/* Nome do Advogado */}
            <div className="space-y-2">
              <Label htmlFor="lawyer-name" className="text-sm sm:text-base font-medium">
                Nome do Advogado Responsável
              </Label>
              <Input
                id="lawyer-name"
                type="text"
                value={lawyerName}
                onChange={(e) => setLawyerName(e.target.value)}
                placeholder="Ex: Dr. João Silva"
                maxLength={100}
              />
              <p className="text-xs sm:text-sm text-muted-foreground">
                Nome do advogado responsável pelo atendimento
              </p>
            </div>

            {/* Áreas de Atuação */}
            <div className="space-y-2">
              <Label htmlFor="practice-areas" className="text-sm sm:text-base font-medium">
                Áreas de Atuação
              </Label>
              <MultiSelect
                options={PRACTICE_AREAS}
                selected={selectedAreas}
                onChange={setSelectedAreas}
                placeholder="Selecione as áreas de atuação"
                emptyText="Nenhuma área encontrada"
              />
              <p className="text-xs sm:text-sm text-muted-foreground">
                Selecione as áreas do direito em que seu escritório atua
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-6 border-t">
            <Button
              type="submit"
              size="lg"
              disabled={isSaving}
              className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90"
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
                <span className="text-sm font-medium">Configurações salvas com sucesso!</span>
              </div>
            )}
          </CardFooter>
        </Card>

        {/* Card 4: Conexão WhatsApp */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Conexão WhatsApp
            </CardTitle>
            <CardDescription>
              {instances.length > 0
                ? `${instances.length} de ${planStatus?.currentPlan?.name === "Básico" ? "1" : "∞"} número(s) conectado(s)`
                : "Nenhum número conectado"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Erro WhatsApp */}
            {whatsappError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">{whatsappError}</p>
              </div>
            )}

            {/* Listagem de Instâncias */}
            {instances.length > 0 && (
              <div className="space-y-3">
                {instances.map((instance) => (
                  <div
                    key={instance.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card"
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
                        <p className="font-medium text-sm">
                          +{instance.ownerNumber.toString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {instance.status === "CONNECTED" ? "Conectado" : instance.status === "CONNECTING" ? "Conectando..." : "Desconectado"}
                        </p>
                      </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isDeletingInstance}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remover número?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação é irreversível. O número +{instance.ownerNumber.toString()} será desconectado permanentemente.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(instance.instanceIdentifier)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Remover
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))}
              </div>
            )}

            {/* QR Code para nova conexão */}
            {whatsappStatus === "connecting" && qrCode && (
              <div className="flex flex-col items-center gap-4 pt-4 border-t">
                <div className="p-4 bg-white rounded-lg shadow-lg">
                  <img
                    src={qrCode}
                    alt="QR Code para conexão do WhatsApp"
                    className="w-64 h-64"
                  />
                </div>
                <p className="text-sm text-muted-foreground text-center max-w-md">
                  Abra o WhatsApp no seu celular, vá em{" "}
                  <strong>Configurações &gt; Dispositivos conectados &gt; Conectar dispositivo</strong>{" "}
                  e escaneie o código acima.
                </p>
                <Button
                  type="button"
                  variant="default"
                  size="lg"
                  onClick={handleWebhookSetup}
                  disabled={isSettingUpWebhook}
                  className="mt-2"
                >
                  {isSettingUpWebhook ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando conexão...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Já estou conectado(a)
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Botão para conectar novo número (condicional) */}
            {(() => {
              const isBasicPlan = planStatus?.currentPlan?.name === "Básico"
              const hasReachedLimit = isBasicPlan && instances.length >= 1
              const canAddMore = !hasReachedLimit && whatsappStatus !== "connecting"

              return (
                <>
                  {canAddMore && (
                    <div className={instances.length > 0 ? "pt-4 border-t" : ""}>
                      <Button
                        type="button"
                        onClick={handleCreateInstance}
                        disabled={isCreatingInstance}
                        className="w-full"
                      >
                        {isCreatingInstance ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Criando...
                          </>
                        ) : (
                          <>
                            <QrCode className="mr-2 h-4 w-4" />
                            Conectar {instances.length > 0 ? "Novo" : ""} WhatsApp
                          </>
                        )}
                      </Button>
                    </div>
                  )}

                  {/* Instruções (apenas se não tem limite ou pode adicionar mais) */}
                  {(!isBasicPlan || instances.length === 0) && (
                    <div className="pt-4 border-t space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-medium text-sm">Como conectar:</h3>
                        <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-muted-foreground">
                          <li>Clique no botão &quot;Conectar WhatsApp&quot;</li>
                          <li>Abra o WhatsApp no seu celular</li>
                          <li>Vá em Configurações &gt; Dispositivos conectados</li>
                          <li>Toque em &quot;Conectar dispositivo&quot;</li>
                          <li>Escaneie o QR Code exibido na tela</li>
                          <li>Clique em &quot;Já estou conectado(a)&quot; após escanear</li>
                        </ol>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-medium text-sm">Observações importantes:</h3>
                        <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-muted-foreground">
                          <li>Mantenha seu celular conectado à internet</li>
                          <li>O WhatsApp precisa estar aberto em segundo plano</li>
                          {isBasicPlan && <li>No plano Básico, apenas 1 número pode ser conectado</li>}
                        </ul>
                      </div>
                    </div>
                  )}
                </>
              )
            })()}
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
