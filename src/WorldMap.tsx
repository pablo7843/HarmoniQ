import { useEffect, useRef, useState, type FormEvent, type SyntheticEvent } from 'react'
import { useNavigate } from 'react-router'
import { countryName, pickCountry } from './countries.ts'
import { useI18n } from './i18n.tsx'
import { readLocal } from './local.ts'
import { useTitle } from './pages.tsx'
import { COUNTRIES, MAP_HEIGHT, MAP_WIDTH, REST } from './worldMap.ts'

const codeAt = (event: SyntheticEvent) => (event.target as Element).getAttribute('data-code')

export function WorldMap() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const [chosen, setChosen] = useState(() => pickCountry(readLocal('country'), lang, navigator.languages))
  const [pointed, setPointed] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useTitle(t('mapTitle'))

  const names = Object.keys(COUNTRIES)
    .map((code) => ({ code, name: countryName(code, lang) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang === 'val' ? 'ca' : lang))

  // En pantallas estrechas el mapa se desplaza: que el país elegido quede en el centro.
  useEffect(() => {
    const box = scroller.current!
    const country = box.querySelector(`[data-code=${chosen}]`)!.getBoundingClientRect()
    box.scrollLeft += country.x + country.width / 2 - box.getBoundingClientRect().x - box.clientWidth / 2
  }, [chosen])

  const load = (code: string) => navigate(`/?c=${code}`)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    load(chosen)
  }

  return (
    <>
      <h1>{t('mapTitle')}</h1>
      <p>{t('mapText')}</p>
      <form className="row" onSubmit={submit}>
        <select value={chosen} aria-label={t('country')} onChange={(e) => setChosen(e.target.value)}>
          {names.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
        <button type="submit" className="button">
          {t('loadCountry')}
        </button>
      </form>
      {/* El dibujo es para el ratón y el dedo; con teclado o lector de pantalla está la lista de arriba. */}
      <div className="map" ref={scroller} role="region" aria-label={t('mapTitle')} tabIndex={0}>
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
          onPointerOver={(e) => setPointed(codeAt(e))}
          onPointerLeave={() => setPointed(null)}
          onClick={(e) => {
            const code = codeAt(e)
            if (code) load(code)
          }}
        >
          <path className="rest" d={REST} />
          {Object.entries(COUNTRIES).map(([code, [color, path]]) => (
            <path key={code} data-code={code} className={code === chosen ? `land${color} chosen` : `land${color}`} d={path} />
          ))}
        </svg>
      </div>
      <p className="pointed" aria-hidden="true">
        {countryName(pointed ?? chosen, lang)}
      </p>
    </>
  )
}
