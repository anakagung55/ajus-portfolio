import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { siteConfig } from './data/siteConfig'
import { SiteContext } from './site-context'
import type { Theme } from './lib/types'

function getInitialTheme(): Theme {
  try {
    return localStorage.getItem('operational-dossier-theme') === 'light' ? 'light' : 'dark'
  } catch (error) {
    console.error('Could not read the saved theme preference.', error)
    return 'dark'
  }
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<'en' | 'id'>('en')
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('operational-dossier-theme', theme)
    } catch (error) {
      console.error('Could not save the theme preference.', error)
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  const t = useCallback((key: string): string => {
    return siteConfig.ui[language][key as keyof typeof siteConfig.ui.en] ?? key
  }, [language])
  const value = useMemo(
    () => ({ language, setLanguage, theme, toggleTheme, t }),
    [language, theme, toggleTheme, t],
  )

  return (
    <SiteContext.Provider value={value}>
      {children}
    </SiteContext.Provider>
  )
}
