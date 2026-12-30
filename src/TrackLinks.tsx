import { Link } from 'react-router'
import { albumPath, artistPath, type Track } from './itunes.ts'

// Las canciones guardadas con versiones anteriores no traen artista: entonces es solo texto.
export function ArtistLink({ track }: { track: Track }) {
  const path = artistPath(track)
  return path ? <Link to={path}>{track.artist}</Link> : track.artist
}

export function AlbumLink({ track, children = track.album }: { track: Track; children?: string }) {
  const path = albumPath(track)
  return path ? <Link to={path}>{children}</Link> : children
}
