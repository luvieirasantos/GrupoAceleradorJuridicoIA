/**
 * Loading State Global para Área Autenticada
 *
 * Exibido durante navegações entre páginas dentro da área autenticada.
 * Proporciona feedback visual instantâneo ao usuário.
 */

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        {/* Spinner animado */}
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>

        {/* Texto de carregamento */}
        <p className="text-sm text-muted-foreground animate-pulse">
          Carregando...
        </p>
      </div>
    </div>
  )
}
