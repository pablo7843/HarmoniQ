// localStorage lanza si el navegador bloquea el almacenamiento: entonces lo elegido dura lo que la pestaña.
export function readLocal(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeLocal(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Nada que hacer.
  }
}
