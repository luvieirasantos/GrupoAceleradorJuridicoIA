/**
 * Página de Redefinir Senha
 *
 * Permite que o usuário redefina sua senha usando o token recebido por email.
 * O token é válido por 1 hora e é invalidado após o uso.
 *
 * @page
 */

import { Metadata } from "next"
import { ResetPasswordWrapper } from "@/components/auth"

/**
 * Metadata da página
 */
export const metadata: Metadata = {
  title: "Redefinir Senha | Orion Prospect AI",
  description: "Redefina sua senha",
}

/**
 * Componente da página de Redefinir Senha
 *
 * @returns Página de redefinição de senha com formulário centralizado
 */
export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      {/* Componente de formulário de redefinição de senha com Suspense */}
      <ResetPasswordWrapper />
    </div>
  )
}
