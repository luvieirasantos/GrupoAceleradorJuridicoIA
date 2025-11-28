/**
 *
 * @page
 */

import { Metadata } from "next"
import { RegisterForm } from "@/components/auth"

/**
 * Metadata da página
 */
export const metadata: Metadata = {
  title: "Cadastro | Orion Prospect AI",
  description: "Crie sua conta",
}

/**
 * Componente da página de Cadastro
 *
 * Renderiza o formulário de registro centralizado na tela.
 * O layout pai ((auth)/layout.tsx) adiciona o design de fundo
 * com gradiente e a seção informativa lateral.
 *
 * @returns Página de cadastro com formulário centralizado
 */
export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      {/* Componente de formulário de cadastro */}
      <RegisterForm />
    </div>
  )
}
