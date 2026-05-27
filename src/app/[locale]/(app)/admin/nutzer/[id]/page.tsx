import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import UserForm from '@/components/admin/user-form'
import type { Profile } from '@/types'

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale, id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (callerProfile?.role !== 'admin') redirect(`/${locale}/dashboard`)

  const { data: targetUser } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single()

  if (!targetUser) notFound()

  const t = await getTranslations({ locale, namespace: 'userForm' })

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('titleEdit')}</h1>
      <UserForm locale={locale} mode="edit" user={targetUser as Profile} />
    </div>
  )
}
