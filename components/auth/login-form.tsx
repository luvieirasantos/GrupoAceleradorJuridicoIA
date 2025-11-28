/**
 * Componente de Formulário de Login - Redesenhado com Princípios Modernos de UX/UI
 *
 * Melhorias implementadas:
 * - Hierarquia visual clara e moderna
 * - Ícones nos campos para melhor escaneabilidade
 * - Toggle de visualização de senha
 * - Micro-interações e animações suaves
 * - Estados de foco aprimorados
 * - Design mais clean e profissional
 *
 * @component
 */

"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { authService, tenantService } from "@/lib/services"
import type { ApiError } from "@/lib/types"
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Loader2 } from "lucide-react"

// Importação dos componentes de UI
import {
  Button,
  Input,
  Label,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Alert,
} from "@/components/ui"

/**
 * Schema de validação do formulário de login usando Zod
 *
 * Define as regras de validação para os campos:
 * - email: deve ser um email válido
 * - password: deve ter no mínimo 6 caracteres
 */
const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
})

/**
 * Tipo inferido do schema de validação
 * Garante type-safety em todo o componente
 */
type LoginFormData = z.infer<typeof loginSchema>

/**
 * Componente LoginForm
 *
 * Renderiza um formulário de login com:
 * - Validação de campos em tempo real
 * - Estados de loading durante o submit
 * - Exibição de mensagens de erro
 * - Toggle de visualização de senha
 * - Redirecionamento automático para dashboard após login bem-sucedido
 * - Link para recuperação de senha
 * - Link para página de cadastro
 */
export function LoginForm() {
  // Hook para navegação entre páginas
  const router = useRouter()

  // Estado para controlar o carregamento durante o submit do formulário
  const [isLoading, setIsLoading] = useState(false)

  // Estado para armazenar mensagens de erro da autenticação
  const [error, setError] = useState<string | null>(null)

  // Estado para controlar visualização da senha
  const [showPassword, setShowPassword] = useState(false)

  /**
   * Configuração do React Hook Form
   *
   * register: função para registrar inputs no formulário
   * handleSubmit: função que valida e submete o formulário
   * errors: objeto contendo os erros de validação de cada campo
   * resolver: integra o Zod para validação do schema
   */
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })


  const onSubmit = async (data: LoginFormData) => {
    // Ativa o estado de loading para desabilitar o botão e mostrar feedback
    setIsLoading(true)

    // Limpa qualquer erro anterior
    setError(null)

    try {
      console.log("Tentando fazer login com:", { email: data.email })

      // Chama o serviço de autenticação
      const response = await authService.login({
        email: data.email,
        password: data.password,
      })

      console.log("Login bem-sucedido:", response)
      console.log("Token salvo:", authService.getAuthToken())

      // Aguarda um momento para garantir que o token foi salvo
      await new Promise(resolve => setTimeout(resolve, 200))

      console.log("Token após espera:", authService.getAuthToken())

      // Obtém os dados do usuário autenticado
      const userData = authService.getUserData()

      // Usuários internos (SYSTEM_ADM e SALES) não precisam de plano
      // Redireciona direto para admin
      if (userData?.role === "SYSTEM_ADM") {
        console.log("SYSTEM_ADM logado. Redirecionando para /admin...")
        router.push("/admin")
        return
      }

      if (userData?.role === "SALES") {
        console.log("SALES logado. Redirecionando para /dashboard...")
        router.push("/dashboard")
        return
      }

      // Para usuários USER, verifica se tem plano ativo
      if (userData?.tenantId) {
        try {
          const tenant = await tenantService.getTenantById(userData.tenantId)

          // Se o tenant tem um plano, redireciona para o dashboard
          if (tenant.planId) {
            console.log("Usuário tem plano ativo. Redirecionando para dashboard...")
            router.push("/dashboard")
          } else {
            // Se não tem plano, redireciona para escolher plano
            console.log("Usuário não tem plano. Redirecionando para escolher plano...")
            router.push("/escolher-plano")
          }
        } catch (tenantErr) {
          console.error("Erro ao verificar plano:", tenantErr)
          // Em caso de erro, redireciona para escolher plano por segurança
          router.push("/escolher-plano")
        }
      } else {
        // Se não tem tenantId, redireciona para escolher plano
        console.log("Usuário sem tenantId. Redirecionando para escolher plano...")
        router.push("/escolher-plano")
      }
    } catch (err) {
      console.error("Erro no login:", err)

      // Captura e exibe erros de autenticação
      const apiError = err as ApiError
      setError(apiError.message || "Erro ao fazer login. Verifique suas credenciais.")

      // Desativa o loading em caso de erro
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full space-y-4">
      {/* Header - Informações principais */}
      <div className="space-y-1 text-center lg:text-left">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Bem-vindo de volta
        </h1>
        <p className="text-sm text-muted-foreground">
          Entre com suas credenciais para acessar sua conta
        </p>
      </div>

      {/* Formulário principal */}
      <Card className="border-2 shadow-xl">
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="pt-4 space-y-3.5">
            {/* Alert de erro com ícone e melhor destaque */}
            {error && (
              <Alert variant="destructive" className="border-destructive/50 bg-destructive/10 py-2">
                <AlertCircle className="h-4 w-4" />
                <p className="ml-2 text-xs font-medium">{error}</p>
              </Alert>
            )}

            {/* Campo de Email com ícone */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold">
                Email
              </Label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  className="pl-9 h-10 border-2 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm placeholder:text-gray-400"
                  {...register("email")}
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium">
                  <AlertCircle className="h-3 w-3" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Campo de Senha com ícone e toggle de visualização */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-semibold">
                  Senha
                </Label>
                <Link
                  href="/recuperar-senha"
                  className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-9 pr-9 h-10 border-2 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm placeholder:text-gray-400"
                  {...register("password")}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  disabled={isLoading}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium">
                  <AlertCircle className="h-3 w-3" />
                  {errors.password.message}
                </p>
              )}
            </div>
          </CardContent>

          {/* Rodapé com botão de ação principal */}
          <CardFooter className="flex flex-col space-y-3 pb-4 m-6">
            <Button
              type="submit"
              className="w-full h-10 text-sm font-semibold shadow-lg hover:shadow-xl transition-all"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                <>
                  Entrar
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>

            {/* Divider */}
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Novo por aqui?
                </span>
              </div>
            </div>

            {/* Link de cadastro destacado */}
            <Link href="/cadastro" className="w-full">
              <Button
                type="button"
                variant="outline"
                className="w-full h-10 text-sm font-semibold border-2 hover:bg-primary/5 hover:border-primary transition-all"
              >
                Criar uma conta
              </Button>
            </Link>
          </CardFooter>
        </form>
      </Card>

      {/* Trust indicators */}
      <div className="flex flex-wrap justify-center gap-4 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1">
          <Lock className="h-3 w-3" />
          <span>Conexão segura</span>
        </div>
        <div className="flex items-center gap-1">
          <span>•</span>
          <span>Dados criptografados</span>
        </div>
        <div className="flex items-center gap-1">
          <span>•</span>
          <span>LGPD compliance</span>
        </div>
      </div>
    </div>
  )
}
