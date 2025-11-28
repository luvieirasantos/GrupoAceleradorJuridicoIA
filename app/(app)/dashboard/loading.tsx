/**
 * Loading State do Dashboard
 */

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Título skeleton */}
      <div className="h-8 w-64 bg-muted rounded"></div>

      {/* KPI Cards skeleton */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-muted rounded-lg"></div>
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="h-96 bg-muted rounded-lg"></div>
    </div>
  )
}
