/**
 * Componente de Formulário de Recuperação de Senha
 *
 * Permite que o usuário solicite a recuperação de senha.
 * Envia um email com token de recuperação válido por 1 hora.
 *
 * @component
 */

"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { authService } from "@/lib/services"
import type { ApiError } from "@/lib/types"
import { Mail, ArrowLeft, AlertCircle, CheckCircle2, Loader2 } from "lucide-react"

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
const forgotPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
})

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>

/**
 * Componente ForgotPasswordForm
 */
export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      await authService.forgotPassword(data.email)
      setSuccess(true)
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Erro ao solicitar recuperação de senha.")
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="space-y-1 text-center lg:text-left">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Recuperar Senha
        </h1>
        <p className="text-sm text-muted-foreground">
          Digite seu email para receber instruções de recuperação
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
                  Email Enviado!
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Se o email existir em nossa base, você receberá instruções para redefinir sua senha. O link é válido por 1 hora.
                </p>
              </div>
              <Link href="/login" className="w-full">
                <Button
                  variant="outline"
                  className="w-full h-10 text-sm font-semibold"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar para Login
                </Button>
              </Link>
            </div>
          </CardContent>
        ) : (
          // Formulário de Recuperação
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="pt-4 space-y-3.5">
              {/* Alert de erro */}
              {error && (
                <Alert variant="destructive" className="border-destructive/50 bg-destructive/10 py-2">
                  <AlertCircle className="h-4 w-4" />
                  <p className="ml-2 text-xs font-medium">{error}</p>
                </Alert>
              )}

              {/* Campo de Email */}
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
            </CardContent>

            <CardFooter className="flex flex-col space-y-3 pb-4">
              <Button
                type="submit"
                className="w-full h-10 text-sm font-semibold shadow-lg hover:shadow-xl transition-all m-5"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "Enviar Email de Recuperação"
                )}
              </Button>

              <Link href="/login" className="w-full">
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full h-10 text-sm"
                  disabled={isLoading}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar para Login
                </Button>
              </Link>
            </CardFooter>
          </form>
        )}
      </Card>

      {/* Trust indicators */}
      <div className="flex flex-wrap justify-center gap-4 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1">
          <Mail className="h-3 w-3" />
          <span>Email seguro</span>
        </div>
        <div className="flex items-center gap-1">
          <span>•</span>
          <span>Token válido por 1 hora</span>
        </div>
      </div>
    </div>
  )
}
