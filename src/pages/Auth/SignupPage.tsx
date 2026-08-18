import React, { useState } from 'react'
import AuthForm from '../../components/common/AuthForm'
import { useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { useTranslation } from 'react-i18next'

export default function SignupPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const { t } = useTranslation()

  async function handleSubmit(data: any) {
    setError(null)
    if (data.password !== data.confirm) return setError(t('auth.passwordsDoNotMatch'))
    if (!data.agree) return setError(t('auth.mustAgreeToTerms'))
    try {
      await auth.signup(data.name, data.email, data.password)
      navigate('/family/setup')
    } catch (err: any) {
      setError(err.message || t('auth.signupFailed'))
    }
  }

  return (
    <section className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">{t('auth.createAccount')}</h1>
      {error && <p className="text-red-600">{error}</p>}
      <AuthForm mode="signup" onSubmit={handleSubmit} loading={auth.loading} />
    </section>
  )
}
