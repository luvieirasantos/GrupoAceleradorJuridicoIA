/**
 * Página de Vendedor - Negociação de Planos
 *
 * Tela para vendedores negociarem planos personalizados com clientes.
 * Permite ajustar valores e ver o preço atualizar em tempo real.
 *
 * Funcionalidades:
 * - Tabela com planos base do banco de dados (primeira linha)
 * - Linhas de negociação com campos editáveis
 * - Cálculo dinâmico de preço baseado em:
 *   - Quantidade de mensagens/mês
 *   - Quantidade de chips/números
 *   - Recursos habilitados (áudio, etc.)
 * - Botão "Montar Plano" para finalizar negociação
 * - Fluxo de configuração final (nome da IA, prompt, etc.)
 *
 * Lógica de Precificação:
 * - Preço base por mensagem: R$ 0,10
 * - Preço base por chip: R$ 50,00/mês
 * - Desconto progressivo por volume
 * - Áudio: +R$ 20,00/mês
 *
 * PERMISSÕES:
 * - Acesso para SALES (vendedor) - pode criar APENAS planos PRIVADOS
 * - Acesso para SYSTEM_ADM - pode criar planos públicos e privados
 * - USER NÃO tem acesso a esta página
 *
 * @page
 */

"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { planService } from "@/lib/services"
import { PlanType } from "@/lib/types/plan.types"
import { ProtectedRoute } from "@/components/auth"
import { UsersManagement } from "@/components/admin"
import {
  Plus,
  Trash2,
  Check,
  DollarSign,
  MessageSquare,
  Smartphone,
  Volume2,
  Calculator,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Switch,
  Checkbox,
  Badge,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui"

/**
 * Interface para plano base do BD
 */
interface BasePlan {
  id: string
  name: string
  messagesPerMonth: number
  chips: number
  audioEnabled: boolean
}

/**
 * Interface para plano negociado
 */
interface NegotiatedPlan {
  id: string
  name: string
  messagesPerMonth: number
  chips: number
  audioEnabled: boolean
  calculatedPrice: number
}

/**
 * Lista de áreas de atuação disponíveis
 */
const AREAS_ATUACAO = [
  "Direito Civil",
  "Direito Penal",
  "Direito do Trabalho",
  "Direito Tributário",
  "Direito Empresarial",
  "Direito da Família",
  "Direito do Consumidor",
  "Direito Imobiliário",
  "Direito Previdenciário",
  "Direito Ambiental",
]

/**
 * Constantes de precificação
 */
const PRICING = {
  baseMessagePrice: 0.10, // R$ 0,10 por mensagem
  baseChipPrice: 50.00, // R$ 50,00 por chip/mês
  audioAddon: 20.00, // R$ 20,00 adicional por áudio
  // Descontos progressivos
  volumeDiscounts: [
    { minMessages: 10000, discount: 0.20 }, // 20% desconto acima de 10k
    { minMessages: 5000, discount: 0.15 }, // 15% desconto acima de 5k
    { minMessages: 2000, discount: 0.10 }, // 10% desconto acima de 2k
  ]
}

/**
 * Planos base disponíveis
 */
const BASE_PLANS: BasePlan[] = [
  {
    id: "base-1",
    name: "Plano Básico",
    messagesPerMonth: 1000,
    chips: 1,
    audioEnabled: false,
  },
  {
    id: "base-2",
    name: "Plano Profissional",
    messagesPerMonth: 5000,
    chips: 3,
    audioEnabled: true,
  },
  {
    id: "base-3",
    name: "Plano Enterprise",
    messagesPerMonth: 15000,
    chips: 10,
    audioEnabled: true,
  },
]

function VendedorPageContent() {
  const router = useRouter()

  /**
   * Estados
   */
  const [selectedBasePlanId, setSelectedBasePlanId] = useState<string>(BASE_PLANS[0].id)
  const [negotiationPlans, setNegotiationPlans] = useState<NegotiatedPlan[]>([])
  const [showConfigDialog, setShowConfigDialog] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<NegotiatedPlan | null>(null)

  /**
   * Estados do formulário de configuração final
   */
  const [aiName, setAiName] = useState("")
  const [officeName, setOfficeName] = useState("")
  const [practiceAreas, setPracticeAreas] = useState<string[]>([])

  /**
   * Inicializa com uma linha de negociação baseada no primeiro plano base
   */
  useEffect(() => {
    const basePlan = BASE_PLANS[0]
    const initialPlan: NegotiatedPlan = {
      id: `neg-${Date.now()}`,
      name: "Plano Personalizado",
      messagesPerMonth: basePlan.messagesPerMonth,
      chips: basePlan.chips,
      audioEnabled: basePlan.audioEnabled,
      calculatedPrice: calculatePrice(
        basePlan.messagesPerMonth,
        basePlan.chips,
        basePlan.audioEnabled
      ),
    }
    setNegotiationPlans([initialPlan])
  }, [])

  /**
   * Obtém o plano base selecionado
   */
  const getSelectedBasePlan = (): BasePlan => {
    return BASE_PLANS.find((p) => p.id === selectedBasePlanId) || BASE_PLANS[0]
  }

  /**
   * Muda o plano base e atualiza todas as linhas de negociação
   */
  const handleBasePlanChange = (basePlanId: string) => {
    const basePlan = BASE_PLANS.find((p) => p.id === basePlanId)
    if (basePlan) {
      setSelectedBasePlanId(basePlanId)
      // Atualiza todas as linhas existentes com os valores do novo plano base
      setNegotiationPlans((plans) =>
        plans.map((plan) => ({
          ...plan,
          messagesPerMonth: basePlan.messagesPerMonth,
          chips: basePlan.chips,
          audioEnabled: basePlan.audioEnabled,
          calculatedPrice: calculatePrice(
            basePlan.messagesPerMonth,
            basePlan.chips,
            basePlan.audioEnabled
          ),
        }))
      )
    }
  }

  /**
   * Adiciona uma nova linha de negociação baseada no plano base atual
   */
  const addNegotiationRow = () => {
    const basePlan = getSelectedBasePlan()
    const newPlan: NegotiatedPlan = {
      id: `neg-${Date.now()}`,
      name: "Plano Personalizado",
      messagesPerMonth: basePlan.messagesPerMonth,
      chips: basePlan.chips,
      audioEnabled: basePlan.audioEnabled,
      calculatedPrice: calculatePrice(
        basePlan.messagesPerMonth,
        basePlan.chips,
        basePlan.audioEnabled
      ),
    }
    setNegotiationPlans([...negotiationPlans, newPlan])
  }

  /**
   * Remove uma linha de negociação
   */
  const removePlan = (id: string) => {
    setNegotiationPlans(negotiationPlans.filter((plan) => plan.id !== id))
  }

  /**
   * Calcula o preço baseado nos parâmetros
   */
  const calculatePrice = (
    messages: number,
    chips: number,
    audio: boolean
  ): number => {
    // Preço base das mensagens
    let messagePrice = messages * PRICING.baseMessagePrice

    // Aplica desconto por volume
    for (const discount of PRICING.volumeDiscounts) {
      if (messages >= discount.minMessages) {
        messagePrice *= (1 - discount.discount)
        break
      }
    }

    // Preço dos chips
    const chipPrice = chips * PRICING.baseChipPrice

    // Adicional de áudio
    const audioPrice = audio ? PRICING.audioAddon : 0

    // Total
    const total = messagePrice + chipPrice + audioPrice

    return Math.round(total * 100) / 100 // Arredonda para 2 casas decimais
  }

  /**
   * Atualiza um campo do plano de negociação
   */
  const updatePlan = (
    id: string,
    field: keyof NegotiatedPlan,
    value: any
  ) => {
    setNegotiationPlans(
      negotiationPlans.map((plan) => {
        if (plan.id === id) {
          const updated = { ...plan, [field]: value }

          // Recalcula o preço se for campo relevante
          if (
            field === "messagesPerMonth" ||
            field === "chips" ||
            field === "audioEnabled"
          ) {
            updated.calculatedPrice = calculatePrice(
              updated.messagesPerMonth,
              updated.chips,
              updated.audioEnabled
            )
          }

          return updated
        }
        return plan
      })
    )
  }

  /**
   * Gerencia a seleção/deseleção de áreas de atuação
   */
  const handlePracticeAreaToggle = (area: string) => {
    setPracticeAreas((prev) => {
      if (prev.includes(area)) {
        return prev.filter((a) => a !== area)
      } else {
        return [...prev, area]
      }
    })
  }

  /**
   * Abre o diálogo de montagem de plano
   */
  const handleMountPlan = (plan: NegotiatedPlan) => {
    setSelectedPlan(plan)
    setShowConfigDialog(true)
  }

  /**
   * Finaliza a montagem do plano
   */
  const finalizePlan = async () => {
    if (!selectedPlan) return

    try {
      console.log("📤 Criando plano privado...")

      // Cria o plano privado na API
      const newPlan = await planService.createPlan({
        name: `${officeName} - ${aiName}`,
        messageLimit: selectedPlan.messagesPerMonth,
        price: selectedPlan.calculatedPrice,
        planType: PlanType.CUSTOM,
        isActive: true,
        isPublic: false, // IMPORTANTE: plano privado
      })

      console.log("✅ Plano privado criado com sucesso!", newPlan)

      // Fecha o diálogo e limpa formulário
      setShowConfigDialog(false)
      setAiName("")
      setOfficeName("")
      setPracticeAreas([])
      setSelectedPlan(null)

      // Exibe mensagem de sucesso
      alert(`Plano privado "${newPlan.name}" criado com sucesso! ID: ${newPlan.id}`)

      // TODO: Aqui você pode criar o tenant/cliente associado ao plano
      // await fetch('/api/admin/create-client', {
      //   method: 'POST',
      //   body: JSON.stringify({
      //     planId: newPlan.id,
      //     officeName,
      //     aiName,
      //     practiceAreas,
      //     ...selectedPlan
      //   })
      // })
    } catch (error: any) {
      console.error("❌ Erro ao criar plano:", error)
      alert(`Erro ao criar plano: ${error.message || "Erro desconhecido"}`)
    }
  }

  /**
   * Calcula desconto aplicado
   */
  const getAppliedDiscount = (messages: number): number => {
    for (const discount of PRICING.volumeDiscounts) {
      if (messages >= discount.minMessages) {
        return discount.discount * 100
      }
    }
    return 0
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Negociação de Planos</h1>
          <p className="text-muted-foreground">
            Ajuste os valores e veja o preço atualizar em tempo real
          </p>
        </div>
        <Button onClick={addNegotiationRow}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Negociação
        </Button>
      </div>

      {/* Seletor de Plano Base */}
      <Card>
        <CardHeader>
          <CardTitle>Plano Base</CardTitle>
          <CardDescription>
            Selecione o plano base para iniciar a negociação
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Label htmlFor="base-plan-select" className="min-w-[100px]">
              Plano Base:
            </Label>
            <Select value={selectedBasePlanId} onValueChange={handleBasePlanChange}>
              <SelectTrigger id="base-plan-select" className="max-w-[300px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BASE_PLANS.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id}>
                    {plan.name} - {plan.messagesPerMonth.toLocaleString("pt-BR")} msgs,{" "}
                    {plan.chips} {plan.chips === 1 ? "chip" : "chips"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Card de Precificação */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Negociação do Plano
          </CardTitle>
          <CardDescription>
            Ajuste os valores do plano base para personalizar a negociação
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Legenda de preços */}
          <div className="mb-6 p-4 bg-muted/50 rounded-lg">
            <p className="text-sm font-semibold mb-2">Valores Base:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Mensagem:</span>{" "}
                <span className="font-medium">R$ 0,10</span>
              </div>
              <div>
                <span className="text-muted-foreground">Chip:</span>{" "}
                <span className="font-medium">R$ 50,00/mês</span>
              </div>
              <div>
                <span className="text-muted-foreground">Áudio:</span>{" "}
                <span className="font-medium">+R$ 20,00/mês</span>
              </div>
              <div>
                <span className="text-muted-foreground">Desconto:</span>{" "}
                <span className="font-medium">Até 20% por volume</span>
              </div>
            </div>
          </div>

          {/* Tabela de Negociação */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-semibold">Plano</th>
                  <th className="text-left p-3 font-semibold">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Mensagens/Mês
                    </div>
                  </th>
                  <th className="text-left p-3 font-semibold">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4" />
                      Chips
                    </div>
                  </th>
                  <th className="text-left p-3 font-semibold">
                    <div className="flex items-center gap-2">
                      <Volume2 className="h-4 w-4" />
                      Áudio
                    </div>
                  </th>
                  <th className="text-left p-3 font-semibold">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Preço
                    </div>
                  </th>
                  <th className="text-right p-3 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {negotiationPlans.map((plan) => (
                  <tr key={plan.id} className="border-b hover:bg-muted/50 transition-colors">
                    {/* Nome do Plano */}
                    <td className="p-3">
                      <div>
                        <Input
                          value={plan.name}
                          onChange={(e) =>
                            updatePlan(plan.id, "name", e.target.value)
                          }
                          className="max-w-[200px]"
                        />
                        <Badge variant="default" className="mt-1">
                          Negociação
                        </Badge>
                      </div>
                    </td>

                    {/* Mensagens */}
                    <td className="p-3">
                      <div>
                        <Input
                          type="number"
                          value={plan.messagesPerMonth}
                          onChange={(e) =>
                            updatePlan(
                              plan.id,
                              "messagesPerMonth",
                              parseInt(e.target.value) || 0
                            )
                          }
                          className="max-w-[120px]"
                          min="0"
                        />
                        {getAppliedDiscount(plan.messagesPerMonth) > 0 && (
                          <Badge variant="default" className="mt-1">
                            -{getAppliedDiscount(plan.messagesPerMonth)}%
                          </Badge>
                        )}
                      </div>
                    </td>

                    {/* Chips */}
                    <td className="p-3">
                      <Input
                        type="number"
                        value={plan.chips}
                        onChange={(e) =>
                          updatePlan(
                            plan.id,
                            "chips",
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="max-w-[100px]"
                        min="0"
                      />
                    </td>

                    {/* Áudio */}
                    <td className="p-3">
                      <Switch
                        checked={plan.audioEnabled}
                        onCheckedChange={(checked) =>
                          updatePlan(plan.id, "audioEnabled", checked)
                        }
                      />
                    </td>

                    {/* Preço */}
                    <td className="p-3">
                      <div className="text-2xl font-bold text-primary">
                        R$ {plan.calculatedPrice.toFixed(2)}
                      </div>
                      <p className="text-xs text-muted-foreground">por mês</p>
                    </td>

                    {/* Ações */}
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleMountPlan(plan)}
                        >
                          <Check className="mr-2 h-4 w-4" />
                          Montar Plano
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removePlan(plan.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

                {negotiationPlans.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      Nenhuma negociação disponível. Clique em "Nova Negociação" para começar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de Configuração Final */}
      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configuração Final do Plano</DialogTitle>
            <DialogDescription>
              Complete as informações do cliente para finalizar a criação
            </DialogDescription>
          </DialogHeader>

          {selectedPlan && (
            <div className="space-y-6 py-4">
              {/* Resumo do Plano */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Plano Negociado</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plano Base:</span>
                    <span className="font-medium">{getSelectedBasePlan().name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Nome:</span>
                    <span className="font-medium">{selectedPlan.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mensagens/Mês:</span>
                    <span className="font-medium">
                      {selectedPlan.messagesPerMonth.toLocaleString("pt-BR")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Chips:</span>
                    <span className="font-medium">{selectedPlan.chips}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Áudio:</span>
                    <span className="font-medium">
                      {selectedPlan.audioEnabled ? "Sim" : "Não"}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="font-semibold">Preço Total:</span>
                    <span className="text-2xl font-bold text-primary">
                      R$ {selectedPlan.calculatedPrice.toFixed(2)}/mês
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Configurações do Cliente */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="office-name">Nome do Escritório *</Label>
                  <Input
                    id="office-name"
                    value={officeName}
                    onChange={(e) => setOfficeName(e.target.value)}
                    placeholder="Ex: Silva & Associados Advocacia"
                  />
                </div>

                <div>
                  <Label htmlFor="ai-name">Nome da Assistente IA *</Label>
                  <Input
                    id="ai-name"
                    value={aiName}
                    onChange={(e) => setAiName(e.target.value)}
                    placeholder="Ex: Sofia Jurídica"
                  />
                </div>

                <div>
                  <Label className="mb-3 block">Áreas de Atuação</Label>
                  <p className="text-xs text-muted-foreground mb-3">
                    Selecione as áreas do direito em que o escritório atua
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[180px] overflow-y-auto p-3 border rounded-md bg-muted/30">
                    {AREAS_ATUACAO.map((area) => (
                      <div key={area} className="flex items-center space-x-2">
                        <Checkbox
                          id={`area-${area}`}
                          checked={practiceAreas.includes(area)}
                          onCheckedChange={() => handlePracticeAreaToggle(area)}
                        />
                        <Label
                          htmlFor={`area-${area}`}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {area}
                        </Label>
                      </div>
                    ))}
                  </div>
                  {practiceAreas.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {practiceAreas.length} {practiceAreas.length === 1 ? "área selecionada" : "áreas selecionadas"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
              Cancelar
            </Button>
            <Button
              onClick={finalizePlan}
              disabled={!officeName || !aiName}
            >
              <Check className="mr-2 h-4 w-4" />
              Criar Cliente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Gerenciamento de Usuários */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Gerenciar Clientes</h2>
        <UsersManagement />
      </div>
    </div>
  )
}

export default function VendedorPage() {
  return (
    <ProtectedRoute subject="Seller" action="view" redirectTo="/dashboard">
      <VendedorPageContent />
    </ProtectedRoute>
  )
}
