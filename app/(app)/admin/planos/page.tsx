/**
 * Página de Gestão de Planos (Admin)
 *
 * Permite ao administrador gerenciar todos os planos do sistema:
 * - Visualizar todos os planos (públicos e privados, ativos e inativos)
 * - Criar novos planos
 * - Editar planos existentes
 * - Ativar/desativar planos
 * - Deletar planos
 *
 * PERMISSÕES:
 * - Acesso APENAS para SYSTEM_ADM
 * - SALES (vendedor) NÃO tem acesso a esta página
 * - USER NÃO tem acesso a esta página
 *
 * @page
 */

"use client"

import { useEffect, useState } from "react"
import { planService } from "@/lib/services"
import type { Plan, CreatePlanData } from "@/lib/types"
import { PlanType } from "@/lib/types/plan.types"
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
  Eye,
  EyeOff,
} from "lucide-react"
import { ProtectedRoute } from "@/components/auth"

function AdminPlansPageContent() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [includeInactive, setIncludeInactive] = useState(true)

  // Edit state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Form state
  const [formData, setFormData] = useState<CreatePlanData>({
    name: "",
    messageLimit: 1000,
    price: 4990, // Valor em centavos (49.90 reais)
    planType: PlanType.CUSTOM,
    isActive: true,
    isPublic: true,
  })

  // Estado separado para o valor em reais (para inputs)
  const [priceInReais, setPriceInReais] = useState<string>("49.90")
  const [editPriceInReais, setEditPriceInReais] = useState<string>("")

  /**
   * Carrega todos os planos
   */
  const loadPlans = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const allPlans = await planService.listAllPlans(includeInactive)
      setPlans(allPlans)
    } catch (err) {
      console.error("Erro ao carregar planos:", err)
      setError("Não foi possível carregar os planos.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadPlans()
  }, [includeInactive])

  /**
   * Cria um novo plano
   */
  const handleCreatePlan = async () => {
    try {
      setIsCreating(true)
      setError(null)

      // Converte o preço de reais para centavos
      const priceInCents = Math.round(parseFloat(priceInReais) * 100)

      // Remove isPublic do formData pois é deprecated
      // A visibilidade é definida automaticamente pelo planType
      const { isPublic, ...createData } = formData
      const dataToSend = {
        ...createData,
        price: priceInCents
      }
      await planService.createPlan(dataToSend)

      setIsDialogOpen(false)
      setFormData({
        name: "",
        messageLimit: 1000,
        price: 4990, // Valor em centavos (49.90 reais)
        planType: PlanType.CUSTOM,
        isActive: true,
        isPublic: true,
      })
      setPriceInReais("49.90")
      await loadPlans()
    } catch (err: any) {
      console.error("Erro ao criar plano:", err)
      setError(err.message || "Erro ao criar plano.")
    } finally {
      setIsCreating(false)
    }
  }

  /**
   * Abre o dialog de edição com os dados do plano
   */
  const handleOpenEditDialog = (plan: Plan) => {
    setEditingPlan(plan)
    // Converte o preço de centavos para reais para exibir no input
    setEditPriceInReais((plan.price / 100).toFixed(2))
    setIsEditDialogOpen(true)
    setError(null)
  }

  /**
   * Atualiza um plano existente
   */
  const handleUpdatePlan = async () => {
    if (!editingPlan) return

    try {
      setIsUpdating(true)
      setError(null)

      // Converte o preço de reais para centavos
      const priceInCents = Math.round(parseFloat(editPriceInReais) * 100)

      // Monta o objeto com apenas os campos que podem ser alterados
      // Nota: isPublic é deprecated e será ignorado pela API
      // A visibilidade é definida automaticamente pelo planType
      const updateData: any = {
        name: editingPlan.name,
        messageLimit: editingPlan.messageLimit,
        price: priceInCents,
        planType: editingPlan.planType,
        isActive: editingPlan.isActive,
      }

      await planService.updatePlan(editingPlan.id, updateData)
      setIsEditDialogOpen(false)
      setEditingPlan(null)
      setEditPriceInReais("")
      await loadPlans()
    } catch (err: any) {
      console.error("Erro ao atualizar plano:", err)
      setError(err.message || "Erro ao atualizar plano.")
    } finally {
      setIsUpdating(false)
    }
  }

  /**
   * Ativa um plano
   */
  const handleActivatePlan = async (id: string) => {
    try {
      await planService.activatePlan(id)
      await loadPlans()
    } catch (err) {
      console.error("Erro ao ativar plano:", err)
    }
  }

  /**
   * Desativa um plano
   */
  const handleDeactivatePlan = async (id: string) => {
    try {
      await planService.deactivatePlan(id)
      await loadPlans()
    } catch (err) {
      console.error("Erro ao desativar plano:", err)
    }
  }

  /**
   * Deleta um plano
   */
  const handleDeletePlan = async (id: string) => {
    if (!confirm("Tem certeza que deseja deletar este plano?")) {
      return
    }

    try {
      await planService.deletePlan(id)
      await loadPlans()
    } catch (err: any) {
      console.error("Erro ao deletar plano:", err)
      alert(err.message || "Erro ao deletar plano. Pode haver tenants associados.")
    }
  }

  /**
   * Formata o preço para exibição
   * Converte de centavos para reais (divide por 100)
   */
  const formatPrice = (priceInCents: number) => {
    const priceInReais = priceInCents / 100
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(priceInReais)
  }

  /**
   * Traduz o tipo de plano
   */
  const getPlanTypeLabel = (planType: PlanType) => {
    const labels = {
      [PlanType.SMALL]: "Pequeno",
      [PlanType.MEDIUM]: "Médio",
      [PlanType.LARGE]: "Grande",
      [PlanType.CUSTOM]: "Personalizado",
    }
    return labels[planType] || planType
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestão de Planos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie todos os planos do sistema
          </p>
        </div>

        {/* Botão criar novo plano */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Plano
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Criar Novo Plano</DialogTitle>
              <DialogDescription>
                Preencha os dados do novo plano. Planos públicos aparecem na home.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <p className="ml-2">{error}</p>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold">
                  Nome do Plano *
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Plano Premium, Plano Empresarial..."
                  className="h-11"
                  maxLength={50}
                />
                <p className="text-xs text-muted-foreground">
                  Nome que será exibido para os clientes
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="messageLimit" className="text-sm font-semibold">
                    Mensagens/Mês *
                  </Label>
                  <Input
                    id="messageLimit"
                    type="number"
                    min="1"
                    value={formData.messageLimit}
                    onChange={(e) =>
                      setFormData({ ...formData, messageLimit: parseInt(e.target.value) || 0 })
                    }
                    placeholder="1000"
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">
                    Limite mensal de envios
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price" className="text-sm font-semibold">
                    Preço Mensal (R$) *
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      R$
                    </span>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={priceInReais}
                      onChange={(e) => setPriceInReais(e.target.value)}
                      placeholder="49.90"
                      className="h-11 pl-10"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Valor em reais
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="planType" className="text-sm font-semibold">
                  Tipo do Plano *
                </Label>
                <Select
                  value={formData.planType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, planType: value as PlanType })
                  }
                >
                  <SelectTrigger className="w-full h-11">
                    <SelectValue placeholder="Selecione o tipo do plano" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PlanType.SMALL}>
                      <div className="flex items-center gap-2">
                        <span className="text-green-600">●</span>
                        <span>Pequeno (Small)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value={PlanType.MEDIUM}>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-600">●</span>
                        <span>Médio (Medium)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value={PlanType.LARGE}>
                      <div className="flex items-center gap-2">
                        <span className="text-purple-600">●</span>
                        <span>Grande (Large)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value={PlanType.CUSTOM}>
                      <div className="flex items-center gap-2">
                        <span className="text-orange-600">●</span>
                        <span>Personalizado (Custom)</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Alert className="mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <div className="ml-2 text-xs">
                    {formData.planType === PlanType.SMALL && (
                      <p><strong>Pequeno:</strong> Ideal para escritórios com baixo volume</p>
                    )}
                    {formData.planType === PlanType.MEDIUM && (
                      <p><strong>Médio:</strong> Recomendado para volume moderado</p>
                    )}
                    {formData.planType === PlanType.LARGE && (
                      <p><strong>Grande:</strong> Para alto volume de atendimentos</p>
                    )}
                    {formData.planType === PlanType.CUSTOM && (
                      <p><strong>Personalizado:</strong> Plano customizado para necessidades específicas</p>
                    )}
                  </div>
                </Alert>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isPublic"
                    checked={formData.isPublic}
                    disabled
                  />
                  <label
                    htmlFor="isPublic"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Plano público (visível na home)
                  </label>
                </div>
                <p className="text-xs text-muted-foreground ml-6">
                  A visibilidade é definida automaticamente pelo tipo de plano
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isActive: checked as boolean })
                  }
                />
                <label
                  htmlFor="isActive"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Plano ativo
                </label>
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
              <Button onClick={handleCreatePlan} disabled={isCreating}>
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  "Criar Plano"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog de Edição */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Editar Plano</DialogTitle>
              <DialogDescription>
                Altere os dados do plano. Você pode modificar apenas os campos desejados.
              </DialogDescription>
            </DialogHeader>

            {editingPlan && (
              <div className="space-y-5 py-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <p className="ml-2">{error}</p>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="edit-name" className="text-sm font-semibold">
                    Nome do Plano *
                  </Label>
                  <Input
                    id="edit-name"
                    value={editingPlan.name}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, name: e.target.value })
                    }
                    placeholder="Ex: Plano Premium, Plano Empresarial..."
                    className="h-11"
                    maxLength={50}
                  />
                  <p className="text-xs text-muted-foreground">
                    Nome que será exibido para os clientes
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-messageLimit" className="text-sm font-semibold">
                      Mensagens/Mês *
                    </Label>
                    <Input
                      id="edit-messageLimit"
                      type="number"
                      min="1"
                      value={editingPlan.messageLimit}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          messageLimit: parseInt(e.target.value) || 0,
                        })
                      }
                      placeholder="1000"
                      className="h-11"
                    />
                    <p className="text-xs text-muted-foreground">
                      Limite mensal de envios
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-price" className="text-sm font-semibold">
                      Preço Mensal (R$) *
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        R$
                      </span>
                      <Input
                        id="edit-price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={editPriceInReais}
                        onChange={(e) => setEditPriceInReais(e.target.value)}
                        placeholder="49.90"
                        className="h-11 pl-10"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Valor em reais
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-planType" className="text-sm font-semibold">
                    Tipo do Plano *
                  </Label>
                  <Select
                    value={editingPlan.planType}
                    onValueChange={(value) =>
                      setEditingPlan({ ...editingPlan, planType: value as PlanType })
                    }
                  >
                    <SelectTrigger className="w-full h-11">
                      <SelectValue placeholder="Selecione o tipo do plano" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PlanType.SMALL}>
                        <div className="flex items-center gap-2">
                          <span className="text-green-600">●</span>
                          <span>Pequeno (Small)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value={PlanType.MEDIUM}>
                        <div className="flex items-center gap-2">
                          <span className="text-blue-600">●</span>
                          <span>Médio (Medium)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value={PlanType.LARGE}>
                        <div className="flex items-center gap-2">
                          <span className="text-purple-600">●</span>
                          <span>Grande (Large)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value={PlanType.CUSTOM}>
                        <div className="flex items-center gap-2">
                          <span className="text-orange-600">●</span>
                          <span>Personalizado (Custom)</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <Alert className="mt-2">
                    <AlertCircle className="h-4 w-4" />
                    <div className="ml-2 text-xs">
                      {editingPlan.planType === PlanType.SMALL && (
                        <p><strong>Pequeno:</strong> Ideal para escritórios com baixo volume</p>
                      )}
                      {editingPlan.planType === PlanType.MEDIUM && (
                        <p><strong>Médio:</strong> Recomendado para volume moderado</p>
                      )}
                      {editingPlan.planType === PlanType.LARGE && (
                        <p><strong>Grande:</strong> Para alto volume de atendimentos</p>
                      )}
                      {editingPlan.planType === PlanType.CUSTOM && (
                        <p><strong>Personalizado:</strong> Plano customizado para necessidades específicas</p>
                      )}
                    </div>
                  </Alert>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="edit-isPublic"
                      checked={editingPlan.isPublic}
                      disabled
                    />
                    <label
                      htmlFor="edit-isPublic"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Plano público (visível na home)
                    </label>
                  </div>
                  <p className="text-xs text-muted-foreground ml-6">
                    A visibilidade é definida automaticamente pelo tipo de plano
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="edit-isActive"
                    checked={editingPlan.isActive}
                    onCheckedChange={(checked) =>
                      setEditingPlan({ ...editingPlan, isActive: checked as boolean })
                    }
                  />
                  <label
                    htmlFor="edit-isActive"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Plano ativo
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
                  setEditingPlan(null)
                }}
                disabled={isUpdating}
              >
                Cancelar
              </Button>
              <Button onClick={handleUpdatePlan} disabled={isUpdating}>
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
      <div className="flex items-center gap-4">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="includeInactive"
            checked={includeInactive}
            onCheckedChange={(checked) => setIncludeInactive(checked as boolean)}
          />
          <label
            htmlFor="includeInactive"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Incluir planos inativos
          </label>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Carregando planos...</p>
        </div>
      )}

      {/* Error */}
      {error && !isLoading && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <p className="ml-2">{error}</p>
        </Alert>
      )}

      {/* Lista de Planos */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card key={plan.id} className={!plan.isActive ? "opacity-60" : ""}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>
                      {plan.messageLimit.toLocaleString("pt-BR")} mensagens/mês
                    </CardDescription>
                  </div>
                  <div className="flex gap-1">
                    {plan.isPublic ? (
                      <div title="Público">
                        <Eye className="h-4 w-4 text-green-600" />
                      </div>
                    ) : (
                      <div title="Privado">
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      </div>
                    )}
                    {plan.isActive ? (
                      <div title="Ativo">
                        <Check className="h-4 w-4 text-green-600" />
                      </div>
                    ) : (
                      <div title="Inativo">
                        <X className="h-4 w-4 text-red-600" />
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {formatPrice(plan.price)}
                  <span className="text-sm font-normal text-muted-foreground">/mês</span>
                </div>
                <div className="mt-4 text-xs text-muted-foreground space-y-1">
                  <p>Tipo: {getPlanTypeLabel(plan.planType)}</p>
                  <p>ID: {plan.id}</p>
                  <p>Criado: {new Date(plan.createdAt).toLocaleDateString("pt-BR")}</p>
                </div>
              </CardContent>

              <CardFooter className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenEditDialog(plan)}
                  className="flex-1"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Editar
                </Button>
                {plan.isActive ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeactivatePlan(plan.id)}
                    className="flex-1"
                  >
                    <PowerOff className="h-4 w-4 mr-1" />
                    Desativar
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleActivatePlan(plan.id)}
                    className="flex-1"
                  >
                    <Power className="h-4 w-4 mr-1" />
                    Ativar
                  </Button>
                )}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeletePlan(plan.id)}
                  className="flex-1"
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
      {!isLoading && !error && plans.length === 0 && (
        <div className="text-center py-20">
          <p className="text-lg text-muted-foreground">
            Nenhum plano encontrado. Crie o primeiro plano!
          </p>
        </div>
      )}
    </div>
  )
}

export default function AdminPlansPage() {
  return (
    <ProtectedRoute subject="AdminPlans" action="view" redirectTo="/dashboard">
      <AdminPlansPageContent />
    </ProtectedRoute>
  )
}
