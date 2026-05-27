'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData, locale: string) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    return { error: 'invalid_credentials' }
  }

  revalidatePath('/', 'layout')
  redirect(`/${locale}/dashboard`)
}

export async function logout(locale: string) {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect(`/${locale}/login`)
}

export async function changePassword(
  formData: FormData,
  locale: string
): Promise<{ error?: string }> {
  const newPassword = formData.get('newPassword') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (newPassword !== confirmPassword) {
    return { error: 'mismatch' }
  }
  if (newPassword.length < 8) {
    return { error: 'too_short' }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) return { error: 'server_error' }

  // Clear the must_change_password flag
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    await supabase
      .from('profiles')
      .update({ must_change_password: false })
      .eq('id', user.id)
  }

  revalidatePath('/', 'layout')
  redirect(`/${locale}/dashboard`)
}
