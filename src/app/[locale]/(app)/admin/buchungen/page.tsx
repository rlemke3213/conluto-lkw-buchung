import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import { redirect } from 'next/navigation'
import BookingList from '@/components/booking/booking-list'
import type { Booking } from '@/types'

export default async function AllBookingsPage({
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

  if (profile?.role === 'spedition') redirect(`/${locale}/dashboard`)

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, profiles(company_name, role)')
    .order('date', { ascending: false })
    .order('time_slot', { ascending: true })

  const t = await getTranslations({ locale, namespace: 'allBookings' })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <BookingList
        bookings={(bookings ?? []) as Booking[]}
        locale={locale}
        showCompany
        canCancelAll
      />
    </div>
  )
}
