/**
 * Página de Dispositivos - Conexão WhatsApp
 *
 * Permite ao usuário conectar seu WhatsApp ao serviço através da uazapi.
 * Gerencia criação, conexão, desconexão e deleção de instâncias.
 *
 * @page
 */

"use client"

import { useState } from "react"
import {
  Smartphone,
  QrCode,
  Loader2,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  Unplug,
} from "lucide-react"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui"
import { uazapiService } from "@/lib/services"

/**
 * Estados possíveis da conexão
 */
type ConnectionStatus = "disconnected" | "connecting" | "connected"

/**
 * Componente da página de Dispositivos
 */
export default function DispositivosPage() {
  // Estado da conexão
  const [status, setStatus] = useState<ConnectionStatus>("disconnected")
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [instanceName, setInstanceName] = useState<string | null>(null)
  const [instanceToken, setInstanceToken] = useState<string | null>(null)

  // Estados de loading
  const [isCreating, setIsCreating] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSettingUpWebhook, setIsSettingUpWebhook] = useState(false)

  // Estado de erro
  const [error, setError] = useState<string | null>(null)

  /**
   * Cria uma nova instância do WhatsApp
   */
  const handleCreateInstance = async () => {
    setIsCreating(true)
    setError(null)

    try {
      const response = await uazapiService.createInstance()

      setQrCode(response.qrCode)
      setInstanceName(response.name)
      setStatus("connecting")

      // Simula que o token é o nome da instância (ajustar conforme API real)
      setInstanceToken(response.name)
    } catch (err: any) {
      console.error("Erro ao criar instância:", err)
      setError(err?.message || "Erro ao criar instância. Tente novamente.")
    } finally {
      setIsCreating(false)
    }
  }

  /**
   * Reconecta uma instância existente
   */
  const handleReconnect = async () => {
    if (!instanceToken) return

    setIsCreating(true)
    setError(null)

    try {
      const response = await uazapiService.connectInstance(instanceToken)

      setQrCode(response.qrCode)
      setStatus("connecting")
    } catch (err: any) {
      console.error("Erro ao reconectar instância:", err)
      setError(err?.message || "Erro ao reconectar. Tente novamente.")
    } finally {
      setIsCreating(false)
    }
  }

  /**
   * Desconecta a instância do WhatsApp
   */
  const handleDisconnect = async () => {
    if (!instanceName) return

    setIsDisconnecting(true)
    setError(null)

    try {
      await uazapiService.disconnectInstance(instanceName)

      setStatus("disconnected")
      setQrCode(null)
    } catch (err: any) {
      console.error("Erro ao desconectar instância:", err)
      setError(err?.message || "Erro ao desconectar. Tente novamente.")
    } finally {
      setIsDisconnecting(false)
    }
  }

  /**
   * Deleta a instância permanentemente
   */
  const handleDelete = async () => {
    if (!instanceToken) return

    setIsDeleting(true)
    setError(null)

    try {
      await uazapiService.deleteInstance(instanceToken)

      // Reset completo
      setStatus("disconnected")
      setQrCode(null)
      setInstanceName(null)
      setInstanceToken(null)
    } catch (err: any) {
      console.error("Erro ao deletar instância:", err)
      setError(err?.message || "Erro ao deletar instância. Tente novamente.")
    } finally {
      setIsDeleting(false)
    }
  }

  /**
   * Configura o webhook e verifica se a conexão está estabelecida
   */
  const handleWebhookSetup = async () => {
    setIsSettingUpWebhook(true)
    setError(null)

    try {
      const response = await uazapiService.setupWebhook()

      // Verifica se o webhook foi configurado com sucesso
      if (response.success) {
        console.log("✅ Webhook configurado:", response.message)

        // Marca como conectado se o webhook foi configurado
        setStatus("connected")
        setQrCode(null)
      } else {
        setError("Webhook não configurado. Verifique se você escaneou o QR Code.")
      }
    } catch (err: any) {
      console.error("Erro ao configurar webhook:", err)
      setError(
        err?.message ||
        "Erro ao verificar conexão. Certifique-se de que você escaneou o QR Code primeiro."
      )
    } finally {
      setIsSettingUpWebhook(false)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Cabeçalho da Página */}
      <div className="space-y-1 sm:space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
            <Smartphone className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
              Dispositivos
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Conecte seu WhatsApp para começar a usar o serviço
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

      {/* Card principal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Conexão WhatsApp</CardTitle>
          <CardDescription>
            Escaneie o QR Code com seu WhatsApp para conectar
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status da conexão */}
          <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
            {status === "disconnected" && (
              <>
                <XCircle className="h-6 w-6 text-muted-foreground" />
                <div>
                  <p className="font-medium">Desconectado</p>
                  <p className="text-sm text-muted-foreground">
                    Nenhum dispositivo conectado
                  </p>
                </div>
              </>
            )}
            {status === "connecting" && (
              <>
                <QrCode className="h-6 w-6 text-yellow-500" />
                <div>
                  <p className="font-medium text-yellow-700">Aguardando conexão</p>
                  <p className="text-sm text-muted-foreground">
                    Escaneie o QR Code para conectar
                  </p>
                </div>
              </>
            )}
            {status === "connected" && (
              <>
                <CheckCircle2 className="h-6 w-6 text-green-500" />
                <div>
                  <p className="font-medium text-green-700">Conectado</p>
                  <p className="text-sm text-muted-foreground">
                    {instanceName || "Seu WhatsApp está conectado"}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* QR Code */}
          {status === "connecting" && (
            <div className="flex flex-col items-center gap-4">
              {qrCode ? (
                <>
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
                </>
              ) : (
                <div className="p-8 border-2 border-dashed rounded-lg text-center">
                  <QrCode className="h-16 w-16 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Aguardando QR Code...
                  </p>
                </div>
              )}

              {/* Botão para confirmar conexão e configurar webhook */}
              <Button
                variant="default"
                size="lg"
                onClick={handleWebhookSetup}
                disabled={isSettingUpWebhook}
                className="mt-4"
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

          {/* Ações */}
          <div className="flex flex-wrap gap-3">
            {status === "disconnected" && !instanceToken && (
              <>
                <Button
                  onClick={handleCreateInstance}
                  disabled={isCreating}
                  className="flex-1 sm:flex-none"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    <>
                      <QrCode className="mr-2 h-4 w-4" />
                      Conectar WhatsApp
                    </>
                  )}
                </Button>

              </>
            )}

            {status === "disconnected" && instanceToken && (
              <Button
                onClick={handleReconnect}
                disabled={isCreating}
                className="flex-1 sm:flex-none"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Reconectando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reconectar
                  </>
                )}
              </Button>
            )}

            {status === "connecting" && (
              <Button
                variant="outline"
                onClick={handleReconnect}
                disabled={isCreating}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Gerar novo QR Code
                  </>
                )}
              </Button>
            )}

            {status === "connected" && (
              <Button
                variant="outline"
                onClick={handleDisconnect}
                disabled={isDisconnecting}
              >
                {isDisconnecting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Desconectando...
                  </>
                ) : (
                  <>
                    <Unplug className="mr-2 h-4 w-4" />
                    Desconectar
                  </>
                )}
              </Button>
            )}

            {instanceToken && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    disabled={isDeleting}
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deletando...
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Deletar Instância
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Deletar instância?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação é irreversível. A instância será removida permanentemente
                      e você precisará criar uma nova para conectar novamente.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Deletar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Informações adicionais */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Instruções</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-medium">Como conectar:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>Clique no botão &quot;Conectar WhatsApp&quot;</li>
              <li>Abra o WhatsApp no seu celular</li>
              <li>Vá em Configurações &gt; Dispositivos conectados</li>
              <li>Toque em &quot;Conectar dispositivo&quot;</li>
              <li>Escaneie o QR Code exibido na tela</li>
            </ol>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium">Observações importantes:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>Mantenha seu celular conectado à internet</li>
              <li>O WhatsApp precisa estar aberto em segundo plano</li>
              <li>Cada conta só pode ter uma instância ativa</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
