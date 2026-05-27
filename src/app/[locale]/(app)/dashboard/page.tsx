import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import WeekCalendar from '@/components/booking/week-calendar'
import { addDays, startOfWeek, format } from 'date-fns'
import { TIME_SLOTS } from '@/types'
import type { Booking } from '@/types'

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ week?: string }>
}) {
  const { locale } = await params
  const { week } = await searchParams

  // Determine the Monday of the displayed week
  const today = new Date()
  const currentMonday = startOfWeek(today, { weekStartsOn: 1 })
  let displayMonday = currentMonday

  if (week) {
    const parsed = new Date(week)
    if (!isNaN(parsed.getTime())) {
      displayMonday = startOfWeek(parsed, { weekStartsOn: 1 })
    }
  }

  // Only allow up to 4 weeks in the future
  const maxMonday = addDays(currentMonday, 28)
  if (displayMonday > maxMonday) displayMonday = maxMonday
  if (displayMonday < currentMonday) displayMonday = currentMonday

  const weekDates = Array.from({ length: 5 }, (_, i) =>
    format(addDays(displayMonday, i), 'yyyy-MM-dd')
  )

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  // Load all active bookings for this week
  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, profiles(company_name)')
    .in('date', weekDates)
    .eq('status', 'active')

  const t = await getTranslations({ locale, namespace: 'dashboard' })

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <WeekCalendar
        displayMonday={displayMonday.toISOString()}
        currentMonday={currentMonday.toISOString()}
        maxMonday={maxMonday.toISOString()}
        weekDates={weekDates}
        bookings={(bookings ?? []) as Booking[]}
        timeSlots={TIME_SLOTS}
        locale={locale}
        userRole={profile?.role ?? 'spedition'}
        userId={user!.id}
      />
    </div>
  )
}
