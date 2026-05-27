'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { TimeSlot } from '@/types'

export async function createBooking(data: {
  date: string
  time_slot: TimeSlot
  truck_plate: string
  cargo_type: string
  contact_name: string
  comment?: string
  locale: string
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'not_authenticated' }

  const { error } = await supabase.from('bookings').insert({
    date: data.date,
    time_slot: data.time_slot,
    carrier_id: user.id,
    truck_plate: data.truck_plate.toUpperCase().trim(),
    cargo_type: data.cargo_type.trim(),
    contact_name: data.contact_name.trim(),
    comment: data.comment?.trim() || null,
    status: 'active',
  })

  if (error) {
    if (error.code === '23505') return { error: 'slot_taken' }
    return { error: 'server_error' }
  }

  revalidatePath('/', 'layout')
  return {}
}

export async function cancelBooking(
  bookingId: string
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'not_authenticated' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdminOrSupervisor = profile?.role === 'admin' || profile?.role === 'supervisor'

  let query = supabase
    .from('bookings')
    .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
    .eq('id', bookingId)
    .eq('status', 'active')

  if (!isAdminOrSupervisor) {
    query = query.eq('carrier_id', user.id)
  }

  const { error } = await query

  if (error) return { error: 'server_error' }

  revalidatePath('/', 'layout')
  return {}
}
