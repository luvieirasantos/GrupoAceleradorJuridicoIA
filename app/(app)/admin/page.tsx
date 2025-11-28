/**
 * Página de Administração - Dashboard
 *
 * Centro de controle administrativo do sistema com design moderno.
 * Permite gerenciar usuários, planos, clientes e visualizar métricas do sistema.
 *
 * PERMISSÕES:
 * - Acesso APENAS para SYSTEM_ADM
 * - SALES (vendedor) NÃO tem acesso a esta página
 * - USER NÃO tem acesso a esta página
 *
 * Funcionalidades:
 * 1. Criar usuários (ADMIN ou SALES)
 * 2. Gerenciar planos e clientes
 * 3. Visualizar KPIs e métricas do sistema
 * 4. Monitorar atividade recente
 *
 * @page
 */

"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ProtectedRoute } from "@/components/auth"
import { userService, planService, tenantService, paymentService } from "@/lib/services"
import type { UserStats, Tenant, Subscription, Payment, TenantPlanStatus } from "@/lib/types"
import {
  Shield,
  Users,
  UserPlus,
  MessageSquare,
  Calendar,
  Activity,
  AlertCircle,
  CheckCircle,
  XCircle,
  TrendingUp,
  Building2,
  ArrowRight,
  ShoppingCart,
  BarChart3,
  Plus,
  Loader2,
  Mail,
  Lock,
  User,
  Briefcase,
  CreditCard,
  DollarSign,
  FileText,
  Clock,
  TrendingDown,
  Package,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Badge,
  Input,
  Label,
} from "@/components/ui"
import { KpiCard } from "@/components/dashboard"
import { UsersManagement, InternalUsersManagement } from "@/components/admin"

/**
 * Interface para estatísticas globais do sistema
 */
interface GlobalStats {
  totalClients: number // Total de clientes (escritórios)
  clientsGrowth: number // Crescimento de clientes
  totalUsers: number // Total de usuários (somando todos os clientes)
  usersGrowth: number // Crescimento de usuários
  messagesLast24h: number // Mensagens nas últimas 24h
  messagesLast30d: number // Mensagens nos últimos 30 dias
  meetingsLast24h: number // Reuniões nas últimas 24h
  meetingsLast30d: number // Reuniões nos últimos 30 dias
}

/**
 * Interface para saúde do sistema
 */
interface SystemHealth {
  apiStatus: "operational" | "degraded" | "down"
  evolutionApiConnections: number // Porcentagem de conexões ativas
  recentErrors: number // Número de erros recentes
}

/**
 * Interface para atividade recente
 */
interface RecentActivity {
  type: "new_client" | "limit_reached" | "error"
  clientName: string
  timestamp: string
  message: string
}

/**
 * Interface para formulário de criação de usuário
 */
interface CreateUserFormData {
  name: string
  email: string
  password: string
  role: "SYSTEM_ADM" | "SALES"
}

