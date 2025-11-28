/**
 * Página de Recuperação de Senha
 *
 * Permite que o usuário solicite a recuperação de senha através do email.
 * Envia um token de recuperação válido por 1 hora.
 *
 * @page
 */

import { Metadata } from "next"
import { ForgotPasswordForm } from "@/components/auth"

/**
 * Metadata da página
 */
export const metadata: Metadata = {
  title: "Recuperar Senha | Orion Prospect AI",
  description: "Recupere sua senha através do email",
}

/**
 * Componente da página de Recuperação de Senha
 *
 * @returns Página de recuperação de senha com formulário centralizado
 */
export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      {/* Componente de formulário de recuperação de senha */}
      <ForgotPasswordForm />
    </div>
  )
}
