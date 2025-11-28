/**
 * Tipos e interfaces relacionadas à integração com uazapi (WhatsApp)
 */

/**
 * Resposta ao criar uma instância do WhatsApp
 */
export interface CreateInstanceResponse {
  name: string
  qrCode: string
}

/**
 * Resposta ao conectar uma instância do WhatsApp
 */
export interface ConnectInstanceResponse {
  name: string
  qrCode: string
}

/**
 * Resposta ao desconectar uma instância do WhatsApp
 */
export interface DisconnectInstanceResponse {
  status: boolean
  message: string
  data: Record<string, unknown>
  qrCode: string
}

/**
 * Resposta ao deletar uma instância do WhatsApp
 */
export interface DeleteInstanceResponse {
  response: string
  info: string
}

/**
 * Resposta ao configurar webhook da instância
 */
export interface WebhookSetupResponse {
  success: boolean
  message: string
}

/**
 * Status possível de uma instância do WhatsApp
 */
export type WhatsAppInstanceStatus = "CONNECTED" | "DISCONNECTED" | "CONNECTING"

/**
 * Representa uma instância do WhatsApp
 */
export interface WhatsAppInstance {
  id: string
  instanceIdentifier: string
  isActive: boolean
  status: WhatsAppInstanceStatus
  ownerNumber: number
  webhookConfigured: boolean
  createdAt: string
  updatedAt: string
}
