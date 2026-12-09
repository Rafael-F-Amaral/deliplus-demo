import { DashboardSidebar } from '@/components/dashboard/sidebar'
import { DashboardLayoutClient } from '@/components/dashboard/dashboard-layout-client'
import { getDashboardOverview } from '@/lib/dashboard/dashboard-overview'
import { listAccessibleStoreLinks } from '@/lib/stores/accessible-store-links'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [result, linksResult] = await Promise.all([
    getDashboardOverview().catch(() => null),
    listAccessibleStoreLinks().catch(() => null),
  ])
  
  const stores =
    linksResult?.status === 'success' && linksResult.stores.length > 0
      ? linksResult.stores
      : [
          { name: 'Casa Noma', slug: 'casa-noma' },
          { name: 'Bistrô Vila Nova', slug: 'bistro-vila-nova' },
        ]

  const hasStores =
    stores.length > 0 ||
    (result?.status === 'success' && result.overview.stores.total > 0)

  if (!hasStores) {
    return (
      <div className="flex-1 min-h-dvh bg-[#F7F6F2] dark:bg-[#131A15]">
        {children}
      </div>
    )
  }

  return (
    <DashboardLayoutClient initialStores={stores} sidebar={<DashboardSidebar initialStores={stores} />}>
      {children}
    </DashboardLayoutClient>
  )
}
