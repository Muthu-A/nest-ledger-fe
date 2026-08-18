import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en'
import ta from './locales/ta'
import te from './locales/te'

const savedLng =
  typeof window !== 'undefined' ? window.localStorage.getItem('i18nextLng') : null

const defaultLng = savedLng === 'en' || savedLng === 'ta' || savedLng === 'te' ? savedLng : 'en'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ta: { translation: ta },
      te: { translation: te },
    },
    lng: defaultLng,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
    react: {
      useSuspense: false,
    },
  })
  .then(() => {
    // debug logs to help verify language/resource loading during dev
    // These logs are safe to keep and can assist testing; remove in production if desired.
    // eslint-disable-next-line no-console
    console.debug('i18n initialized. language=', i18n.language)
    // check whether a common key exists in Tamil
    // eslint-disable-next-line no-console
    console.debug("ta has 'auth.createAccount' =>", i18n.exists('auth.createAccount', { lng: 'ta' }))
    // expose for easy browser inspection during development
    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      if (typeof window !== 'undefined') (window).i18n = i18n
    } catch (e) {
      // ignore in non-browser environments
    }
  })

export default i18n
