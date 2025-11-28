/**
 * Wrapper para ResetPasswordForm com Suspense
 *
 * Este componente envolve o ResetPasswordForm em um Suspense boundary
 * para atender aos requisitos do Next.js ao usar useSearchParams()
 *
 * @component
 */

"use client"

import { Suspense } from "react"
import { ResetPasswordForm } from "./reset-password-form"
import { Spinner } from "@/components/ui/feedback/spinner"

/**
 * Componente Wrapper que adiciona Suspense ao ResetPasswordForm
 */
export function ResetPasswordWrapper() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-12">
          <Spinner className="h-8 w-8" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  )
}
