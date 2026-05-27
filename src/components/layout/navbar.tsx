'use client'

import { useTranslations } from 'next-intl'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { logout } from '@/app/actions/auth'
import type { Profile } from '@/types'
import { Truck, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavbarProps {
  profile: Profile
  locale: string
  userEmail: string
}

export default function Navbar({ profile, locale, userEmail }: NavbarProps) {
  const t = useTranslations('nav')
  const tCommon = useTranslations('common')
  const pathname = usePathname()
  const router = useRouter()

  const isAdmin = profile.role === 'admin'
  const isSupervisor = profile.role === 'supervisor'
  const isCarrier = profile.role === 'spedition'

  const navLinks = [
    { href: '/dashboard', label: t('dashboard'), show: true },
    { href: '/meine-buchungen', label: t('myBookings'), show: isCarrier },
    { href: '/admin/buchungen', label: t('allBookings'), show: isAdmin || isSupervisor },
    { href: '/admin/nutzer', label: t('users'), show: isAdmin },
  ].filter(l => l.show)

  const roleKey = `role${profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}` as
    | 'roleAdmin'
    | 'roleSupervisor'
    | 'roleSpedition'

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-slate-800">
            <Truck className="h-5 w-5 text-blue-600" />
            <span>Conluto</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  pathname === link.href
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-sm">
            <a
              href={`/de${pathname}`}
              className={cn('px-2 py-1 rounded', locale === 'de' ? 'font-semibold text-blue-700' : 'text-slate-500 hover:text-slate-700')}
            >
              DE
            </a>
            <span className="text-slate-300">|</span>
            <a
              href={`/en${pathname}`}
              className={cn('px-2 py-1 rounded', locale === 'en' ? 'font-semibold text-blue-700' : 'text-slate-500 hover:text-slate-700')}
            >
              EN
            </a>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
              <span className="text-sm max-w-[140px] truncate">{profile.company_name || userEmail}</span>
              <ChevronDown className="h-4 w-4 text-slate-400 ml-1" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <div className="px-2 py-1.5 text-xs text-slate-500">{userEmail}</div>
              <div className="px-2 py-1 text-xs font-medium text-slate-700">
                {tCommon(roleKey)}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/konto')}>
                {t('account')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={() => logout(locale)}
              >
                {t('logout')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
