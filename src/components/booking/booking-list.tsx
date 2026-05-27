'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cancelBooking } from '@/app/actions/bookings'
import { toast } from 'sonner'
import type { Booking } from '@/types'
import { TIME_SLOTS } from '@/types'
import { format, parseISO } from 'date-fns'

interface BookingListProps {
  bookings: Booking[]
  locale: string
  showCompany: boolean
  canCancelAll?: boolean
}

export default function BookingList({ bookings, showCompany }: BookingListProps) {
  const t = useTranslations('myBookings')
  const tAll = useTranslations('allBookings')
  const router = useRouter()
  const [cancelling, setCancelling] = useState<string | null>(null)

  if (bookings.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        {t('empty')}
      </div>
    )
  }

  async function handleCancel(id: string) {
    if (!confirm(t('cancelConfirm'))) return
    setCancelling(id)
    const result = await cancelBooking(id)
    if (result.error) {
      toast.error(t('cancelError'))
    } else {
      toast.success(t('cancelSuccess'))
      router.refresh()
    }
    setCancelling(null)
  }

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('date')}</TableHead>
            <TableHead>{t('timeSlot')}</TableHead>
            {showCompany && <TableHead>{tAll('company')}</TableHead>}
            <TableHead>{t('truckPlate')}</TableHead>
            {showCompany && <TableHead>{tAll('cargo')}</TableHead>}
            {showCompany && <TableHead>{tAll('contact')}</TableHead>}
            <TableHead>{t('status')}</TableHead>
            <TableHead>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map(booking => {
            const slotLabel = TIME_SLOTS.find(s => s.value === booking.time_slot)?.label ?? booking.time_slot
            const isActive = booking.status === 'active'

            return (
              <TableRow key={booking.id} className={!isActive ? 'opacity-50' : ''}>
                <TableCell className="font-medium">
                  {format(parseISO(booking.date), 'dd.MM.yyyy')}
                </TableCell>
                <TableCell>{slotLabel}</TableCell>
                {showCompany && (
                  <TableCell>{(booking.profiles as Record<string, string> | undefined)?.company_name ?? '—'}</TableCell>
                )}
                <TableCell>{booking.truck_plate}</TableCell>
                {showCompany && <TableCell>{booking.cargo_type}</TableCell>}
                {showCompany && <TableCell>{booking.contact_name}</TableCell>}
                <TableCell>
                  <Badge variant={isActive ? 'default' : 'secondary'}>
                    {isActive ? t('active') : t('cancelled')}
                  </Badge>
                </TableCell>
                <TableCell>
                  {isActive && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleCancel(booking.id)}
                      disabled={cancelling === booking.id}
                    >
                      {t('cancelBtn')}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
