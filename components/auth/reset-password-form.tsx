/**
 * Componente de Formulário de Redefinição de Senha
 *
 * Permite que o usuário redefina sua senha usando o token recebido por email.
 * Valida a senha e confirma se ambas são iguais.
 *
 * @component
 */

"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { authService } from "@/lib/services"
import type { ApiError } from "@/lib/types"
import { Lock, Eye, EyeOff, AlertCircle, CheckCircle2, Loader2, ArrowRight } from "lucide-react"

// Importação dos componentes de UI
import {
  Button,
  Input,
  Label,
  Card,
  CardContent,
  CardFooter,
  Alert,
} from "@/components/ui"

/**
 * Schema de validação do formulário
 */
const resetPasswordSchema = z.object({
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
  confirmPassword: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
})

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>

/**
 * Componente ResetPasswordForm
 */
export function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  })

  // Verifica se há token na URL
  useEffect(() => {
    if (!token) {
      setError("Token de recuperação não encontrado. Solicite um novo link de recuperação.")
    }
  }, [token])

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      setError("Token de recuperação não encontrado.")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      await authService.resetPassword(token, data.password)
      setSuccess(true)

      // Redireciona para login após 3 segundos
      setTimeout(() => {
        router.push("/login")
      }, 3000)
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Erro ao redefinir senha. O token pode estar expirado ou inválido.")
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="space-y-1 text-center lg:text-left">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Redefinir Senha
        </h1>
        <p className="text-sm text-muted-foreground">
          Digite sua nova senha abaixo
        </p>
      </div>

      {/* Formulário */}
      <Card className="border-2 shadow-xl">
        {success ? (
          // Mensagem de Sucesso
          <CardContent className="pt-6 pb-6 space-y-4">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
                <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground">
                  Senha Redefinida!
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Sua senha foi atualizada com sucesso. Você será redirecionado para o login em instantes...
                </p>
              </div>
              <Link href="/login" className="w-full">
                <Button
                  className="w-full h-10 text-sm font-semibold"
                >
                  <ArrowRight className="mr-2 h-4 w-4" />
                  Ir para Login
                </Button>
              </Link>
            </div>
          </CardContent>
        ) : (
          // Formulário de Redefinição
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="pt-4 space-y-3.5">
              {/* Alert de erro */}
              {error && (
                <Alert variant="destructive" className="border-destructive/50 bg-destructive/10 py-2">
                  <AlertCircle className="h-4 w-4" />
                  <p className="ml-2 text-xs font-medium">{error}</p>
                </Alert>
              )}

              {/* Campo de Nova Senha */}
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold">
                  Nova Senha
                </Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pl-9 pr-9 h-10 border-2 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm placeholder:text-gray-400"
                    {...register("password")}
                    disabled={isLoading || !token}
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

              {/* Campo de Confirmar Senha */}
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-xs font-semibold">
                  Confirmar Nova Senha
                </Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pl-9 pr-9 h-10 border-2 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm placeholder:text-gray-400"
                    {...register("confirmPassword")}
                    disabled={isLoading || !token}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    disabled={isLoading}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="flex items-center gap-1 text-xs text-destructive font-medium">
                    <AlertCircle className="h-3 w-3" />
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-3 pb-4">
              <Button
                type="submit"
                className="w-full h-10 text-sm font-semibold shadow-lg hover:shadow-xl transition-all"
                disabled={isLoading || !token}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Redefinindo...
                  </>
                ) : (
                  "Redefinir Senha"
                )}
              </Button>

              <Link href="/recuperar-senha" className="w-full">
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full h-10 text-sm"
                  disabled={isLoading}
                >
                  Solicitar novo link
                </Button>
              </Link>
            </CardFooter>
          </form>
        )}
      </Card>

      {/* Trust indicators */}
      <div className="flex flex-wrap justify-center gap-4 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1">
          <Lock className="h-3 w-3" />
          <span>Conexão segura</span>
        </div>
        <div className="flex items-center gap-1">
          <span>•</span>
          <span>Senha criptografada</span>
        </div>
      </div>
    </div>
  )
}
