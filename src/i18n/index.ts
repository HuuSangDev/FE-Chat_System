import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import viCommon from './locales/vi/common.json';
import viAuth from './locales/vi/auth.json';
import viChat from './locales/vi/chat.json';
import viSettings from './locales/vi/settings.json';

import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enChat from './locales/en/chat.json';
import enSettings from './locales/en/settings.json';
import { STORAGE_KEYS } from '../lib/constants';

export const defaultNS = 'common';
export const resources = {
  vi: {
    common: viCommon,
    auth: viAuth,
    chat: viChat,
    settings: viSettings,
  },
  en: {
    common: enCommon,
    auth: enAuth,
    chat: enChat,
    settings: enSettings,
  },
} as const;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS,
    fallbackLng: 'vi',
    ns: ['common', 'auth', 'chat', 'settings'],
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: STORAGE_KEYS.LANGUAGE,
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
