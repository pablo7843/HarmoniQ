import type { Lang } from './lang.ts'
import { COUNTRIES } from './worldMap.ts'

export const hasChart = (code: string | null): code is string => code !== null && Object.hasOwn(COUNTRIES, code)

/** Tienda por defecto de cada idioma. */
export const storeFor = (lang: Lang) => (lang === 'en' ? 'US' : 'ES')

/**
 * El país elegido en el mapa manda. Si no, el del navegador, pero solo en el idioma de la página:
 * un Windows en inglés dice «en-US» también en Valencia.
 */
export function pickCountry(saved: string | null, lang: Lang, preferred: readonly string[]) {
  if (hasChart(saved)) return saved
  for (const tag of preferred) {
    const [language, ...rest] = tag.split('-')
    const region = rest.find((part) => /^[A-Z]{2}$/.test(part)) ?? null
    if (language === (lang === 'val' ? 'ca' : lang) && hasChart(region)) return region
  }
  return storeFor(lang)
}

export const countryName = (code: string, lang: Lang) => new Intl.DisplayNames(lang === 'val' ? 'ca' : lang, { type: 'region' }).of(code) ?? code
