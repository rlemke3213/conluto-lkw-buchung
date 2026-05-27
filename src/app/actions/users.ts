'use server'

import { revalidatePath } from 'next/cache'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/types'

export async function createUser(data: {
  email: string
  password: string
  company_name: string
  role: UserRole
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user: caller } } = await supabase.auth.getUser()
  if (!caller) return { error: 'not_authenticated' }

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', caller.id)
    .single()

  if (callerProfile?.role !== 'admin') return { error: 'forbidden' }

  const adminClient = await createAdminClient()

  const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
    user_metadata: {
      role: data.role,
      company_name: data.company_name,
      must_change_password: true,
    },
  })

  if (createError || !newUser.user) {
    if (createError?.message?.includes('already registered')) return { error: 'email_taken' }
    return { error: 'server_error' }
  }

  // The trigger auto-creates the profile, but let's ensure correct data
  await adminClient
    .from('profiles')
    .upsert({
      id: newUser.user.id,
      role: data.role,
      company_name: data.company_name,
      must_change_password: true,
    })

  revalidatePath('/', 'layout')
  return {}
}

export async function updateUser(
  userId: string,
  data: { company_name: string; role: UserRole }
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user: caller } } = await supabase.auth.getUser()
  if (!caller) return { error: 'not_authenticated' }

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', caller.id)
    .single()

  if (callerProfile?.role !== 'admin') return { error: 'forbidden' }

  const { error } = await supabase
    .from('profiles')
    .update({ company_name: data.company_name, role: data.role })
    .eq('id', userId)

  if (error) return { error: 'server_error' }

  revalidatePath('/', 'layout')
  return {}
}

export async function deleteUser(userId: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user: caller } } = await supabase.auth.getUser()
  if (!caller) return { error: 'not_authenticated' }

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', caller.id)
    .single()

  if (callerProfile?.role !== 'admin') return { error: 'forbidden' }

  const adminClient = await createAdminClient()
  const { error } = await adminClient.auth.admin.deleteUser(userId)
  if (error) return { error: 'server_error' }

  revalidatePath('/', 'layout')
  return {}
}

export async function resetUserPassword(
  userId: string,
  newPassword: string
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user: caller } } = await supabase.auth.getUser()
  if (!caller) return { error: 'not_authenticated' }

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', caller.id)
    .single()

  if (callerProfile?.role !== 'admin') return { error: 'forbidden' }

  const adminClient = await createAdminClient()
  const { error } = await adminClient.auth.admin.updateUserById(userId, {
    password: newPassword,
    user_metadata: { must_change_password: true },
  })

  if (error) return { error: 'server_error' }

  await supabase
    .from('profiles')
    .update({ must_change_password: true })
    .eq('id', userId)

  revalidatePath('/', 'layout')
  return {}
}
