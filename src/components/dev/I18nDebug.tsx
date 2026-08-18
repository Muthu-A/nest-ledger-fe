import React from 'react'
import { useTranslation } from 'react-i18next'

export default function I18nDebug() {
  const { t, i18n } = useTranslation()
  return (
    <div style={{position: 'fixed', right: 12, bottom: 12, background: 'rgba(0,0,0,0.65)', color: '#fff', padding: '8px 12px', borderRadius: 6, fontSize: 12, zIndex: 9999}}>
      <div style={{marginBottom: 4}}>i18n: {i18n.language}</div>
      <div style={{opacity: 0.9}}>auth.createAccount: {t('auth.createAccount')}</div>
      <div style={{opacity: 0.9}}>common.save: {t('common.save')}</div>
    </div>
  )
}
