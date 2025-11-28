/**
 * Componente de Formulário de Cadastro
 *
 * Este componente renderiza um formulário completo de registro de novos usuários
 * com validação complexa usando Zod e React Hook Form. Inclui validação de
 * confirmação de senha, aceite de termos, e feedback de sucesso/erro.
 *
 * @component
 * @example
 */

"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/services"
import type { ApiError } from "@/lib/types"

import {
  Button,
  Input,
  Label,
  Checkbox,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Alert,
} from "@/components/ui"

/**
 * Schema de validação do formulário de cadastro usando Zod
 *
 * Validações implementadas:
 * 1. name: mínimo 3 caracteres
 * 2. tenantName: mínimo 3 caracteres (nome do escritório)
 * 3. email: formato válido de email
 * 4. password: mínimo 6 caracteres
 * 5. confirmPassword: deve ser uma string (validação de igualdade feita no refine)
 * 6. acceptTerms: deve ser true (obrigatório aceitar termos)
 *
 * O método .refine() adiciona uma validação customizada para garantir que
 * password e confirmPassword sejam iguais
 */
const registerSchema = z
  .object({
    name: z.string().min(3, "O nome deve ter no mínimo 3 caracteres"),
    tenantName: z.string().min(3, "O nome do escritório deve ter no mínimo 3 caracteres"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "Você deve aceitar os termos e condições",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"], // Define em qual campo mostrar o erro
  })

/**
 * Tipo inferido do schema de validação
 * Garante type-safety em todo o componente
 */
type RegisterFormData = z.infer<typeof registerSchema>

/**
 * Componente RegisterForm
 *
 * Renderiza um formulário de cadastro com:
 * - Validação completa de todos os campos
 * - Confirmação de senha
 * - Checkbox obrigatório de aceite de termos
 * - Estados de loading e erro
 * - Redirecionamento automático para home após cadastro bem-sucedido
 * - Links para termos de uso e política de privacidade
 * - Link para página de login
 */
export function RegisterForm() {
  // Hook para navegação entre páginas
  const router = useRouter()

  // Estado para controlar o carregamento durante o submit do formulário
  const [isLoading, setIsLoading] = useState(false)

  // Estado para armazenar mensagens de erro do cadastro
  const [error, setError] = useState<string | null>(null)

  /**
   * Configuração do React Hook Form com funcionalidades extras
   *
   * register: função para registrar inputs no formulário
   * handleSubmit: função que valida e submete o formulário
   * errors: objeto contendo os erros de validação de cada campo
   * setValue: função para alterar valores programaticamente (usado no checkbox)
   * watch: função para observar valores de campos específicos em tempo real
   * resolver: integra o Zod para validação do schema
   * defaultValues: valores iniciais dos campos
   */
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      acceptTerms: false, // Checkbox inicia desmarcado
    },
  })

  /**
   * Observa o valor do campo acceptTerms em tempo real
   * Isso permite que o Checkbox do shadcn/ui funcione corretamente
   * com o React Hook Form
   */
  const acceptTerms = watch("acceptTerms")

  /**
   * Função de submit do formulário
   *
   * Esta função é chamada quando o formulário é submetido e todos
   * os campos passam na validação do Zod
   *
   * @param data - Dados validados do formulário
   *
   */
  const onSubmit = async (data: RegisterFormData) => {
    // Ativa o estado de loading para desabilitar campos e botão
    setIsLoading(true)

    // Limpa estados anteriores
    setError(null)

    try {
      // Chama o serviço de autenticação
      await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
        tenantName: data.tenantName,
        role: "USER",
      })

      // Redireciona para escolher plano após o cadastro
      // O usuário deve selecionar um plano antes de acessar o dashboard
      router.push("/escolher-plano")
    } catch (err) {
      // Captura e exibe erros de cadastro
      const apiError = err as ApiError
      setError(apiError.message || "Erro ao criar conta. Tente novamente.")

      // Desativa o loading em caso de erro
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      {/* Cabeçalho do card com título e descrição */}
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">Criar conta</CardTitle>
        <CardDescription>
          Preencha os dados abaixo para criar sua conta
        </CardDescription>
      </CardHeader>

      {/* Formulário principal */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {/*
            Alert de erro
            Exibido quando há falha no processo de cadastro
          */}
          {error && (
            <Alert variant="destructive">
              <p>{error}</p>
            </Alert>
          )}

          {/* Campo de Nome Completo */}
          <div className="space-y-2">
            <Label htmlFor="name">Nome completo</Label>
            <Input
              id="name"
              type="text"
              placeholder="João Silva"
              className="placeholder:text-gray-400"
              {...register("name")} // Registra o input no React Hook Form
              disabled={isLoading} // Desabilita durante o loading
            />
            {/* Exibe erro de validação do Zod, se houver */}
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Campo de Nome do Escritório */}
          <div className="space-y-2">
            <Label htmlFor="tenantName">Nome do escritório</Label>
            <Input
              id="tenantName"
              type="text"
              placeholder="Silva & Advogados"
              className="placeholder:text-gray-400"
              {...register("tenantName")} // Registra o input no React Hook Form
              disabled={isLoading} // Desabilita durante o loading
            />
            {/* Exibe erro de validação do Zod, se houver */}
            {errors.tenantName && (
              <p className="text-sm text-destructive">{errors.tenantName.message}</p>
            )}
          </div>

          {/* Campo de Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              className="placeholder:text-gray-400"
              {...register("email")} // Registra o input no React Hook Form
              disabled={isLoading} // Desabilita durante o loading
            />
            {/* Exibe erro de validação do Zod, se houver */}
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>

          {/* Campo de Senha */}
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="placeholder:text-gray-400"
              {...register("password")} // Registra o input no React Hook Form
              disabled={isLoading} // Desabilita durante o loading
            />
            {/* Exibe erro de validação do Zod, se houver */}
            {errors.password && (
              <p className="text-sm text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Campo de Confirmação de Senha */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar senha</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              className="placeholder:text-gray-400"
              {...register("confirmPassword")} // Registra o input no React Hook Form
              disabled={isLoading} // Desabilita durante o loading
            />
            {/*
              Exibe erro se as senhas não coincidirem
              Esta validação é feita pelo .refine() no schema
            */}
            {errors.confirmPassword && (
              <p className="text-sm text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/*
            Seção de Aceite de Termos
            Usa o componente Checkbox do shadcn/ui integrado com React Hook Form
          */}
          <div className="flex items-start space-x-2">
            <Checkbox
              id="acceptTerms"
              checked={acceptTerms} // Valor vem do watch()
              onCheckedChange={(checked) =>
                setValue("acceptTerms", checked as boolean) // Atualiza o valor no form
              }
              disabled={isLoading}
            />
            <div className="grid gap-1.5 leading-none">
              {/* Label do checkbox */}
              <label
                htmlFor="acceptTerms"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Aceito os termos e condições
              </label>

              {/* Texto explicativo com links para páginas de termos */}
              <p className="text-sm text-muted-foreground">
                Ao criar uma conta, você concorda com nossos{" "}
                <Link href="/termos" className="text-primary hover:underline">
                  Termos de Uso
                </Link>{" "}
                e{" "}
                <Link
                  href="/privacidade"
                  className="text-primary hover:underline"
                >
                  Política de Privacidade
                </Link>
                .
              </p>
            </div>
          </div>

          {/*
            Erro do checkbox de termos
            Exibido se o usuário tentar submeter sem aceitar os termos
          */}
          {errors.acceptTerms && (
            <p className="text-sm text-destructive">
              {errors.acceptTerms.message}
            </p>
          )}
        </CardContent>

        {/* Rodapé do card com botão de submit e link de login */}
        <CardFooter className="flex flex-col space-y-4 mt-5">
          {/*
            Botão de submit
            - Desabilitado durante loading
            - Texto muda para "Criando conta..." durante loading
          */}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Criando conta..." : "Criar conta"}
          </Button>

          {/* Link para página de login (usuários existentes) */}
          <div className="text-sm text-center text-muted-foreground">
            Já tem uma conta?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Faça login
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  )
}
