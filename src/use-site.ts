import { useContext } from 'react'
import { SiteContext } from './site-context'
import type { SiteContextValue } from './site-context'

export function useSite(): SiteContextValue {
  const context = useContext(SiteContext)
  if (!context) throw new Error('useSite must be used within SiteProvider.')
  return context
}
