import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import Backend from 'i18next-http-backend'
import { initReactI18next } from 'react-i18next'

import { commonEn, commonVi } from '@/locales'

if (!i18n.isInitialized) {
  i18n
    .use(Backend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      supportedLngs: ['en', 'vi'],
      fallbackLng: 'vi',
      lng: 'vi',
      interpolation: {
        escapeValue: false,
      },
      resources: {
        en: {
          translation: commonEn,
        },
        vi: {
          translation: commonVi,
        },
      },
    })
}

export default i18n
