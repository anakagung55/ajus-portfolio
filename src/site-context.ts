import { createContext } from 'react'
import type { Language } from './lib/types'
import type { Theme } from './lib/types'

export type SiteContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  theme: Theme
  toggleTheme: () => void
  t: (key: string) => string
}

export const SiteContext = createContext<SiteContextValue | null>(null)
