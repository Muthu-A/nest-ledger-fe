import React, { useState } from 'react'
import { authService } from '../../services/authService'
import { useTranslation } from 'react-i18next'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { t } = useTranslation()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await authService.forgot(email)
      setMessage(t('auth.resetEmailSent'))
    } catch (err) {
      setMessage(t('auth.requestFailed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">{t('auth.forgotPasswordTitle')}</h1>
      {message && <p className="text-sm text-muted">{message}</p>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm">{t('auth.email')}</label>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <button className="button primary" disabled={loading}>{t('auth.sendResetLink')}</button>
        </div>
      </form>
    </section>
  )
}
