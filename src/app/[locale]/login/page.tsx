import { getTranslations } from 'next-intl/server'
import LoginForm from '@/components/auth/login-form'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'login' })
  return { title: `Conluto – ${t('title')}` }
}

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Conluto</h1>
          <p className="text-slate-500 mt-1 text-sm">LKW Zeitfensterbuchung</p>
        </div>
        <LoginForm locale={locale} />
      </div>
    </div>
  )
}
