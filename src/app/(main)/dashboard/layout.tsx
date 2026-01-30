import { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/get-session'
import { AppSidebar } from './deals/_components/app-sidebar'
import { AppHeader } from './deals/_components/app-header'
import { SidebarProvider } from '@/components/ui/sidebar'



interface DashboardLayoutProps {
  children: ReactNode
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  /**
   * 🔐 Auth guard – ALLT i dashboarden skyddas här
   */
  //const session = await getServerSession()
  //if (!session?.user) {
   // redirect('/login')
 // }

  return (
    <SidebarProvider>

    <div className="min-h-screen bg-muted/40 w-full">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden md:flex md:w-64 md:flex-col border-r bg-background">
          <AppSidebar />
        </aside>

        {/* Main */}
        <div className="flex flex-1 flex-col ">
          {/* Header */}
          <header className="h-16 border-b bg-background flex items-center px-6">
            <AppHeader user={{
              name: "hej",
              email: "test",
              image: "hej"
            }} />
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
            </SidebarProvider>
  )
}
