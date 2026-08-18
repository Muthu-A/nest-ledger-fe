import React, { useState } from 'react'
import { authService } from '../../services/authService'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'

function useQuery() {
  return new URLSearchParams(useLocation().search)
}

export default function ResetPasswordPage() {
  const q = useQuery()
  const token = q.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { t } = useTranslation()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) return setMessage(t('auth.passwordsDoNotMatch'))
    setLoading(true)
    try {
      await authService.reset(token, password)
      navigate('/login')
    } catch (err: any) {
      setMessage(err.message || t('auth.resetFailed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">{t('auth.resetPasswordTitle')}</h1>
      {message && <p className="text-red-600">{message}</p>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm">{t('auth.newPassword')}</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm">{t('auth.confirmPassword')}</label>
          <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <div>
          <button className="button primary" disabled={loading}>{t('auth.resetPasswordTitle')}</button>
        </div>
      </form>
    </section>
  )
}
