'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createBooking } from '@/app/actions/bookings'
import { toast } from 'sonner'
import type { TimeSlot } from '@/types'
import { TIME_SLOTS } from '@/types'
import { format, parseISO } from 'date-fns'

interface BookingModalProps {
  date: string
  slot: TimeSlot
  locale: string
  onClose: () => void
}

export default function BookingModal({ date, slot, locale, onClose }: BookingModalProps) {
  const t = useTranslations('booking')
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const slotLabel = TIME_SLOTS.find(s => s.value === slot)?.label ?? slot
  const dateFormatted = format(parseISO(date), 'dd.MM.yyyy')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const fd = new FormData(e.currentTarget)
    const result = await createBooking({
      date,
      time_slot: slot,
      truck_plate: fd.get('truck_plate') as string,
      cargo_type: fd.get('cargo_type') as string,
      contact_name: fd.get('contact_name') as string,
      comment: fd.get('comment') as string,
      locale,
    })

    if (result.error) {
      toast.error(result.error === 'slot_taken' ? t('errorSlotTaken') : t('cancel'))
      setLoading(false)
      return
    }

    toast.success(t('success'))
    onClose()
    router.refresh()
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
        </DialogHeader>
        <div className="text-sm text-slate-600 mb-4">
          <span className="font-medium">{dateFormatted}</span> &mdash; {slotLabel}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="truck_plate">{t('truckPlate')} *</Label>
            <Input
              id="truck_plate"
              name="truck_plate"
              placeholder={t('truckPlaceholder')}
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cargo_type">{t('cargoType')} *</Label>
            <Input
              id="cargo_type"
              name="cargo_type"
              placeholder={t('cargoPlaceholder')}
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact_name">{t('contactName')} *</Label>
            <Input
              id="contact_name"
              name="contact_name"
              placeholder={t('contactPlaceholder')}
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="comment">{t('comment')}</Label>
            <Textarea
              id="comment"
              name="comment"
              placeholder={t('commentPlaceholder')}
              rows={2}
              disabled={loading}
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="flex-1">
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? t('loading') : t('submit')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
