'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { createUser, updateUser, resetUserPassword } from '@/app/actions/users'
import { toast } from 'sonner'
import type { Profile, UserRole } from '@/types'

interface UserFormProps {
  locale?: string
  mode: 'create' | 'edit'
  user?: Profile
}

export default function UserForm({ mode, user }: UserFormProps) {
  const t = useTranslations('userForm')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [role, setRole] = useState<UserRole>(user?.role ?? 'spedition')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const fd = new FormData(e.currentTarget)

    let result: { error?: string }

    if (mode === 'create') {
      result = await createUser({
        email: fd.get('email') as string,
        password: fd.get('password') as string,
        company_name: fd.get('company_name') as string,
        role,
      })
    } else {
      result = await updateUser(user!.id, {
        company_name: fd.get('company_name') as string,
        role,
      })
    }

    if (result.error) {
      const msgs: Record<string, string> = {
        email_taken: 'Diese E-Mail ist bereits vergeben.',
        forbidden: 'Keine Berechtigung.',
        server_error: t('error'),
      }
      toast.error(msgs[result.error] ?? t('error'))
      setLoading(false)
      return
    }

    toast.success(t('success'))
    router.push('/admin/nutzer')
    router.refresh()
  }

  async function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setResetLoading(true)
    const fd = new FormData(e.currentTarget)
    const newPw = fd.get('new_password') as string

    const result = await resetUserPassword(user!.id, newPw)
    if (result.error) {
      toast.error(t('error'))
    } else {
      toast.success('Passwort zurückgesetzt. Nutzer muss es beim nächsten Login ändern.')
    }
    setResetLoading(false)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'create' && (
              <div className="space-y-2">
                <Label htmlFor="email">{t('email')} *</Label>
                <Input id="email" name="email" type="email" required disabled={loading} />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="company_name">{t('company')} *</Label>
              <Input
                id="company_name"
                name="company_name"
                defaultValue={user?.company_name}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('role')} *</Label>
              <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spedition">{t('roleSpedition')}</SelectItem>
                  <SelectItem value="supervisor">{t('roleSupervisor')}</SelectItem>
                  <SelectItem value="admin">{t('roleAdmin')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {mode === 'create' && (
              <div className="space-y-2">
                <Label htmlFor="password">{t('tempPassword')} *</Label>
                <Input id="password" name="password" type="text" required disabled={loading} minLength={8} />
                <p className="text-xs text-slate-500">{t('tempPasswordHint')}</p>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => router.push('/admin/nutzer')} disabled={loading}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? t('loading') : t('submit')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Password reset section (edit mode only) */}
      {mode === 'edit' && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold text-slate-800 mb-4">Passwort zurücksetzen</h3>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new_password">Neues temporäres Passwort *</Label>
                <Input
                  id="new_password"
                  name="new_password"
                  type="text"
                  required
                  minLength={8}
                  disabled={resetLoading}
                />
                <p className="text-xs text-slate-500">{t('tempPasswordHint')}</p>
              </div>
              <Button type="submit" variant="secondary" disabled={resetLoading}>
                {resetLoading ? 'Wird gesetzt...' : 'Passwort zurücksetzen'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
