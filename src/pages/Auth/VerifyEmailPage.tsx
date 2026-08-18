import React, { useEffect, useState } from 'react'
import { authService } from '../../services/authService'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'

function useQuery() {
  return new URLSearchParams(useLocation().search)
}

export default function VerifyEmailPage() {
  const q = useQuery()
  const token = q.get('token') || ''
  const { t } = useTranslation()
  const [message, setMessage] = useState(t('auth.verifying'))
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await authService.verify(token)
        if (!mounted) return
        setMessage(t('auth.emailVerifiedRedirect'))
        setTimeout(() => navigate('/family/setup'), 1200)
      } catch (err) {
        setMessage(t('auth.verificationFailed'))
      }
    })()
    return () => { mounted = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">Email verification</h1>
      <p>{message}</p>
    </section>
  )
}