function AdminDashboardPageContent() {
  const router = useRouter()

  /**
   * Estados de dados
   */
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null)
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null)
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [totalPlans, setTotalPlans] = useState<number>(0)
  const [activePlans, setActivePlans] = useState<number>(0)
  const [publicPlans, setPublicPlans] = useState<number>(0)
  const [privatePlans, setPrivatePlans] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingUserStats, setIsLoadingUserStats] = useState(false)
  const [isLoadingPlans, setIsLoadingPlans] = useState(false)
  const [isLoadingTenants, setIsLoadingTenants] = useState(false)
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(false)

  /**
   * Estados de Tenants e Pagamentos
   */
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [totalTenants, setTotalTenants] = useState(0)
  const [tenantsWithPlan, setTenantsWithPlan] = useState(0)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [activeSubscriptions, setActiveSubscriptions] = useState(0)
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [monthlyRevenue, setMonthlyRevenue] = useState(0)

  /**
   * Estados de paginação de assinaturas
   */
  const [subscriptionsPage, setSubscriptionsPage] = useState(1)
  const subscriptionsPerPage = 4

  /**
   * Estados de paginação de tenants
   */
  const [tenantsPage, setTenantsPage] = useState(1)
  const tenantsPerPage = 4

  /**
   * Estados do dialog de criar usuário
   */
  const [isCreateUserDialogOpen, setIsCreateUserDialogOpen] = useState(false)
  const [isCreatingUser, setIsCreatingUser] = useState(false)
  const [createUserError, setCreateUserError] = useState<string | null>(null)
  const [createUserFormData, setCreateUserFormData] = useState<CreateUserFormData>({
    name: "",
    email: "",
    password: "",
    role: "SALES",
  })

  /**
   * Carrega dados ao montar
   */
  useEffect(() => {
    const init = async () => {
      setIsLoading(true)

      try {
        // Carrega dados do dashboard
        await Promise.all([
          loadSystemHealth(),
          loadRecentActivities(),
          loadUserStats(),
          loadPlansStats(),
          loadTenants(),
          loadSubscriptions(),
        ])
      } catch (error) {
        console.error("Erro ao inicializar admin dashboard:", error)
      } finally {
        setIsLoading(false)
      }
    }

    init()
  }, [])

  /**
   * Carrega estatísticas de planos
   */
  const loadPlansStats = async () => {
    try {
      setIsLoadingPlans(true)
      // Busca todos os planos (incluindo inativos)
      const allPlans = await planService.listAllPlans(true)

      setTotalPlans(allPlans.length)
      setActivePlans(allPlans.filter(p => p.isActive).length)
      setPublicPlans(allPlans.filter(p => p.isPublic).length)
      setPrivatePlans(allPlans.filter(p => !p.isPublic).length)

      console.log("✅ Estatísticas de planos carregadas:", {
        total: allPlans.length,
        active: allPlans.filter(p => p.isActive).length,
        public: allPlans.filter(p => p.isPublic).length,
        private: allPlans.filter(p => !p.isPublic).length,
      })
    } catch (error) {
      console.error("❌ Erro ao carregar estatísticas de planos:", error)
    } finally {
      setIsLoadingPlans(false)
    }
  }

  /**
   * Carrega saúde do sistema
   */
  const loadSystemHealth = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 600))

      // Dados simulados
      setSystemHealth({
        apiStatus: "operational",
        evolutionApiConnections: 98,
        recentErrors: 2,
      })

      console.log("✅ Saúde do sistema carregada")
    } catch (error) {
      console.error("❌ Erro ao carregar saúde do sistema:", error)
    }
  }

  /**
   * Carrega atividades recentes
   */
  const loadRecentActivities = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 700))

      // Dados simulados
      setRecentActivities([
        {
          type: "new_client",
          clientName: "Escritório Silva & Associados",
          timestamp: "há 1 hora",
          message: "Novo cliente cadastrado",
        },
        {
          type: "limit_reached",
          clientName: "Advocacia Souza",
          timestamp: "há 3 horas",
          message: "Atingiu 90% do limite de mensagens",
        },
        {
          type: "new_client",
          clientName: "Costa Advogados",
          timestamp: "há 5 horas",
          message: "Novo cliente cadastrado",
        },
      ])

      console.log("✅ Atividades recentes carregadas")
    } catch (error) {
      console.error("❌ Erro ao carregar atividades:", error)
    }
  }

  /**
   * Carrega estatísticas de usuários
   */
  const loadUserStats = async () => {
    try {
      setIsLoadingUserStats(true)
      const stats = await userService.getUserStats()
      setUserStats(stats)
      console.log("✅ Estatísticas de usuários carregadas:", stats)
    } catch (error) {
      console.error("❌ Erro ao carregar estatísticas de usuários:", error)
      // Não bloqueia o carregamento do dashboard se falhar
    } finally {
      setIsLoadingUserStats(false)
    }
  }

  /**
   * Carrega dados de tenants
   */
  const loadTenants = async () => {
    try {
      setIsLoadingTenants(true)
      const allTenants = await tenantService.listTenants()
      setTenants(allTenants)
      setTotalTenants(allTenants.length)
      setTenantsWithPlan(allTenants.filter(t => t.planId !== null).length)
      console.log("✅ Tenants carregados:", allTenants.length)
    } catch (error) {
      console.error("❌ Erro ao carregar tenants:", error)
    } finally {
      setIsLoadingTenants(false)
    }
  }

  /**
   * Carrega dados de assinaturas (view administrativa)
   * Busca assinaturas de todos os tenants do sistema
   */
  const loadSubscriptions = async () => {
    try {
      setIsLoadingSubscriptions(true)

      // Busca todos os tenants primeiro
      const allTenants = await tenantService.listTenants()

      // Busca assinaturas de cada tenant
      const allSubscriptions: Subscription[] = []
      for (const tenant of allTenants) {
        try {
          const tenantSubs = await paymentService.adminListTenantSubscriptions(tenant.id)
          allSubscriptions.push(...tenantSubs)
        } catch (err) {
          console.warn(`⚠️ Erro ao carregar assinaturas do tenant ${tenant.name}:`, err)
          // Continua para o próximo tenant mesmo se houver erro
        }
      }

      setSubscriptions(allSubscriptions)
      setActiveSubscriptions(allSubscriptions.filter(s => s.status === "ACTIVE").length)

      // Calcula receita total e mensal
      const total = allSubscriptions.reduce((acc, sub) => acc + (sub.value || 0), 0)
      const monthly = allSubscriptions
        .filter(s => s.status === "ACTIVE" && s.cycle === "MONTHLY")
        .reduce((acc, sub) => acc + (sub.value || 0), 0)

      setTotalRevenue(total)
      setMonthlyRevenue(monthly)
      console.log("✅ Assinaturas carregadas:", allSubscriptions.length, "de", allTenants.length, "tenants")
    } catch (error) {
      console.error("❌ Erro ao carregar assinaturas:", error)
    } finally {
      setIsLoadingSubscriptions(false)
    }
  }

  /**
   * Traduz a role do usuário
   */
  const getRoleLabel = (role: "USER" | "SYSTEM_ADM" | "SALES") => {
    switch (role) {
      case "USER":
        return "Clientes"
      case "SYSTEM_ADM":
        return "Administradores"
      case "SALES":
        return "Vendedores"
    }
  }

  /**
   * Retorna cor da role
   */
  const getRoleColor = (role: "USER" | "SYSTEM_ADM" | "SALES") => {
    switch (role) {
      case "USER":
        return "text-blue-600"
      case "SYSTEM_ADM":
        return "text-purple-600"
      case "SALES":
        return "text-green-600"
    }
  }

  /**
   * Retorna cor de fundo da role
   */
  const getRoleBgColor = (role: "USER" | "SYSTEM_ADM" | "SALES") => {
    switch (role) {
      case "USER":
        return "bg-blue-500/10"
      case "SYSTEM_ADM":
        return "bg-purple-500/10"
      case "SALES":
        return "bg-green-500/10"
    }
  }

  /**
   * Retorna cor do status da API
   */
  const getApiStatusColor = (status: SystemHealth["apiStatus"]) => {
    switch (status) {
      case "operational":
        return "text-green-600"
      case "degraded":
        return "text-yellow-600"
      case "down":
        return "text-red-600"
    }
  }

  /**
   * Retorna ícone do status da API
   */
  const getApiStatusIcon = (status: SystemHealth["apiStatus"]) => {
    switch (status) {
      case "operational":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "degraded":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />
      case "down":
        return <XCircle className="h-5 w-5 text-red-600" />
    }
  }

  /**
   * Retorna label do status da API
   */
  const getApiStatusLabel = (status: SystemHealth["apiStatus"]) => {
    switch (status) {
      case "operational":
        return "Operacional"
      case "degraded":
        return "Degradado"
      case "down":
        return "Fora do Ar"
    }
  }

  /**
   * Cria um novo usuário (ADMIN ou SALES)
   */
  const handleCreateUser = async () => {
    try {
      setIsCreatingUser(true)
      setCreateUserError(null)

      // Validações
      if (!createUserFormData.name || !createUserFormData.email || !createUserFormData.password) {
        setCreateUserError("Todos os campos são obrigatórios")
        return
      }

      if (createUserFormData.password.length < 6) {
        setCreateUserError("A senha deve ter no mínimo 6 caracteres")
        return
      }

      // TODO: Integrar com API real
      console.log("Criando usuário:", createUserFormData)
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Sucesso
      setIsCreateUserDialogOpen(false)
      setCreateUserFormData({
        name: "",
        email: "",
        password: "",
        role: "SALES",
      })

      // TODO: Mostrar toast de sucesso
      alert(`Usuário ${createUserFormData.name} (${createUserFormData.role}) criado com sucesso!`)
    } catch (err: any) {
      setCreateUserError(err.message || "Erro ao criar usuário. Tente novamente.")
    } finally {
      setIsCreatingUser(false)
    }
  }

  /**
   * Loading state
   */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Carregando painel administrativo...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header Moderno */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 shadow-lg">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Painel Administrativo</h1>
              <p className="text-muted-foreground">Gerencie todo o sistema</p>
            </div>
          </div>
        </div>

        {/* Botão Principal - Criar Usuário */}
        <Dialog open={isCreateUserDialogOpen} onOpenChange={setIsCreateUserDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg">
              <UserPlus className="h-5 w-5" />
              Criar Usuário
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-2xl">Criar Novo Usuário</DialogTitle>
              <DialogDescription>
                Crie um novo administrador ou vendedor para o sistema
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              {createUserError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <p className="ml-2">{createUserError}</p>
                </Alert>
              )}

              {/* Nome */}
              <div className="space-y-2">
                <Label htmlFor="userName" className="text-sm font-semibold">
                  Nome Completo *
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="userName"
                    placeholder="João Silva"
                    value={createUserFormData.name}
                    onChange={(e) => setCreateUserFormData({ ...createUserFormData, name: e.target.value })}
                    className="pl-10"
                    disabled={isCreatingUser}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="userEmail" className="text-sm font-semibold">
                  E-mail *
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="userEmail"
                    type="email"
                    placeholder="joao@exemplo.com"
                    value={createUserFormData.email}
                    onChange={(e) => setCreateUserFormData({ ...createUserFormData, email: e.target.value })}
                    className="pl-10"
                    disabled={isCreatingUser}
                  />
                </div>
              </div>

              {/* Senha */}
              <div className="space-y-2">
                <Label htmlFor="userPassword" className="text-sm font-semibold">
                  Senha *
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="userPassword"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={createUserFormData.password}
                    onChange={(e) => setCreateUserFormData({ ...createUserFormData, password: e.target.value })}
                    className="pl-10"
                    disabled={isCreatingUser}
                  />
                </div>
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label htmlFor="userRole" className="text-sm font-semibold">
                  Tipo de Usuário *
                </Label>
                <Select
                  value={createUserFormData.role}
                  onValueChange={(value: "SYSTEM_ADM" | "SALES") =>
                    setCreateUserFormData({ ...createUserFormData, role: value })
                  }
                  disabled={isCreatingUser}
                >
                  <SelectTrigger id="userRole" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SALES">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        <div className="w-full flex flex-col items-start justify-start">
                          <div className="font-medium">Vendedor </div>
                          <div className="text-xs text-muted-foreground">Pode criar e gerenciar clientes com planos personalizados</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="SYSTEM_ADM">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        <div className="w-full flex flex-col items-start">
                          <div className="font-medium">Administrador</div>
                          <div className="text-xs text-muted-foreground">Acesso total ao sistema</div>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Info sobre permissões */}
              <Alert className="border-primary/20 bg-primary/5">
                <AlertCircle className="h-4 w-4 text-primary" />
                <div className="ml-2 text-sm">
                  <p className="font-semibold text-foreground">Sobre as Permissões</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    {createUserFormData.role === "SALES"
                      ? "Vendedores podem criar planos privados e acessar /admin/vendedor"
                      : "Administradores têm acesso total ao sistema e podem criar planos públicos e privados"}
                  </p>
                </div>
              </Alert>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateUserDialogOpen(false)}
                disabled={isCreatingUser}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateUser}
                disabled={isCreatingUser}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
              >
                {isCreatingUser ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Criar Usuário
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Grid de Ações Rápidas */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {/* Gerenciar Planos */}
        <Link href="/admin/planos">
          <Card className="group cursor-pointer border-2 transition-all duration-300 hover:border-primary hover:shadow-2xl hover:-translate-y-1">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <ShoppingCart className="h-6 w-6 text-primary" />
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
              <CardTitle className="text-xl">Gerenciar Planos</CardTitle>
              <CardDescription>
                Crie e gerencie planos públicos e privados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">Públicos e Privados</Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Gerenciar Usuários */}
        <Link href="/clientes">
          <Card className="group cursor-pointer border-2 transition-all duration-300 hover:border-primary hover:shadow-2xl hover:-translate-y-1">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
              <CardTitle className="text-xl">Gerenciar Usuários</CardTitle>
              <CardDescription>
                Visualize e gerencie todos os usuários
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">{userStats?.total || 0} Usuários</Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Ver Relatórios */}
        <Link href="/relatorios">
          <Card className="group cursor-pointer border-2 transition-all duration-300 hover:border-primary hover:shadow-2xl hover:-translate-y-1">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
              <CardTitle className="text-xl">Relatórios</CardTitle>
              <CardDescription>
                Visualize métricas e análises detalhadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">Analytics</Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Gerenciar Tenants */}
        <Card className="group cursor-pointer border-2 transition-all duration-300 hover:border-orange-500 hover:shadow-2xl hover:-translate-y-1">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 group-hover:bg-orange-500/20 transition-colors">
                <Building2 className="h-6 w-6 text-orange-600" />
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-orange-600 group-hover:translate-x-1 transition-all" />
            </div>
            <CardTitle className="text-xl">Tenants</CardTitle>
            <CardDescription>
              Visualize escritórios e seus planos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary">{totalTenants} Tenants</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KPIs em Grid Compacto */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Métricas do Sistema</h2>
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          {/* Total Usuários */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Usuários
                </CardTitle>
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingUserStats ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-foreground">
                    {userStats?.total.toLocaleString("pt-BR") || "0"}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cadastrados no sistema
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Total Planos */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Planos
                </CardTitle>
                <ShoppingCart className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingPlans ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-foreground">
                    {totalPlans.toLocaleString("pt-BR")}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {activePlans} ativos • {totalPlans - activePlans} inativos
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Planos Públicos */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Planos Públicos
                </CardTitle>
                <Building2 className="h-5 w-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingPlans ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-foreground">
                    {publicPlans.toLocaleString("pt-BR")}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Disponíveis para todos
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Planos Privados */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Planos Privados
                </CardTitle>
                <Lock className="h-5 w-5 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingPlans ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-foreground">
                    {privatePlans.toLocaleString("pt-BR")}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Exclusivos por vendedor
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Total Tenants */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Tenants
                </CardTitle>
                <Building2 className="h-5 w-5 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingTenants ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-foreground">
                    {totalTenants.toLocaleString("pt-BR")}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {tenantsWithPlan} com plano • {totalTenants - tenantsWithPlan} sem plano
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Assinaturas Ativas */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Assinaturas Ativas
                </CardTitle>
                <CreditCard className="h-5 w-5 text-emerald-600" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingSubscriptions ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-foreground">
                    {activeSubscriptions.toLocaleString("pt-BR")}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {subscriptions.length} total
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Estatísticas de Usuários do Sistema - Redesenhado */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Usuários do Sistema</h2>
          <Link href="/clientes">
            <Button variant="outline" className="gap-2">
              Gerenciar Usuários
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isLoadingUserStats ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : userStats ? (
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
            {/* Card Principal - Total */}
            <Card className="border-2 lg:col-span-1 bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-transparent">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Total de Usuários
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-5xl font-bold bg-gradient-to-br from-violet-600 to-purple-600 bg-clip-text text-transparent">
                    {userStats.total.toLocaleString("pt-BR")}
                  </div>
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 shadow-lg">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Distribuídos em {userStats.byRole.length} perfis diferentes
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Card com Distribuição por Role */}
            <Card className="border-2 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Distribuição por Perfil
                </CardTitle>
                <CardDescription>
                  Porcentagem de cada tipo de usuário no sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {userStats.byRole.map((roleStats) => {
                  const percentage = ((roleStats.count / userStats.total) * 100).toFixed(1)
                  const icon = roleStats.role === "USER" ? Users : roleStats.role === "SYSTEM_ADM" ? Shield : Briefcase
                  const IconComponent = icon

                  return (
                    <div key={roleStats.role} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${getRoleBgColor(roleStats.role)}`}>
                            <IconComponent className={`h-5 w-5 ${getRoleColor(roleStats.role)}`} />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">
                              {getRoleLabel(roleStats.role)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {roleStats.role === "USER" && "Usuários finais dos escritórios"}
                              {roleStats.role === "SALES" && "Podem criar planos personalizados"}
                              {roleStats.role === "SYSTEM_ADM" && "Acesso total ao sistema"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${getRoleColor(roleStats.role)}`}>
                            {roleStats.count}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {percentage}%
                          </p>
                        </div>
                      </div>
                      {/* Barra de Progresso */}
                      <div className="h-3 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ease-out ${
                            roleStats.role === "USER" ? "bg-gradient-to-r from-blue-500 to-blue-600" :
                            roleStats.role === "SALES" ? "bg-gradient-to-r from-green-500 to-green-600" :
                            "bg-gradient-to-r from-purple-500 to-purple-600"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        ) : (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erro ao Carregar Estatísticas</AlertTitle>
            <AlertDescription>
              Não foi possível carregar as estatísticas de usuários. Tente novamente mais tarde.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Saúde do Sistema + Atividades Recentes */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Saúde do Sistema */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Saúde do Sistema
            </CardTitle>
            <CardDescription>Status dos serviços e infraestrutura</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* API Status */}
            <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-3">
                {systemHealth && getApiStatusIcon(systemHealth.apiStatus)}
                <div>
                  <p className="font-semibold text-sm">Status da API</p>
                  <p className={`text-sm ${systemHealth && getApiStatusColor(systemHealth.apiStatus)}`}>
                    {systemHealth && getApiStatusLabel(systemHealth.apiStatus)}
                  </p>
                </div>
              </div>
            </div>

            {/* Evolution API */}
            <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-sm">EvolutionAPI</p>
                  <p className="text-sm text-muted-foreground">
                    {systemHealth?.evolutionApiConnections || 0}% conectados
                  </p>
                </div>
              </div>
            </div>

            {/* Erros */}
            <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-3">
                <AlertCircle className={`h-5 w-5 ${(systemHealth?.recentErrors || 0) > 0 ? "text-yellow-600" : "text-gray-400"}`} />
                <div>
                  <p className="font-semibold text-sm">Erros Recentes</p>
                  <p className="text-sm text-muted-foreground">
                    {systemHealth?.recentErrors || 0} nas últimas 24h
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Atividade Recente */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Atividade Recente
            </CardTitle>
            <CardDescription>Últimos eventos e cadastros</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-shrink-0">
                    {activity.type === "new_client" && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10">
                        <Building2 className="h-4 w-4 text-green-600" />
                      </div>
                    )}
                    {activity.type === "limit_reached" && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-500/10">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {activity.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.clientName} • {activity.timestamp}
                    </p>
                  </div>
                </div>
              ))}

              {recentActivities.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-8">
                  Nenhuma atividade recente
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Seção de Tenants */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Tenants Cadastrados</h2>
        </div>

        {isLoadingTenants ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : tenants.length > 0 ? (
          <>
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Escritórios e Empresas</CardTitle>
                <CardDescription>
                  Visão geral dos tenants cadastrados no sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tenants
                    .slice(
                      (tenantsPage - 1) * tenantsPerPage,
                      tenantsPage * tenantsPerPage
                    )
                    .map((tenant) => (
                      <div
                        key={tenant.id}
                        className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10">
                            <Building2 className="h-6 w-6 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{tenant.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {tenant.messagesSent.toLocaleString("pt-BR")} mensagens enviadas
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {tenant.planId ? (
                            <Badge variant="default" className="gap-1">
                              <Package className="h-3 w-3" />
                              Com Plano
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Sem Plano
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Paginação */}
            {tenants.length > tenantsPerPage && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-muted-foreground">
                  Mostrando{" "}
                  {(tenantsPage - 1) * tenantsPerPage + 1} a{" "}
                  {Math.min(tenantsPage * tenantsPerPage, tenants.length)} de{" "}
                  {tenants.length} tenants
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTenantsPage(tenantsPage - 1)}
                    disabled={tenantsPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Anterior
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    Página {tenantsPage} de{" "}
                    {Math.ceil(tenants.length / tenantsPerPage)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTenantsPage(tenantsPage + 1)}
                    disabled={
                      tenantsPage === Math.ceil(tenants.length / tenantsPerPage)
                    }
                  >
                    Próxima
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Nenhum Tenant Encontrado</AlertTitle>
            <AlertDescription>
              Ainda não há tenants cadastrados no sistema.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Seção de Assinaturas */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Assinaturas Ativas</h2>
        </div>

        {isLoadingSubscriptions ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : subscriptions.length > 0 ? (
          <>
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
              {subscriptions
                .slice(
                  (subscriptionsPage - 1) * subscriptionsPerPage,
                  subscriptionsPage * subscriptionsPerPage
                )
                .map((subscription) => {
              const statusVariant = subscription.status === "ACTIVE" ? "default" :
                                   subscription.status === "OVERDUE" ? "destructive" : "secondary"
              const statusLabel = subscription.status === "ACTIVE" ? "Ativa" :
                                subscription.status === "OVERDUE" ? "Atrasada" :
                                subscription.status === "CANCELED" ? "Cancelada" : subscription.status

              const cycleLabel = subscription.cycle === "MONTHLY" ? "Mensal" :
                               subscription.cycle === "QUARTERLY" ? "Trimestral" :
                               subscription.cycle === "SEMIANNUALLY" ? "Semestral" :
                               subscription.cycle === "YEARLY" ? "Anual" : subscription.cycle

              const billingLabel = subscription.billingType === "CREDIT_CARD" ? "Cartão" :
                                 subscription.billingType === "PIX" ? "PIX" :
                                 subscription.billingType === "BOLETO" ? "Boleto" : subscription.billingType

              return (
                <Card key={subscription.id} className="border-2">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Badge variant={statusVariant}>{statusLabel}</Badge>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {cycleLabel}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-emerald-600" />
                        <span className="text-2xl font-bold">
                          {new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          }).format(subscription.value / 100)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CreditCard className="h-4 w-4" />
                        {billingLabel}
                      </div>
                    </div>
                    {subscription.nextDueDate && (
                      <p className="text-xs text-muted-foreground">
                        Próximo vencimento: {new Date(subscription.nextDueDate).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                    {subscription.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {subscription.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )
            })}
            </div>

            {/* Paginação */}
            {subscriptions.length > subscriptionsPerPage && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-muted-foreground">
                  Mostrando{" "}
                  {(subscriptionsPage - 1) * subscriptionsPerPage + 1} a{" "}
                  {Math.min(subscriptionsPage * subscriptionsPerPage, subscriptions.length)} de{" "}
                  {subscriptions.length} assinaturas
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSubscriptionsPage(subscriptionsPage - 1)}
                    disabled={subscriptionsPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Anterior
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    Página {subscriptionsPage} de{" "}
                    {Math.ceil(subscriptions.length / subscriptionsPerPage)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSubscriptionsPage(subscriptionsPage + 1)}
                    disabled={
                      subscriptionsPage ===
                      Math.ceil(subscriptions.length / subscriptionsPerPage)
                    }
                  >
                    Próxima
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Nenhuma Assinatura Encontrada</AlertTitle>
            <AlertDescription>
              Ainda não há assinaturas ativas no sistema.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Gerenciamento de Usuários Internos */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Equipe Interna</h2>
        <InternalUsersManagement />
      </div>

      {/* Gerenciamento de Clientes */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Gerenciamento de Clientes</h2>
        <UsersManagement />
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute subject="Admin" action="view" redirectTo="/dashboard">
      <AdminDashboardPageContent />
    </ProtectedRoute>
  )
}
