'use client'

import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format, addDays, isBefore, isToday, parseISO } from 'date-fns'
import { de, enUS } from 'date-fns/locale'
import type { Booking, TimeSlot } from '@/types'
import { cn } from '@/lib/utils'
import BookingModal from './booking-modal'
import { useState } from 'react'

interface WeekCalendarProps {
  displayMonday: string
  currentMonday: string
  maxMonday: string
  weekDates: string[]
  bookings: Booking[]
  timeSlots: { value: TimeSlot; label: string }[]
  locale: string
  userRole: string
  userId: string
}

export default function WeekCalendar({
  displayMonday,
  currentMonday,
  maxMonday,
  weekDates,
  bookings,
  timeSlots,
  locale,
  userRole,
  userId,
}: WeekCalendarProps) {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const [bookingTarget, setBookingTarget] = useState<{ date: string; slot: TimeSlot } | null>(null)

  const dateFnsLocale = locale === 'de' ? de : enUS
  const monday = parseISO(displayMonday)
  const currentMon = parseISO(currentMonday)
  const maxMon = parseISO(maxMonday)

  const isFirstWeek = monday <= currentMon
  const isLastWeek = monday >= maxMon

  const dayNames = [
    tCommon('monday'),
    tCommon('tuesday'),
    tCommon('wednesday'),
    tCommon('thursday'),
    tCommon('friday'),
  ]

  function navigate(dir: -1 | 1) {
    const next = addDays(monday, dir * 7)
    router.push(`/dashboard?week=${format(next, 'yyyy-MM-dd')}`)
  }

  function getBookingForSlot(date: string, slot: TimeSlot): Booking | undefined {
    return bookings.find(b => b.date === date && b.time_slot === slot)
  }

  function isSlotPast(date: string): boolean {
    const d = parseISO(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return isBefore(d, today)
  }

  return (
    <div className="space-y-4">
      {/* Week navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(-1)}
          disabled={isFirstWeek}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          {t('prevWeek')}
        </Button>
        <span className="text-sm font-medium text-slate-700">
          {t('weekOf')} {format(monday, 'dd.MM.yyyy', { locale: dateFnsLocale })}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(1)}
          disabled={isLastWeek}
        >
          {t('nextWeek')}
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {/* Calendar grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          {/* Day headers */}
          <div className="grid grid-cols-6 gap-2 mb-2">
            <div /> {/* time slot label column */}
            {weekDates.map((date, i) => {
              const d = parseISO(date)
              return (
                <div
                  key={date}
                  className={cn(
                    'text-center text-sm font-medium py-2 rounded-lg',
                    isToday(d)
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600'
                  )}
                >
                  <div>{dayNames[i]}</div>
                  <div className="text-xs opacity-75">{format(d, 'dd.MM.')}</div>
                </div>
              )
            })}
          </div>

          {/* Slot rows */}
          {timeSlots.map(slot => (
            <div key={slot.value} className="grid grid-cols-6 gap-2 mb-2">
              {/* Time label */}
              <div className="flex items-center justify-end pr-3 text-xs text-slate-500 font-medium">
                {slot.label}
              </div>

              {weekDates.map(date => {
                const booking = getBookingForSlot(date, slot.value)
                const past = isSlotPast(date)
                const isOwn = booking?.carrier_id === userId
                const canBook = !booking && !past && userRole === 'spedition'
                const canSee = booking && (userRole !== 'spedition' || isOwn)

                return (
                  <div key={`${date}-${slot.value}`}>
                    {booking ? (
                      <Card className={cn(
                        'p-2 text-xs h-full min-h-[60px]',
                        isOwn ? 'border-blue-300 bg-blue-50' : 'border-slate-200 bg-slate-100'
                      )}>
                        {canSee ? (
                          <>
                            <Badge
                              variant="secondary"
                              className={cn('mb-1 text-xs', isOwn ? 'bg-blue-100 text-blue-700' : '')}
                            >
                              {t('booked')}
                            </Badge>
                            <p className="font-medium truncate">
                              {userRole !== 'spedition'
                                ? (booking.profiles as Record<string, string> | undefined)?.company_name ?? '—'
                                : booking.truck_plate}
                            </p>
                          </>
                        ) : (
                          <Badge variant="secondary" className="text-xs">{t('booked')}</Badge>
                        )}
                      </Card>
                    ) : past ? (
                      <div className="h-full min-h-[60px] rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center">
                        <span className="text-xs text-slate-300">{t('past')}</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => canBook && setBookingTarget({ date, slot: slot.value })}
                        disabled={!canBook}
                        className={cn(
                          'w-full h-full min-h-[60px] rounded-lg border-2 border-dashed transition-colors flex items-center justify-center text-xs font-medium',
                          canBook
                            ? 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100 cursor-pointer'
                            : 'border-slate-200 bg-white text-slate-300 cursor-not-allowed'
                        )}
                      >
                        {canBook ? t('book') : t('available')}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Booking modal */}
      {bookingTarget && (
        <BookingModal
          date={bookingTarget.date}
          slot={bookingTarget.slot}
          locale={locale}
          onClose={() => setBookingTarget(null)}
        />
      )}
    </div>
  )
}
