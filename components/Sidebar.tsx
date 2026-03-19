'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import {
  Layers,
  Library,
  BookOpen,
  Building2,
  Briefcase,
  LogOut,
  LayoutDashboard,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const resourceSubItems = [
  { href: '/dashboard/resources/books', label: 'Books', icon: BookOpen },
  { href: '/dashboard/resources/institutes', label: 'Institutes', icon: Building2 },
  { href: '/dashboard/resources/careers', label: 'Career Sectors', icon: Briefcase },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  function handleLogout() {
    Cookies.remove('admin_token')
    router.push('/login')
  }

  const resourcesActive = pathname.startsWith('/dashboard/resources')

  return (
    <aside className="flex h-screen w-60 flex-col border-r bg-slate-900 text-slate-100 fixed left-0 top-0">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white text-sm font-bold shadow">
          CP
        </div>
        <div>
          <p className="text-sm font-semibold leading-none">CareerPath</p>
          <p className="text-xs text-slate-400 mt-0.5">Admin Panel</p>
        </div>
      </div>

      <Separator className="bg-slate-700" />

      {/* Nav label */}
      <div className="px-5 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Management
        </p>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5">
        {/* Streams */}
        <Link
          href="/dashboard/streams"
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            pathname.startsWith('/dashboard/streams')
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          )}
        >
          <Layers className={cn('h-4 w-4 shrink-0', pathname.startsWith('/dashboard/streams') ? 'text-white' : 'text-slate-400')} />
          Streams
        </Link>

        {/* Resources group */}
        <div>
          <div className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium',
            resourcesActive ? 'text-white' : 'text-slate-400'
          )}>
            <Library className="h-4 w-4 shrink-0" />
            Resources
          </div>
          <div className="ml-3 pl-3 border-l border-slate-700 space-y-0.5 mt-0.5">
            {resourceSubItems.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <Icon className={cn('h-3.5 w-3.5 shrink-0', active ? 'text-white' : 'text-slate-400')} />
                  {label}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Bottom: overview + logout */}
      <div className="px-3 pb-4 space-y-1">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          Overview
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-3 text-slate-400 hover:bg-slate-800 hover:text-white"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign Out
        </Button>
      </div>
    </aside>
  )
}
