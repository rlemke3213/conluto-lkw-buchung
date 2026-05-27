import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import { redirect } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { buttonVariants } from '@/components/ui/button'
import UserTable from '@/components/admin/user-table'
import type { Profile } from '@/types'
import { PlusCircle } from 'lucide-react'

export default async function UsersPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') redirect(`/${locale}/dashboard`)

  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const t = await getTranslations({ locale, namespace: 'users' })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">{t('title')}</h1>
        <Link href="/admin/nutzer/neu" className={buttonVariants()}>
          <PlusCircle className="h-4 w-4 mr-2" />
          {t('addUser')}
        </Link>
      </div>
      <UserTable users={(users ?? []) as Profile[]} locale={locale} currentUserId={user.id} />
    </div>
  )
}
