export { saveGame ,loadGame,getData,eliminarJuego,updateData,supabaseKey,supabaseUrl,updateProfileData, supaRequest,headers,getFileRequest,fileRequest,getDataForm};
// Configura tus credenciales y URL de Supabase
const supabaseUrl = "https://ygmadwloyrgkqxqkvgxx.supabase.co";
const supabaseKey ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlnbWFkd2xveXJna3F4cWt2Z3h4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTYyMDI1NDQsImV4cCI6MjAzMTc3ODU0NH0.owI1jDpaIuOIahQq_21CGUM3kf1IS_KMMiHrU5rjvCE";
const headers = {
  apiKey: supabaseKey,
  'Content-Type': 'application/json',
};
// Crea una instancia de Supabase
// const supabase = createClient(supabaseUrl, supabaseKey);


async function getFileRequest(url, token) {
  const headersFile = {
    apiKey: supabaseKey,
    Authorization: `Bearer ${token}`,
  };
  const response = await fetch(`${url}`, {
    method: 'GET',
    headers: headersFile,

  });
  if (response.status >= 200 && response.status <= 300) {
    if (response.headers.get('content-type')) {
      const datos = await response.blob();
      return datos;
    }
    return {};
  }

  return Promise.reject(await response.json());
}
async function supaRequest(url, method, headers, body) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  };

  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    console.error("Error en la solicitud a Supabase:", data);
    throw data;
  }

  return data;
}

async function getData(id) {
  const url = `https://untktmroloftabtrymov.supabase.co/rest/v1/Game?id=eq.${id}&select=*id,state_game`;
  const headersAux = { ...headers, Authorization: `Bearer ${supabaseKey}` };
  const data = await supaRequest(url, 'get', headersAux);
  let ids= localStorage.setItem("ID_update",data[0]?.id);
  return data[0]?.state_game;
}
async function getDataForm(URI) {
  const url = `https://untktmroloftabtrymov.supabase.co/rest/v1/${URI}`;
  const headersAux = { ...headers, Authorization: `Bearer ${supabaseKey}` };
  const data = await supaRequest(url, 'get', headersAux);
  return data;
}

async function updateProfileData(URI, token, data) {
  const url = `${supabaseUrl}/rest/v1/${URI}`;
  const headersAux = {
    ...headers,
    Authorization: `Bearer ${token}`,
    Prefer: 'return=representation',
  };
  const response = await supaRequest(url, 'PATCH', headersAux, data);
  return response;
}
async function updateData(data) {
  let id= localStorage.getItem("ID_update");
  console.log(id+"id del update");
  const url = `https://untktmroloftabtrymov.supabase.co/rest/v1/Game?id=eq.${id}`;
  const headersAux = {
    ...headers,
    Authorization: `Bearer ${supabaseKey}`,
    Prefer: 'return=minimal',
  };
  const response = await supaRequest(url, 'PATCH', headersAux, {state_game :data});
  return response;
}

async function fileRequest(url, body, token) {
  console.log("Entra aqui");
  const headersFile = {
    apiKey: supabaseKey,
    Authorization: `Bearer ${token}`,
    'x-upsert': true, // Necessari per a sobreescriure
  };
  const response = await fetch(`${supabaseUrl}${url}`, {
    method: 'POST',
    headers: headersFile,
    body,
  });
  if (response.status >= 200 && response.status <= 300) {
    if (response.headers.get('content-type')) {
      const datos = await response.json(); // Retorna un json amb la ruta relativa.
      datos.urlAvatar = `${supabaseUrl}${url}`; // El que
      return datos;
    }
    return {};
  }

  return Promise.reject(await response.json());
}
