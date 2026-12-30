import { useState } from 'react'
import { useI18n } from './i18n.tsx'

/** Botón que copia un enlace y lo enseña. Si el enlace cambia, el enseñado se esconde. */
export function ShareLink({ url, label, className = 'chip' }: { /** `null`: no hay nada que compartir. */ url: string | null; label: string; className?: string }) {
  const { t } = useI18n()
  const [shown, setShown] = useState<{ url: string; copied: boolean }>()

  const share = async () => {
    const copied = await navigator.clipboard.writeText(url!).then(
      () => true,
      () => false,
    )
    setShown({ url: url!, copied })
  }

  return (
    <>
      <button type="button" className={className} disabled={!url} onClick={share}>
        {label}
      </button>
      {shown && shown.url === url && (
        <div className="share">
          <p role="status">{shown.copied ? t('copied') : t('copyManual')}</p>
          <input readOnly value={url} aria-label={label} onFocus={(e) => e.target.select()} />
        </div>
      )}
    </>
  )
}
