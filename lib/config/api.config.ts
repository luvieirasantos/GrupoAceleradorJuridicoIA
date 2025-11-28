/**
 * Configurações centralizadas da API
 *
 * A URL base é carregada do arquivo .env.local
 * Configure NEXT_PUBLIC_API_URL para mudar o endpoint da API
 */

/**
 * URL base da API
 * Carregada da variável de ambiente NEXT_PUBLIC_API_URL
 * Fallback: https://api.leolegramante.com.br
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.leolegramante.com.br"

/**
 * Endpoints da API organizados por módulo
 */
export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  tenantPlanHistory: {
    getByTenant: (tenantId: string) => `/tenant-plan-history/tenant/${tenantId}`,
    getMyHistory: "/tenant-plan-history/me",
    getActivePeriod: (tenantId: string) => `/tenant-plan-history/tenant/${tenantId}/active`,
  },
  tenants: {
    list: "/tenants",
    getById: (id: string) => `/tenants/${id}`,
    getStatus: (id: string) => `/tenants/${id}/status`,
    getMyStatus: "/tenants/me/status",
    assignPlan: (id: string) => `/tenants/${id}/plan`,
    getAISettings: "/tenants/me/ai-settings",
    updateAISettings: "/tenants/me/ai-settings",
  },
  users: {
    create: "/users",
    createAdmin: "/users/admin",
    list: "/users",
    listWithTenant: "/users/with-tenant",
    count: "/users/count",
    me: "/users/me",
    profile: "/users/profile",
    internalProfile: "/users/internal/profile",
    updateInternalRole: (id: string) => `/users/internal/${id}/role`,
    getById: (id: string) => `/users/${id}`,
    getWithTenantAndPlan: (id: string) => `/users/${id}/with-tenant-and-plan`,
    updateClient: (id: string) => `/users/client/${id}`,
    delete: (id: string) => `/users/${id}`,
  },
  plans: {
    create: "/plans",
    list: "/plans",
    public: "/plans/public",
    adminAll: "/plans/admin/all",
    requestCustom: "/plans/request-custom",
    getById: (id: string) => `/plans/${id}`,
    update: (id: string) => `/plans/${id}`,
    delete: (id: string) => `/plans/${id}`,
    deactivate: (id: string) => `/plans/${id}/deactivate`,
    activate: (id: string) => `/plans/${id}/activate`,
  },
  uazapi: {
    createInstance: "/uazapi/instance",
    listInstances: "/uazapi/instances",
    connect: (token: string) => `/uazapi/instance/${token}/connect`,
    disconnect: (name: string) => `/uazapi/instance/${name}/disconnect`,
    delete: (token: string) => `/uazapi/instance/${token}`,
    webhookSetup: "/uazapi/webhook/setup",
  },
  payments: {
    createSubscription: "/payments/subscriptions",
    listSubscriptions: "/payments/subscriptions",
    getSubscriptionById: (id: string) => `/payments/subscriptions/${id}`,
    cancelSubscription: (id: string) => `/payments/subscriptions/${id}`,
    updatePaymentMethod: (id: string) => `/payments/subscriptions/${id}/payment-method`,
    changePlan: (id: string) => `/payments/subscriptions/${id}/plan`,
    syncSubscription: (id: string) => `/payments/subscriptions/${id}/sync`,
    listPayments: "/payments/payments",
    getPaymentById: (id: string) => `/payments/payments/${id}`,
    adminListTenantSubscriptions: (tenantId: string) => `/payments/admin/tenants/${tenantId}/subscriptions`,
    adminListTenantPayments: (tenantId: string) => `/payments/admin/tenants/${tenantId}/payments`,
  },
  google: {
    createGoogleConection: "/google-calendar/auth/url"
  },
} as const

/**
 * Configurações de timeout e retry
 */
export const API_CONFIG = {
  timeout: 30000, // 30 segundos
  retries: 3,
  retryDelay: 1000, // 1 segundo
} as const

/**
 * Headers padrão para todas as requisições
 */
export const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
  "Accept": "application/json",
} as const
