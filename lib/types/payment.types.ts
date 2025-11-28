/**
 * Tipos e interfaces relacionadas a pagamentos e assinaturas
 */

/**
 * Tipos de cobrança disponíveis
 */
export type BillingType = 'CREDIT_CARD' | 'PIX' | 'BOLETO'

/**
 * Dados do cartão de crédito
 */
export interface CreditCardData {
  holderName: string
  number: string
  expiryMonth: string
  expiryYear: string
  ccv: string
}

/**
 * Informações do titular do cartão
 */
export interface CreditCardHolderInfo {
  name: string
  email: string
  cpfCnpj: string
  postalCode: string
  addressNumber: string
  phone: string
  mobilePhone: string
}

/**
 * Dados para criar uma assinatura
 */
export interface CreateSubscriptionData {
  planId: string
  billingType: BillingType
  creditCard?: CreditCardData
  creditCardHolderInfo?: CreditCardHolderInfo
}

/**
 * Resposta da criação de assinatura
 */
export interface SubscriptionResponse {
  id: string
  status: string
  planId: string
  tenantId: string
  createdAt: string
}

/**
 * Status da assinatura
 */
export type SubscriptionStatus = 'ACTIVE' | 'OVERDUE' | 'CANCELED' | 'EXPIRED'

/**
 * Ciclo de cobrança
 */
export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'SEMIANNUALLY' | 'YEARLY'

/**
 * Detalhes de pagamento (PIX/Boleto)
 */
export interface PaymentDetails {
  paymentId: string
  pixQrCode?: string
  pixCopyPaste?: string
  expirationDate?: string
}

/**
 * Assinatura completa com informações do plano
 */
export interface Subscription {
  id: string
  tenantId: string
  planId: string
  asaasSubscriptionId: string
  status: SubscriptionStatus
  nextDueDate: string | null
  billingType: BillingType
  cycle: BillingCycle
  value: number
  description: string | null
  externalReference: Record<string, any>
  maxPayments: number | null
  canceledAt: string | null
  cancellationReason: string | null
  endDate: string | null
  createdAt: string
  updatedAt: string
  plan?: any
  tenant?: any
  payments?: string[]
  paymentDetails?: PaymentDetails
}

/**
 * Status do pagamento individual
 */
export type PaymentStatus =
  | 'PENDING'
  | 'RECEIVED'
  | 'CONFIRMED'
  | 'OVERDUE'
  | 'REFUNDED'
  | 'RECEIVED_IN_CASH'
  | 'REFUND_REQUESTED'
  | 'CHARGEBACK_REQUESTED'
  | 'CHARGEBACK_DISPUTE'
  | 'AWAITING_CHARGEBACK_REVERSAL'
  | 'DUNNING_REQUESTED'
  | 'DUNNING_RECEIVED'
  | 'AWAITING_RISK_ANALYSIS'

/**
 * Pagamento individual de uma assinatura
 */
export interface Payment {
  id: string
  subscriptionId: string
  asaasPaymentId: string
  value: number
  netValue: number
  status: PaymentStatus
  billingType: BillingType
  dueDate: string
  paymentDate: string | null
  confirmedDate: string | null
  description: string | null
  externalReference: Record<string, any>
  invoiceUrl: string | null
  bankSlipUrl: string | null
  transactionReceiptUrl: string | null
  pixQrCode?: string
  pixCopyPaste?: string
  createdAt: string
  updatedAt: string
  subscription?: Subscription
}

/**
 * Dados para atualizar método de pagamento de uma assinatura
 */
export interface UpdateSubscriptionPaymentMethod {
  billingType: BillingType
  creditCard?: CreditCardData
  creditCardHolderInfo?: CreditCardHolderInfo
}

/**
 * Dados para alterar o plano de uma assinatura
 */
export interface ChangePlanData {
  planId: string
}
