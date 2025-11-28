/**
 * Componente de Gerenciamento de Usuários Internos
 *
 * Permite listar e gerenciar usuários internos (SALES e SYSTEM_ADM).
 * Utilizado apenas por SYSTEM_ADM.
 *
 * Funcionalidades:
 * - Listagem com paginação
 * - Busca por nome/email
 * - Alterar role (SALES <-> SYSTEM_ADM)
 *
 * @component
 */

"use client"

import { useState, useEffect, useCallback } from "react"
import { userService } from "@/lib/services"
import { httpClient } from "@/lib/api"
import type { User } from "@/lib/types"
import { toast } from "sonner"
import {
  Button,
  Input,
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
  Search,
  ChevronLeft,
  ChevronRight,
  Shield,
  Briefcase,
  Mail,
  UserCog,
} from "lucide-react"

export function InternalUsersManagement() {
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

  // Estados do dialog de alteração de role
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [newRole, setNewRole] = useState<"SALES" | "SYSTEM_ADM">("SALES")
  const [isUpdating, setIsUpdating] = useState(false)

  /**
   * Debounce da busca
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
      setCurrentPage(1)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm])

  /**
   * Carrega usuários internos (SALES e SYSTEM_ADM)
   */
  const loadUsers = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Faz uma chamada direta ao endpoint GET /users usando httpClient
      const allUsers = await httpClient.get<User[]>("/users", true)

      // Filtra apenas usuários internos (SALES e SYSTEM_ADM)
      let internalUsers = allUsers.filter(
        (user) => user.role === "SALES" || user.role === "SYSTEM_ADM"
      )

      // Aplica busca local se houver
      if (debouncedSearch) {
        const searchLower = debouncedSearch.toLowerCase()
        internalUsers = internalUsers.filter(
          (user) =>
            user.name.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower)
        )
      }

      // Ordena por nome
      internalUsers.sort((a, b) => a.name.localeCompare(b.name))

      // Aplica paginação local
      const startIndex = (currentPage - 1) * limit
      const endIndex = startIndex + limit
      const paginatedUsers = internalUsers.slice(startIndex, endIndex)

      setUsers(paginatedUsers)
      setTotal(internalUsers.length)
      setTotalPages(Math.ceil(internalUsers.length / limit))
    } catch (err: any) {
      console.error("Erro ao carregar usuários internos:", err)
      setError(err.message || "Erro ao carregar usuários internos")
      setUsers([])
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
   * Abre dialog de alteração de role
   */
  const handleRoleClick = (user: User) => {
    setSelectedUser(user)
    setNewRole(user.role === "SALES" ? "SYSTEM_ADM" : "SALES")
    setIsRoleDialogOpen(true)
  }

  /**
   * Altera a role do usuário
   */
  const handleUpdateRole = async () => {
    if (!selectedUser) return

    try {
      setIsUpdating(true)

      await userService.updateInternalRole(selectedUser.id, {
        role: newRole,
      })

      toast.success(
        `${selectedUser.name} agora é ${newRole === "SYSTEM_ADM" ? "Administrador" : "Vendedor"}`
      )

      // Fecha dialog e recarrega lista
      setIsRoleDialogOpen(false)
      await loadUsers()
    } catch (err: any) {
      console.error("Erro ao alterar role:", err)
      toast.error(err.message || "Erro ao alterar role do usuário")
    } finally {
      setIsUpdating(false)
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

  /**
   * Retorna badge de role
   */
  const getRoleBadge = (role: string) => {
    if (role === "SYSTEM_ADM") {
      return (
        <Badge variant="destructive" className="gap-1">
          <Shield className="h-3 w-3" />
          Administrador
        </Badge>
      )
    }
    return (
      <Badge variant="secondary" className="gap-1">
        <Briefcase className="h-3 w-3" />
        Vendedor
      </Badge>
    )
  }

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10">
              <UserCog className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <CardTitle className="text-2xl">Usuários Internos</CardTitle>
              <CardDescription>
                Gerencie administradores e vendedores
              </CardDescription>
            </div>
          </div>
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
                    <TableHead>Função</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          {user.email}
                        </div>
                      </TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>
                        <Badge variant={user.active ? "default" : "secondary"}>
                          {user.active ? "Ativo" : "Inativo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRoleClick(user)}
                        >
                          <UserCog className="h-4 w-4 mr-1" />
                          Alterar Função
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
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
            )}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && users && users.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <UserCog className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum usuário encontrado</h3>
            <p className="text-sm text-muted-foreground">
              {searchTerm
                ? "Tente ajustar sua busca"
                : "Ainda não há usuários internos cadastrados"}
            </p>
          </div>
        )}
      </CardContent>

      {/* Dialog de Alteração de Role */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl">Alterar Função</DialogTitle>
            <DialogDescription>
              Altere a função do usuário entre Vendedor e Administrador
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Informações do usuário */}
            <div className="p-4 rounded-lg border bg-muted/50">
              <p className="font-semibold">{selectedUser?.name}</p>
              <p className="text-sm text-muted-foreground">{selectedUser?.email}</p>
              <div className="mt-2">
                <span className="text-sm text-muted-foreground">Função atual: </span>
                {selectedUser && getRoleBadge(selectedUser.role)}
              </div>
            </div>

            {/* Seletor de nova role */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">Nova Função</label>
              <Select
                value={newRole}
                onValueChange={(value: "SALES" | "SYSTEM_ADM") => setNewRole(value)}
                disabled={isUpdating}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SALES">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4" />
                      <div>
                        <div className="font-medium">Vendedor</div>
                        <div className="text-xs text-muted-foreground">
                          Pode criar planos privados e gerenciar clientes
                        </div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="SYSTEM_ADM">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      <div>
                        <div className="font-medium">Administrador</div>
                        <div className="text-xs text-muted-foreground">
                          Acesso total ao sistema
                        </div>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Aviso */}
            <Alert className="border-yellow-500/20 bg-yellow-500/5">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <div className="ml-2 text-sm">
                <p className="font-semibold text-foreground">Atenção</p>
                <p className="text-muted-foreground text-xs mt-1">
                  {newRole === "SYSTEM_ADM"
                    ? "O usuário terá acesso total ao sistema, incluindo gerenciamento de outros usuários."
                    : "O usuário perderá acesso às funcionalidades administrativas e só poderá gerenciar clientes."}
                </p>
              </div>
            </Alert>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRoleDialogOpen(false)}
              disabled={isUpdating}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpdateRole}
              disabled={isUpdating || newRole === selectedUser?.role}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Alterando...
                </>
              ) : (
                "Confirmar Alteração"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
