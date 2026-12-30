import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { storeFor } from './countries.ts'
import { useI18n } from './i18n.tsx'

type State<T> = { key: string; value?: T; error?: boolean }

/** Pide algo cada vez que cambia `key`; `null` como `load` es no pedir nada. */
export function useRequest<T>(key: string, load: ((signal: AbortSignal) => Promise<T>) | null) {
  const [state, setState] = useState<State<T>>()
  useEffect(() => {
    if (!load) return
    const abort = new AbortController()
    load(AbortSignal.any([abort.signal, AbortSignal.timeout(20_000)])).then(
      (value) => setState({ key, value }),
      () => abort.signal.aborted || setState({ key, error: true }),
    )
    return () => abort.abort()
  }, [key])
  return state?.key === key ? state : undefined
}

/** La tienda que pide el enlace (`?c=JP`) o, si no dice, la del idioma. */
export function useStore() {
  const { lang } = useI18n()
  const [params] = useSearchParams()
  const asked = params.get('c')
  return asked && /^[A-Z]{2}$/.test(asked) ? asked : storeFor(lang)
}
