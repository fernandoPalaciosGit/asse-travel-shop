import { createContext, useContext, useCallback, type ReactNode } from 'react';
import type { Locale, TranslationMap } from './types.js';
import enUS from './translations/en-US.json';

const translationMap: Record<Locale, TranslationMap> = { 'en-US': enUS };

interface TranslationContextValue {
  t: (key: string) => string;
}

const TranslationContext = createContext<TranslationContextValue | null>(null);

export function TranslationProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const messages = translationMap[locale];
  const t = useCallback((key: string): string => messages[key] ?? key, [messages]);
  return <TranslationContext.Provider value={{ t }}>{children}</TranslationContext.Provider>;
}

export function useTranslation(): (key: string) => string {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error('useTranslation must be used within TranslationProvider');
  return ctx.t;
}
