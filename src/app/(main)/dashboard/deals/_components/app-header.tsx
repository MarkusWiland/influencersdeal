'use client'

import { Menu, Zap, ChevronDown, LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { SidebarTrigger } from '@/components/ui/sidebar'
import Link from 'next/link'

interface AppHeaderProps {
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
  }
  plan?: 'free' | 'pro' | 'business'
}

export function AppHeader({ user, plan = 'free' }: AppHeaderProps) {
  return (
    <div className="flex w-full items-center justify-between">
      {/* LEFT */}
      <div className="flex items-center gap-2">
        {/* Mobile sidebar trigger */}
        <SidebarTrigger className="md:hidden" />

        {/* Optional breadcrumb / page title later */}
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-3">
        {/* Plan badge */}
        <Badge
          variant={plan === 'free' ? 'secondary' : 'default'}
          className="hidden sm:inline-flex"
        >
          {plan === 'free' ? 'Gratis' : plan.toUpperCase()}
        </Badge>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2 px-2"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.image ?? undefined} />
                <AvatarFallback>
                  {user.name?.[0] ?? user.email?.[0] ?? 'U'}
                </AvatarFallback>
              </Avatar>

              <span className="hidden sm:block text-sm font-medium">
                {user.name ?? user.email}
              </span>

              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="mr-2 h-4 w-4" />
                Inställningar
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Logga ut
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
