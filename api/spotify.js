// Función de Vercel: guarda la clave de RapidAPI en el servidor.
//   /api/spotify?q=texto   → buscar canciones
//   /api/spotify?id=pista  → letra de una canción
// ponytail: sin límite por usuario; la caché frena el gasto de cuota. Añadir uno si alguien abusa.
const HOST = 'spotify-web2.p.rapidapi.com';

module.exports = async function handler(req, res) {
  const { q, id } = req.query;
  let path;
  if (typeof q === 'string' && q.trim() && q.length <= 200) {
    path = `search/?${new URLSearchParams({ q: q.trim(), type: 'multi', offset: 0, limit: 20, numberOfTopResults: 10 })}`;
  } else if (typeof id === 'string' && /^[A-Za-z0-9]{22}$/.test(id)) {
    path = `track_lyrics/?id=${id}`;
  } else {
    return res.status(400).json({ error: 'Falta una búsqueda o un id válido.' });
  }

  const key = process.env.RAPIDAPI_KEY;
  if (!key) return res.status(500).json({ error: 'Falta RAPIDAPI_KEY en el servidor.' });

  try {
    const upstream = await fetch(`https://${HOST}/${path}`, {
      headers: { 'X-RapidAPI-Key': key, 'X-RapidAPI-Host': HOST },
      signal: AbortSignal.timeout(8000),
    });
    if (!upstream.ok) return res.status(502).json({ error: 'La API de música no responde.' });
    const data = await upstream.json();
    res.setHeader('Cache-Control', 's-maxage=86400');
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: 'La API de música no responde.' });
  }
};
