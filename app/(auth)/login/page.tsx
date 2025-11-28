/**
 * @page
 */

import { Metadata } from "next"
import { LoginForm } from "@/components/auth"

/**
 * Metadata da página
 */
export const metadata: Metadata = {
  title: "Login | Orion Prospect AI",
  description: "Faça login na sua conta",
}

/**
 * Componente da página de Login
 *
 * Renderiza o formulário de login centralizado na tela.
 * O layout pai ((auth)/layout.tsx) adiciona o design de fundo
 * com gradiente e a seção informativa lateral.
 *
 * @returns Página de login com formulário centralizado
 */
export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      {/* Componente de formulário de login */}
      <LoginForm />
    </div>
  )
}
