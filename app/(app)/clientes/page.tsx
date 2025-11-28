/**
 * Página de Gestão de Clientes (Admin)
 *
 * Permite ao administrador e vendedor gerenciar usuários:
 * - Visualizar todos os usuários
 * - Criar novos usuários
 * - Editar usuários existentes
 * - Ativar/desativar usuários (não há exclusão física)
 *
 * PERMISSÕES:
 * - Acesso para SYSTEM_ADM e SALES
 * - USER NÃO tem acesso a esta página
 *
 * @page
 */

"use client"

import { useEffect, useState } from "react"
import { userService } from "@/lib/services"
import type { User, CreateUserData } from "@/lib/types"
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Badge,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Alert,
  Checkbox,
} from "@/components/ui"
import {
  Plus,
  Edit,
  Trash2,
  Power,
  PowerOff,
  Loader2,
  AlertCircle,
  Check,
  X,
  Users,
  Mail,
  Building2,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
} from "lucide-react"
import { ProtectedRoute } from "@/components/auth"

function ClientesPageContent() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [includeInactive, setIncludeInactive] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState<"ALL" | "USER" | "SYSTEM_ADM" | "SALES">("ALL")
  const [tenantFilter, setTenantFilter] = useState<"ALL" | "WITH_TENANT" | "WITHOUT_TENANT">("ALL")
  const [sortBy, setSortBy] = useState<"name" | "email" | "createdAt">("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  // Edit state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Form state
  const [formData, setFormData] = useState<CreateUserData>({
    name: "",
    email: "",
    password: "",
    role: "USER",
    tenantName: "",
  })

  /**
   * Carrega todos os usuários
   */
  const loadUsers = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Busca todos os usuários sem filtros (a API não está filtrando corretamente)
      // Os filtros serão aplicados no client-side
      const response = await userService.listUsers({})

      // A API pode retornar um Array diretamente ou um objeto com users
      let allUsers: User[] = []
      if (Array.isArray(response)) {
        allUsers = response
      } else {
        allUsers = response?.users || []
      }

      // Aplica todos os filtros no client-side
      let filteredUsers = [...allUsers]

      // Filtro por busca de texto (nome ou email)
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase()
        filteredUsers = filteredUsers.filter(user =>
          user.name.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower)
        )
      }

      // Filtro por role
      if (roleFilter !== "ALL") {
        filteredUsers = filteredUsers.filter(user => user.role === roleFilter)
      }

      // Filtro por status ativo/inativo
      if (!includeInactive) {
        filteredUsers = filteredUsers.filter(user => user.active === true)
      }

      // Filtro por tenant
      if (tenantFilter === "WITH_TENANT") {
        filteredUsers = filteredUsers.filter(user => user.tenantId !== null)
      } else if (tenantFilter === "WITHOUT_TENANT") {
        filteredUsers = filteredUsers.filter(user => user.tenantId === null)
      }

      // Ordenação
      filteredUsers.sort((a, b) => {
        let comparison = 0

        if (sortBy === "name") {
          comparison = a.name.localeCompare(b.name)
        } else if (sortBy === "email") {
          comparison = a.email.localeCompare(b.email)
        } else if (sortBy === "createdAt") {
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        }

        return sortOrder === "asc" ? comparison : -comparison
      })

      setUsers(filteredUsers)
    } catch (err: any) {
      console.error("Erro ao carregar usuários:", err)

      // Mensagem de erro mais específica
      if (err?.statusCode === 401) {
        setError("Sessão expirada. Por favor, faça login novamente.")
      } else if (err?.statusCode === 403) {
        setError("Você não tem permissão para acessar esta página.")
      } else {
        setError(err?.message || "Não foi possível carregar os usuários.")
      }

      setUsers([]) // Garante que users seja sempre um array
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [includeInactive, searchTerm, roleFilter, tenantFilter, sortBy, sortOrder])

  /**
   * Cria um novo usuário
   */
  const handleCreateUser = async () => {
    try {
      setIsCreating(true)
      setError(null)
      await userService.createUser(formData)
      setIsDialogOpen(false)
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "USER",
        tenantName: "",
      })
      await loadUsers()
    } catch (err: any) {
      console.error("Erro ao criar usuário:", err)
      setError(err.message || "Erro ao criar usuário.")
    } finally {
      setIsCreating(false)
    }
  }

  /**
   * Abre o dialog de edição com os dados do usuário
   */
  const handleOpenEditDialog = (user: User) => {
    setEditingUser(user)
    setIsEditDialogOpen(true)
    setError(null)
  }

  /**
   * Atualiza um usuário existente
   */
  const handleUpdateUser = async () => {
    if (!editingUser) return

    try {
      setIsUpdating(true)
      setError(null)

      // Monta o objeto com apenas os campos que podem ter sido alterados
      const updateData: any = {
        name: editingUser.name,
        active: editingUser.active,
      }

      // Adiciona tenantName se fornecido
      if (editingUser.tenantName) {
        updateData.tenantName = editingUser.tenantName
      }

      await userService.updateClientUser(editingUser.id, updateData)
      setIsEditDialogOpen(false)
      setEditingUser(null)
      await loadUsers()
    } catch (err: any) {
      console.error("Erro ao atualizar usuário:", err)
      setError(err.message || "Erro ao atualizar usuário.")
    } finally {
      setIsUpdating(false)
    }
  }

  /**
   * Ativa um usuário
   */
  const handleActivateUser = async (id: string) => {
    try {
      await userService.activateUser(id)
      await loadUsers()
    } catch (err) {
      console.error("Erro ao ativar usuário:", err)
    }
  }

  /**
   * Desativa um usuário (soft delete)
   */
  const handleDeactivateUser = async (id: string) => {
    try {
      await userService.deactivateUser(id)
      await loadUsers()
    } catch (err) {
      console.error("Erro ao desativar usuário:", err)
    }
  }

  /**
   * Formata a data
   */
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR")
  }

  /**
   * Traduz a role
   */
  const getRoleLabel = (role: string) => {
    const labels = {
      USER: "Cliente",
      SALES: "Vendedor",
      SYSTEM_ADM: "Administrador",
    }
    return labels[role as keyof typeof labels] || role
  }

  /**
   * Retorna a variante do badge baseada na role
   */
  const getRoleBadgeVariant = (role: string): "default" | "secondary" | "destructive" | "outline" => {
    const variants = {
      USER: "default" as const,
      SALES: "secondary" as const,
      SYSTEM_ADM: "destructive" as const,
    }
    return variants[role as keyof typeof variants] || "outline"
  }

  /**
   * Limpa todos os filtros
   */
  const clearAllFilters = () => {
    setSearchTerm("")
    setRoleFilter("ALL")
    setTenantFilter("ALL")
    setSortBy("createdAt")
    setSortOrder("desc")
    setIncludeInactive(true)
  }

  /**
   * Verifica se há filtros ativos
   */
  const hasActiveFilters =
    searchTerm !== "" ||
    roleFilter !== "ALL" ||
    tenantFilter !== "ALL" ||
    sortBy !== "createdAt" ||
    sortOrder !== "desc" ||
    !includeInactive

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10">
              <Users className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Gestão de Usuários</h1>
              <p className="text-muted-foreground mt-1">
                Gerencie clientes, vendedores e administradores
              </p>
            </div>
          </div>
        </div>

        {/* Botão criar novo usuário */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Criar Novo Cliente</DialogTitle>
              <DialogDescription>
                Preencha os dados do novo cliente. Um email de boas-vindas será enviado.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <p className="ml-2">{error}</p>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: João Silva"
                  className="placeholder:text-gray-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-mail *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="joao@exemplo.com"
                  className="placeholder:text-gray-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Mínimo 6 caracteres"
                  className="placeholder:text-gray-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tenantName">Nome do Escritório/Empresa</Label>
                <Input
                  id="tenantName"
                  value={formData.tenantName}
                  onChange={(e) => setFormData({ ...formData, tenantName: e.target.value })}
                  placeholder="Ex: Escritório Silva & Associados"
                  className="placeholder:text-gray-400"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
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
                  "Criar Cliente"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog de Edição */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Editar Cliente</DialogTitle>
              <DialogDescription>
                Altere os dados do cliente. Você pode modificar apenas os campos desejados.
              </DialogDescription>
            </DialogHeader>

            {editingUser && (
              <div className="space-y-4 py-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <p className="ml-2">{error}</p>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="edit-name">Nome Completo *</Label>
                  <Input
                    id="edit-name"
                    value={editingUser.name}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, name: e.target.value })
                    }
                    placeholder="Ex: João Silva"
                    className="placeholder:text-gray-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-email">E-mail</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editingUser.email}
                    disabled
                    className="bg-muted cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground">
                    O e-mail não pode ser alterado.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-tenantName">Nome do Escritório/Empresa</Label>
                  <Input
                    id="edit-tenantName"
                    value={editingUser.tenantName || ""}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, tenantName: e.target.value })
                    }
                    placeholder="Ex: Escritório Silva & Associados"
                    className="placeholder:text-gray-400"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-active"
                    checked={editingUser.active}
                    onCheckedChange={(checked) =>
                      setEditingUser({ ...editingUser, active: checked as boolean })
                    }
                  />
                  <label
                    htmlFor="edit-active"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Usuário ativo
                  </label>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false)
                  setEditingUser(null)
                }}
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
      </div>

      {/* Filtros */}
      <div className="space-y-4">
        <div className="flex items-start gap-4 flex-wrap">
          {/* Busca */}
          <div className="flex-1 min-w-[250px] max-w-md">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {/* Filtros em linha */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Filtro por Perfil */}
            <Select value={roleFilter} onValueChange={(value: any) => setRoleFilter(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Perfil" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos os perfis</SelectItem>
                <SelectItem value="USER">Cliente</SelectItem>
                <SelectItem value="SALES">Vendedor</SelectItem>
                <SelectItem value="SYSTEM_ADM">Administrador</SelectItem>
              </SelectContent>
            </Select>

            {/* Filtro por Tenant */}
            <Select value={tenantFilter} onValueChange={(value: any) => setTenantFilter(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tenant" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos</SelectItem>
                <SelectItem value="WITH_TENANT">Com Tenant</SelectItem>
                <SelectItem value="WITHOUT_TENANT">Sem Tenant</SelectItem>
              </SelectContent>
            </Select>

            {/* Ordenar por */}
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Data de criação</SelectItem>
                <SelectItem value="name">Nome</SelectItem>
                <SelectItem value="email">Email</SelectItem>
              </SelectContent>
            </Select>

            {/* Ordem */}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              title={sortOrder === "asc" ? "Ordem crescente" : "Ordem decrescente"}
            >
              {sortOrder === "asc" ? (
                <ArrowUp className="h-4 w-4" />
              ) : (
                <ArrowDown className="h-4 w-4" />
              )}
            </Button>

            {/* Incluir inativos */}
            <div className="flex items-center space-x-2 pl-2 border-l">
              <Checkbox
                id="includeInactive"
                checked={includeInactive}
                onCheckedChange={(checked) => setIncludeInactive(checked as boolean)}
              />
              <label
                htmlFor="includeInactive"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Incluir inativos
              </label>
            </div>
          </div>
        </div>

        {/* Contador de resultados e filtros ativos */}
        {!isLoading && !error && (
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
              <span className="font-medium text-foreground">
                {users.length} {users.length === 1 ? 'usuário' : 'usuários'}
              </span>
              {roleFilter !== "ALL" && (
                <Badge variant="outline" className="text-xs">
                  {getRoleLabel(roleFilter)}
                </Badge>
              )}
              {tenantFilter !== "ALL" && (
                <Badge variant="outline" className="text-xs">
                  {tenantFilter === "WITH_TENANT" ? "Com Tenant" : "Sem Tenant"}
                </Badge>
              )}
              {searchTerm && (
                <Badge variant="outline" className="text-xs">
                  Busca: "{searchTerm}"
                </Badge>
              )}
              {!includeInactive && (
                <Badge variant="outline" className="text-xs">
                  Apenas ativos
                </Badge>
              )}
            </div>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="text-xs h-7"
              >
                <X className="h-3 w-3 mr-1" />
                Limpar filtros
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Carregando usuários...</p>
        </div>
      )}

      {/* Error */}
      {error && !isLoading && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <p className="ml-2">{error}</p>
        </Alert>
      )}

      {/* Lista de Usuários */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <Card key={user.id} className={!user.active ? "opacity-60" : ""}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="flex items-center gap-2">
                        {user.name}
                        {user.active ? (
                          <span title="Ativo">
                            <Check className="h-4 w-4 text-green-600" />
                          </span>
                        ) : (
                          <span title="Inativo">
                            <X className="h-4 w-4 text-red-600" />
                          </span>
                        )}
                      </CardTitle>
                      <Badge variant={getRoleBadgeVariant(user.role)} className="text-xs">
                        {getRoleLabel(user.role)}
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-2 text-sm">
                  {user.tenantName && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      <span>{user.tenantName}</span>
                    </div>
                  )}
                  <div className="mt-4 text-xs text-muted-foreground space-y-1">
                    <p>Criado: {formatDate(user.createdAt)}</p>
                    {user.tenantId && <p>Tenant ID: {user.tenantId}</p>}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenEditDialog(user)}
                  className="flex-1"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Editar
                </Button>
                {user.active ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeactivateUser(user.id)}
                    className="flex-1"
                  >
                    <PowerOff className="h-4 w-4 mr-1" />
                    Desativar
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleActivateUser(user.id)}
                    className="flex-1"
                  >
                    <Power className="h-4 w-4 mr-1" />
                    Ativar
                  </Button>
                )}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeactivateUser(user.id)}
                  className="flex-1"
                  disabled={!user.active}
                  title={user.active ? "Deletar (desativar)" : "Usuário já está inativo"}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Deletar
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && users.length === 0 && (
        <div className="text-center py-20">
          <Users className="mx-auto h-16 w-16 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Nenhum usuário encontrado
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            {searchTerm
              ? "Tente ajustar os filtros de busca."
              : "Crie o primeiro cliente para começar!"}
          </p>
        </div>
      )}
    </div>
  )
}

export default function ClientesPage() {
  return (
    <ProtectedRoute subject="Users" action="view" redirectTo="/dashboard">
      <ClientesPageContent />
    </ProtectedRoute>
  )
}
