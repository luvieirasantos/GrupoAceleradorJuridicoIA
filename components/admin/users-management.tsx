/**
 * Componente de Gerenciamento de Usuários
 *
 * Permite listar, buscar, editar e gerenciar usuários USER.
 * Utilizado por SALES e SYSTEM_ADM.
 *
 * Funcionalidades:
 * - Listagem com paginação
 * - Busca por nome/email
 * - Edição de usuário (nome, senha, status, tenant)
 * - Ativar/desativar usuário
 *
 * @component
 */

"use client"

import { useState, useEffect, useCallback } from "react"
import { userService, tenantPlanHistoryService, planService, tenantService } from "@/lib/services"
import { httpClient } from "@/lib/api"
import type { User, UpdateUserData, TenantPlanHistory, Plan } from "@/lib/types"
import {
  Button,
  Input,
  Label,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Alert,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui"
import {
  Loader2,
  AlertCircle,
  Edit,
  Power,
  PowerOff,
  Search,
  ChevronLeft,
  ChevronRight,
  Users as UsersIcon,
  Building2,
  Mail,
  User as UserIcon,
  Lock,
  History,
  Calendar,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  UserPlus,
  ShoppingCart,
} from "lucide-react"

interface EditUserFormData {
  name: string
  email: string
  password: string
  tenantName: string
  isActive: boolean
}

interface CreateUserFormData {
  name: string
  email: string
  password: string
  tenantName: string
}

export function UsersManagement() {
  // Estados de dados
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Estados de paginação
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [limit] = useState(10)

  // Estados de busca
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")

  // Estados do dialog de edição
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)
  const [editFormData, setEditFormData] = useState<EditUserFormData>({
    name: "",
    email: "",
    password: "",
    tenantName: "",
    isActive: true,
  })

  // Estados do dialog de histórico de planos
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false)
  const [historyUser, setHistoryUser] = useState<User | null>(null)
  const [planHistory, setPlanHistory] = useState<TenantPlanHistory[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)

  // Estados do dialog de criação de usuário
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [createFormData, setCreateFormData] = useState<CreateUserFormData>({
    name: "",
    email: "",
    password: "",
    tenantName: "",
  })

  // Estados para seleção de plano
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([])
  const [selectedPlanId, setSelectedPlanId] = useState<string>("")
  const [isLoadingPlans, setIsLoadingPlans] = useState(false)

  /**
   * Debounce da busca (aguarda 500ms após o usuário parar de digitar)
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
      setCurrentPage(1) // Reset para primeira página ao buscar
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm])

  /**
   * Carrega usuários
   */
  const loadUsers = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Faz uma chamada direta ao endpoint GET /users usando httpClient
      const allUsers = await httpClient.get<User[]>("/users", true)

      // Filtra apenas usuários USER (clientes)
      let clientUsers = allUsers.filter((user) => user.role === "USER")

      // Aplica busca local se houver
      if (debouncedSearch) {
        const searchLower = debouncedSearch.toLowerCase()
        clientUsers = clientUsers.filter(
          (user) =>
            user.name.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower)
        )
      }

      // Ordena por nome
      clientUsers.sort((a, b) => a.name.localeCompare(b.name))

      // Calcula paginação
      const totalUsers = clientUsers.length
      const calculatedTotalPages = Math.ceil(totalUsers / limit)

      // Aplica paginação local
      const startIndex = (currentPage - 1) * limit
      const endIndex = startIndex + limit
      const paginatedUsers = clientUsers.slice(startIndex, endIndex)

      setUsers(paginatedUsers)
      setTotal(totalUsers)
      setTotalPages(calculatedTotalPages)
    } catch (err: any) {
      console.error("Erro ao carregar usuários:", err)
      setError(err.message || "Erro ao carregar usuários")
      setUsers([]) // Garante que users nunca seja undefined
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, limit, debouncedSearch])

  /**
   * Carrega usuários quando página ou busca mudam
   */
  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  /**
   * Abre dialog de edição
   */
  const handleEditClick = (user: User) => {
    setSelectedUser(user)
    setEditFormData({
      name: user.name,
      email: user.email,
      password: "",
      tenantName: user.tenantName || "",
      isActive: user.active,
    })
    setEditError(null)
    setIsEditDialogOpen(true)
  }

  /**
   * Atualiza usuário
   */
  const handleUpdateUser = async () => {
    if (!selectedUser) return

    try {
      setIsUpdating(true)
      setEditError(null)

      // Valida se há algo para atualizar
      const updateData: UpdateUserData = {}

      if (editFormData.name !== selectedUser.name) {
        updateData.name = editFormData.name
      }

      if (editFormData.password) {
        if (editFormData.password.length < 6) {
          setEditError("A senha deve ter no mínimo 6 caracteres")
          return
        }
        updateData.password = editFormData.password
      }

      if (editFormData.tenantName !== selectedUser.tenantName) {
        updateData.tenantName = editFormData.tenantName
      }

      if (editFormData.isActive !== selectedUser.active) {
        updateData.active = editFormData.isActive
      }

      // Se não há nada para atualizar
      if (Object.keys(updateData).length === 0) {
        setEditError("Nenhuma alteração detectada")
        return
      }

      await userService.updateClientUser(selectedUser.id, updateData)

      // Fecha dialog e recarrega lista
      setIsEditDialogOpen(false)
      await loadUsers()
    } catch (err: any) {
      setEditError(err.message || "Erro ao atualizar usuário")
    } finally {
      setIsUpdating(false)
    }
  }

  /**
   * Alterna status ativo/inativo
   */
  const handleToggleStatus = async (user: User) => {
    try {
      if (user.active) {
        await userService.deactivateUser(user.id)
      } else {
        await userService.activateUser(user.id)
      }
      await loadUsers()
    } catch (err: any) {
      setError(err.message || "Erro ao alterar status do usuário")
    }
  }

  /**
   * Abre dialog de histórico de planos
   */
  const handleHistoryClick = async (user: User) => {
    if (!user.tenantId) {
      setError("Usuário não possui tenant associado")
      return
    }

    setHistoryUser(user)
    setIsHistoryDialogOpen(true)
    setIsLoadingHistory(true)
    setHistoryError(null)
    setPlanHistory([])

    try {
      const history = await tenantPlanHistoryService.getByTenant(user.tenantId)
      setPlanHistory(history)
    } catch (err: any) {
      console.error("Erro ao carregar histórico:", err)
      setHistoryError(err.message || "Erro ao carregar histórico de planos")
    } finally {
      setIsLoadingHistory(false)
    }
  }

  /**
   * Formata data para exibição
   */
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  /**
   * Formata valor monetário
   */
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  /**
   * Carrega planos disponíveis para seleção
   */
  const loadAvailablePlans = async () => {
    try {
      setIsLoadingPlans(true)
      // Busca todos os planos (admin vê todos, sales vê os dele)
      const plans = await planService.listAllPlans(true)
      // Filtra apenas planos ativos
      const activePlans = plans.filter(p => p.isActive)
      setAvailablePlans(activePlans)
    } catch (err) {
      console.error("Erro ao carregar planos:", err)
      setAvailablePlans([])
    } finally {
      setIsLoadingPlans(false)
    }
  }

  /**
   * Cria um novo usuário cliente (USER)
   */
  const handleCreateUser = async () => {
    try {
      setIsCreating(true)
      setCreateError(null)

      // Validações
      if (!createFormData.name || !createFormData.email || !createFormData.password || !createFormData.tenantName) {
        setCreateError("Todos os campos são obrigatórios")
        return
      }

      if (createFormData.password.length < 6) {
        setCreateError("A senha deve ter no mínimo 6 caracteres")
        return
      }

      // Validação básica de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(createFormData.email)) {
        setCreateError("E-mail inválido")
        return
      }

      // Cria o usuário
      const newUser = await userService.createUser({
        name: createFormData.name,
        email: createFormData.email,
        password: createFormData.password,
        tenantName: createFormData.tenantName,
        role: "USER",
      })

      // Se um plano foi selecionado, associa ao tenant
      if (selectedPlanId && newUser.tenantId) {
        try {
          await tenantService.assignPlan(newUser.tenantId, {
            planId: selectedPlanId,
          })
        } catch (planErr) {
          console.error("Erro ao associar plano:", planErr)
          // Não bloqueia a criação se falhar ao associar plano
        }
      }

      // Sucesso - fecha dialog e recarrega lista
      setIsCreateDialogOpen(false)
      setCreateFormData({
        name: "",
        email: "",
        password: "",
        tenantName: "",
      })
      setSelectedPlanId("")
      await loadUsers()
    } catch (err: any) {
      console.error("Erro ao criar usuário:", err)
      if (err.message?.includes("409") || err.message?.includes("já cadastrado")) {
        setCreateError("E-mail já cadastrado no sistema")
      } else {
        setCreateError(err.message || "Erro ao criar usuário. Tente novamente.")
      }
    } finally {
      setIsCreating(false)
    }
  }

  /**
   * Navega para página anterior
   */
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  /**
   * Navega para próxima página
   */
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <UsersIcon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-2xl">Gerenciar Usuários</CardTitle>
              <CardDescription>
                Gerencie clientes e suas informações
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={() => {
              setCreateError(null)
              setCreateFormData({
                name: "",
                email: "",
                password: "",
                tenantName: "",
              })
              setSelectedPlanId("")
              loadAvailablePlans()
              setIsCreateDialogOpen(true)
            }}
            className="gap-2"
          >
            <UserPlus className="h-4 w-4" />
            Novo Cliente
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Barra de Busca */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Badge variant="secondary" className="whitespace-nowrap">
            {total} {total === 1 ? "usuário" : "usuários"}
          </Badge>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <p className="ml-2">{error}</p>
          </Alert>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Carregando usuários...</p>
          </div>
        )}

        {/* Tabela de Usuários */}
        {!isLoading && users && users.length > 0 && (
          <div className="space-y-4">
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Escritório</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{user.tenantName || "N/A"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.active ? "default" : "secondary"}>
                          {user.active ? "Ativo" : "Inativo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleHistoryClick(user)}
                            disabled={!user.tenantId}
                            title={user.tenantId ? "Ver histórico de planos" : "Usuário sem tenant"}
                          >
                            <History className="h-4 w-4 mr-1" />
                            Histórico
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditClick(user)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant={user.active ? "outline" : "default"}
                            size="sm"
                            onClick={() => handleToggleStatus(user)}
                          >
                            {user.active ? (
                              <>
                                <PowerOff className="h-4 w-4 mr-1" />
                                Desativar
                              </>
                            ) : (
                              <>
                                <Power className="h-4 w-4 mr-1" />
                                Ativar
                              </>
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Paginação */}
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Mostrando {(currentPage - 1) * limit + 1} a{" "}
                {Math.min(currentPage * limit, total)} de {total} usuários
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground px-4">
                  Página {currentPage} de {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                >
                  Próxima
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && users && users.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <UsersIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum usuário encontrado</h3>
            <p className="text-sm text-muted-foreground">
              {searchTerm
                ? "Tente ajustar sua busca"
                : "Ainda não há usuários cadastrados"}
            </p>
          </div>
        )}
      </CardContent>

      {/* Dialog de Edição */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-2xl">Editar Usuário</DialogTitle>
            <DialogDescription>
              Atualize as informações do usuário. Deixe a senha em branco para não alterá-la.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {editError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <p className="ml-2">{editError}</p>
              </Alert>
            )}

            {/* Nome */}
            <div className="space-y-2">
              <Label htmlFor="editName" className="text-sm font-semibold">
                Nome Completo *
              </Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="editName"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="pl-10"
                  disabled={isUpdating}
                />
              </div>
            </div>

            {/* Email (somente leitura) */}
            <div className="space-y-2">
              <Label htmlFor="editEmail" className="text-sm font-semibold">
                E-mail
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="editEmail"
                  value={editFormData.email}
                  className="pl-10 bg-muted"
                  disabled
                />
              </div>
              <p className="text-xs text-muted-foreground">O email não pode ser alterado</p>
            </div>

            {/* Senha */}
            <div className="space-y-2">
              <Label htmlFor="editPassword" className="text-sm font-semibold">
                Nova Senha (opcional)
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="editPassword"
                  type="password"
                  placeholder="Deixe em branco para não alterar"
                  value={editFormData.password}
                  onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                  className="pl-10"
                  disabled={isUpdating}
                />
              </div>
              <p className="text-xs text-muted-foreground">Mínimo 6 caracteres</p>
            </div>

            {/* Nome do Tenant */}
            <div className="space-y-2">
              <Label htmlFor="editTenantName" className="text-sm font-semibold">
                Nome do Escritório
              </Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="editTenantName"
                  value={editFormData.tenantName}
                  onChange={(e) => setEditFormData({ ...editFormData, tenantName: e.target.value })}
                  className="pl-10"
                  disabled={isUpdating}
                  placeholder="Nome do escritório"
                />
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
              <div>
                <p className="font-semibold text-sm">Status do Usuário</p>
                <p className="text-xs text-muted-foreground">
                  {editFormData.isActive
                    ? "Usuário pode acessar o sistema"
                    : "Usuário não pode acessar o sistema"}
                </p>
              </div>
              <Button
                variant={editFormData.isActive ? "default" : "outline"}
                size="sm"
                onClick={() => setEditFormData({ ...editFormData, isActive: !editFormData.isActive })}
                disabled={isUpdating}
              >
                {editFormData.isActive ? (
                  <>
                    <Power className="h-4 w-4 mr-1" />
                    Ativo
                  </>
                ) : (
                  <>
                    <PowerOff className="h-4 w-4 mr-1" />
                    Inativo
                  </>
                )}
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={isUpdating}
            >
              Cancelar
            </Button>
            <Button onClick={handleUpdateUser} disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Salvar Alterações"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Histórico de Planos */}
      <Dialog open={isHistoryDialogOpen} onOpenChange={setIsHistoryDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <History className="h-6 w-6 text-primary" />
              Histórico de Planos
            </DialogTitle>
            <DialogDescription>
              Histórico de planos do cliente {historyUser?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-auto py-4">
            {/* Loading */}
            {isLoadingHistory && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Carregando histórico...</p>
              </div>
            )}

            {/* Error */}
            {historyError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <p className="ml-2">{historyError}</p>
              </Alert>
            )}

            {/* Lista de histórico */}
            {!isLoadingHistory && !historyError && planHistory.length > 0 && (
              <div className="space-y-4">
                {planHistory.map((item, index) => {
                  const isUpgrade = index > 0 &&
                    item.plan.price > (planHistory[index - 1]?.plan.price || 0)
                  const isDowngrade = index > 0 &&
                    item.plan.price < (planHistory[index - 1]?.plan.price || 0)

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-lg border ${
                        item.isActive
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-lg">{item.plan.name}</h4>
                          {item.isActive && (
                            <Badge variant="default" className="text-xs">
                              Atual
                            </Badge>
                          )}
                          {isUpgrade && (
                            <Badge variant="secondary" className="text-xs gap-1 bg-green-500/10 text-green-600">
                              <TrendingUp className="h-3 w-3" />
                              Upgrade
                            </Badge>
                          )}
                          {isDowngrade && (
                            <Badge variant="secondary" className="text-xs gap-1 bg-yellow-500/10 text-yellow-600">
                              <TrendingDown className="h-3 w-3" />
                              Downgrade
                            </Badge>
                          )}
                        </div>
                        <span className="font-bold text-lg text-primary">
                          {formatCurrency(item.plan.price)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Início</p>
                            <p className="font-medium">{formatDate(item.startDate)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Fim</p>
                            <p className="font-medium">{formatDate(item.endDate)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Limite</p>
                            <p className="font-medium">
                              {item.plan.messageLimit.toLocaleString("pt-BR")} msgs
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Enviadas</p>
                            <p className="font-medium">
                              {item.messagesSentDuringPeriod.toLocaleString("pt-BR")} msgs
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Barra de uso */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                          <span>Uso do período</span>
                          <span>
                            {Math.round((item.messagesSentDuringPeriod / item.plan.messageLimit) * 100)}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              (item.messagesSentDuringPeriod / item.plan.messageLimit) > 0.9
                                ? "bg-red-500"
                                : (item.messagesSentDuringPeriod / item.plan.messageLimit) > 0.7
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            }`}
                            style={{
                              width: `${Math.min((item.messagesSentDuringPeriod / item.plan.messageLimit) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Empty state */}
            {!isLoadingHistory && !historyError && planHistory.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <History className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Nenhum histórico encontrado</h3>
                <p className="text-sm text-muted-foreground">
                  Este cliente ainda não possui histórico de planos
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsHistoryDialogOpen(false)}
            >
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Criação de Usuário */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl">Novo Cliente</DialogTitle>
            <DialogDescription>
              Crie um novo cliente com acesso ao sistema
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {createError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <p className="ml-2">{createError}</p>
              </Alert>
            )}

            {/* Nome */}
            <div className="space-y-2">
              <Label htmlFor="createName" className="text-sm font-semibold">
                Nome Completo *
              </Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="createName"
                  placeholder="João Silva"
                  value={createFormData.name}
                  onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
                  className="pl-10"
                  disabled={isCreating}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="createEmail" className="text-sm font-semibold">
                E-mail *
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="createEmail"
                  type="email"
                  placeholder="joao@exemplo.com"
                  value={createFormData.email}
                  onChange={(e) => setCreateFormData({ ...createFormData, email: e.target.value })}
                  className="pl-10"
                  disabled={isCreating}
                />
              </div>
            </div>

            {/* Senha */}
            <div className="space-y-2">
              <Label htmlFor="createPassword" className="text-sm font-semibold">
                Senha *
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="createPassword"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={createFormData.password}
                  onChange={(e) => setCreateFormData({ ...createFormData, password: e.target.value })}
                  className="pl-10"
                  disabled={isCreating}
                />
              </div>
            </div>

            {/* Nome do Tenant */}
            <div className="space-y-2">
              <Label htmlFor="createTenantName" className="text-sm font-semibold">
                Nome da Empresa/Escritório *
              </Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="createTenantName"
                  placeholder="Empresa ABC Ltda"
                  value={createFormData.tenantName}
                  onChange={(e) => setCreateFormData({ ...createFormData, tenantName: e.target.value })}
                  className="pl-10"
                  disabled={isCreating}
                />
              </div>
            </div>

            {/* Seleção de Plano */}
            <div className="space-y-2">
              <Label htmlFor="createPlan" className="text-sm font-semibold">
                Plano (opcional)
              </Label>
              {isLoadingPlans ? (
                <div className="flex items-center gap-2 p-3 border rounded-md bg-muted">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">Carregando planos...</span>
                </div>
              ) : (
                <Select
                  value={selectedPlanId}
                  onValueChange={setSelectedPlanId}
                  disabled={isCreating}
                >
                  <SelectTrigger id="createPlan">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Selecione um plano (opcional)" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {availablePlans.length === 0 ? (
                      <div className="p-2 text-sm text-muted-foreground text-center">
                        Nenhum plano disponível
                      </div>
                    ) : (
                      availablePlans.map((plan) => (
                        <SelectItem key={plan.id} value={plan.id}>
                          <div className="flex items-center justify-between w-full">
                            <span>{plan.name}</span>
                            <span className="text-muted-foreground ml-2">
                              {new Intl.NumberFormat("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                              }).format(plan.price)}
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
              <p className="text-xs text-muted-foreground">
                Você pode associar um plano agora ou depois
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
              disabled={isCreating}
            >
              Cancelar
            </Button>
            <Button onClick={handleCreateUser} disabled={isCreating}>
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Criar Cliente
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
