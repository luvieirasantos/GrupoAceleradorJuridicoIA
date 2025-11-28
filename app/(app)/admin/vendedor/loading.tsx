/**
 * Loading State da Página de Vendedor
 */

export default function VendedorLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-72 bg-muted rounded"></div>
        <div className="h-4 w-96 bg-muted rounded"></div>
      </div>

      {/* Form skeleton */}
      <div className="h-96 bg-muted rounded-lg"></div>

      {/* Table skeleton */}
      <div className="h-64 bg-muted rounded-lg"></div>
    </div>
  )
}
