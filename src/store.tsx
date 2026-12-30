import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { parsePlaylists, playlistsReducer, type Action, type Playlist } from './playlists.ts'

const KEY = 'playlists'

const Store = createContext<{ lists: Playlist[]; dispatch: (action: Action) => void; failed: boolean } | null>(null)

export function usePlaylists() {
  const value = useContext(Store)
  if (!value) throw new Error('usePlaylists fuera de PlaylistsProvider')
  return value
}

function read(): Playlist[] {
  try {
    const raw = localStorage.getItem(KEY)
    const lists = parsePlaylists(raw)
    // Si no se entiende, se aparta una copia antes de que el siguiente cambio la pise.
    if (lists === null) localStorage.setItem(`${KEY}.bak`, raw!)
    return lists ?? []
  } catch {
    return []
  }
}

export function PlaylistsProvider({ children }: { children: ReactNode }) {
  const [lists, setLists] = useState(read)
  const [failed, setFailed] = useState(false)
  const latest = useRef(lists)

  // Otra pestaña ha guardado: sin esto, esta pisaría sus cambios.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) setLists((latest.current = read()))
    }
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [])

  const dispatch = (action: Action) => {
    latest.current = playlistsReducer(latest.current, action)
    setLists(latest.current)
    try {
      localStorage.setItem(KEY, JSON.stringify(latest.current))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  return <Store value={{ lists, dispatch, failed }}>{children}</Store>
}
