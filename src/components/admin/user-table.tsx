'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Link } from '@/i18n/navigation'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button, buttonVariants } from '@/components/ui/button'
import { deleteUser } from '@/app/actions/users'
import { toast } from 'sonner'
import type { Profile } from '@/types'
import { format, parseISO } from 'date-fns'
import { Pencil, Trash2 } from 'lucide-react'

interface UserTableProps {
  users: Profile[]
  locale?: string
  currentUserId: string
}

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700',
  supervisor: 'bg-blue-100 text-blue-700',
  spedition: 'bg-slate-100 text-slate-700',
}

export default function UserTable({ users, currentUserId }: UserTableProps) {
  const t = useTranslations('users')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)

  if (users.length === 0) {
    return <div className="text-center py-12 text-slate-400">{t('empty')}</div>
  }

  async function handleDelete(userId: string) {
    if (!confirm(t('deleteConfirm'))) return
    setDeleting(userId)
    const result = await deleteUser(userId)
    if (result.error) {
      toast.error(t('deleteError'))
    } else {
      toast.success(t('deleteSuccess'))
      router.refresh()
    }
    setDeleting(null)
  }

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('company')}</TableHead>
            <TableHead>{t('email')}</TableHead>
            <TableHead>{t('role')}</TableHead>
            <TableHead>{t('createdAt')}</TableHead>
            <TableHead>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(user => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.company_name || '—'}</TableCell>
              <TableCell className="text-slate-600">{(user as Profile & { email?: string }).email || '—'}</TableCell>
              <TableCell>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[user.role]}`}>
                  {tCommon(`role${user.role.charAt(0).toUpperCase() + user.role.slice(1)}`)}
                </span>
              </TableCell>
              <TableCell className="text-slate-500 text-sm">
                {format(parseISO(user.created_at), 'dd.MM.yyyy')}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/nutzer/${user.id}`} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                    <Pencil className="h-4 w-4" />
                  </Link>
                  {user.id !== currentUserId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDelete(user.id)}
                      disabled={deleting === user.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
