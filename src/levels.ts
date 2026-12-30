export const BANDS = 12
export const FPS = 30
const SIZE = 1024
const RATE = 22050

/** Módulo de la transformada de Fourier de `SIZE` muestras, con ventana de Hann. */
function spectrum(samples: Float32Array, start: number) {
  const re = new Float32Array(SIZE)
  const im = new Float32Array(SIZE)
  for (let i = 0, j = 0; i < SIZE; i++) {
    re[j] = (samples[start + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE))
    let bit = SIZE >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
  }
  for (let size = 2; size <= SIZE; size *= 2) {
    const half = size / 2
    for (let k = 0; k < half; k++) {
      const cos = Math.cos((-2 * Math.PI * k) / size)
      const sin = Math.sin((-2 * Math.PI * k) / size)
      for (let a = k; a < SIZE; a += size) {
        const b = a + half
        const x = re[b] * cos - im[b] * sin
        const y = re[b] * sin + im[b] * cos
        re[b] = re[a] - x
        im[b] = im[a] - y
        re[a] += x
        im[a] += y
      }
    }
  }
  return re.subarray(0, SIZE / 2).map((x, i) => Math.hypot(x, im[i]))
}

/** Nivel de 0 a 1 de cada banda, de graves a agudos, `FPS` veces por segundo. */
export function analyse(samples: Float32Array, rate: number): number[][] {
  // Bandas repartidas como oye el oído: de 40 Hz a 8 kHz, en proporción.
  const edges = Array.from({ length: BANDS + 1 }, (_, i) => Math.round((40 * 200 ** (i / BANDS) * SIZE) / rate))
  for (let i = 1; i <= BANDS; i++) edges[i] = Math.max(edges[i], edges[i - 1] + 1)

  const frames = Array.from({ length: Math.floor((samples.length / rate) * FPS) }, (_, f) => {
    const bins = spectrum(samples, Math.round((f * rate) / FPS))
    return Array.from({ length: BANDS }, (_, b) => Math.max(...bins.subarray(edges[b], edges[b + 1])))
  })
  // Cada banda se mide contra su propio máximo; si no, los graves taparían a los agudos.
  const peaks = Array.from({ length: BANDS }, (_, b) => frames.reduce((max, frame) => Math.max(max, frame[b]), 0))
  const floor = Math.max(...peaks) * 0.02 || 1
  return frames.map((frame) => frame.map((value, b) => Math.sqrt(value / Math.max(peaks[b], floor))))
}

/**
 * Se analiza una copia del fragmento en vez del sonido que sale: pasarlo por Web Audio
 * lo dejaría mudo en un iPhone con el interruptor en silencio.
 */
export async function loadLevels(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`El fragmento respondió ${response.status}`)
  const audio = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await response.arrayBuffer())
  return analyse(audio.getChannelData(0), audio.sampleRate)
}
