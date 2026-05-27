export type UserRole = 'admin' | 'supervisor' | 'spedition'
export type TimeSlot = '06-09' | '09-12' | '12-15' | '15-18'
export type BookingStatus = 'active' | 'cancelled'

export interface Profile {
  id: string
  role: UserRole
  company_name: string
  must_change_password: boolean
  created_at: string
}

export interface Booking {
  id: string
  date: string
  time_slot: TimeSlot
  carrier_id: string
  truck_plate: string
  cargo_type: string
  contact_name: string
  comment: string | null
  status: BookingStatus
  cancelled_at: string | null
  created_at: string
  profiles?: Profile
}

export const TIME_SLOTS: { value: TimeSlot; label: string; start: number; end: number }[] = [
  { value: '06-09', label: '06:00 – 09:00', start: 6, end: 9 },
  { value: '09-12', label: '09:00 – 12:00', start: 9, end: 12 },
  { value: '12-15', label: '12:00 – 15:00', start: 12, end: 15 },
  { value: '15-18', label: '15:00 – 18:00', start: 15, end: 18 },
]
