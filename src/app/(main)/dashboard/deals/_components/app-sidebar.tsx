'use client'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader
} from '@/components/ui/sidebar'

import {
  LayoutGrid,
  FileText,
  CalendarDays,
  TrendingUp,
  History,
  Settings,
  Zap
} from 'lucide-react'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutGrid
  },
  {
    label: 'Deals',
    href: '/dashboard/deals',
    icon: FileText,
    badge: 1 // TODO: dynamisk senare
  },
  {
    label: 'Kalender',
    href: '/dashboard/calendar',
    icon: CalendarDays
  },
  {
    label: 'Ekonomi',
    href: '/dashboard/finances',
    icon: TrendingUp
  },
  {
    label: 'Historik',
    href: '/dashboard/history',
    icon: History
  },
  {
    label: 'Inställningar',
    href: '/dashboard/settings',
    icon: Settings
  }
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar
      className="
        bg-[hsl(var(--sidebar-background))]
        text-[hsl(var(--sidebar-foreground))]
      "
    >
      {/* HEADER */}
      <SidebarHeader className="px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
            <Zap className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <div className="font-semibold leading-none">DealFlow</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Gratis
            </div>
          </div>
        </Link>
      </SidebarHeader>

      {/* CONTENT */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {NAV_ITEMS.map(item => {
              const active =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href))

              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2',
                      active &&
                        'bg-primary text-primary-foreground hover:bg-primary'
                    )}
                  >
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span className="flex-1">{item.label}</span>

                      {item.badge && (
                        <Badge
                          variant="secondary"
                          className="ml-auto text-xs"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="p-4">
        <div
          className="
            flex items-center gap-3 rounded-lg
            bg-muted/50 px-3 py-2
          "
        >
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Zap className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium leading-none">
              Creator
            </div>
            <div className="text-xs text-muted-foreground truncate">
              @deals.app
            </div>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
