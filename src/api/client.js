// Único punto de contacto con el backend. El navegador YA NO habla con la base de datos.
// En producción la URL SIEMPRE viene de VITE_API_URL (Vercel). Solo en desarrollo se permite localhost.
const RAIZ = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');
const BASE = RAIZ.replace(/\/$/, '') + '/api';

export const leerSesion = () => { try { return JSON.parse(sessionStorage.getItem('sesion')); } catch { return null; } };

export class ApiError extends Error {
  constructor(mensaje, status, data) { super(mensaje); this.status = status; this.data = data; }
}

async function pedir(metodo, ruta, cuerpo) {
  if (!RAIZ) throw new ApiError('El sitio no está configurado: falta la variable VITE_API_URL.', 0);
  const s = leerSesion();
  let r;
  try {
    r = await fetch(BASE + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(s?.token ? { Authorization: 'Bearer ' + s.token } : {}) },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined
    });
  } catch {
    throw new ApiError('No pudimos conectar con el servidor. Revisa tu conexión e inténtalo otra vez.', 0);
  }
  const data = await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 401 && s) { sessionStorage.removeItem('sesion'); window.dispatchEvent(new Event('sesion:vencida')); }
    throw new ApiError(data?.error || `Error ${r.status}`, r.status, data);
  }
  return data;
}

export const api = {
  get: (ruta) => pedir('GET', ruta),
  post: (ruta, cuerpo = {}) => pedir('POST', ruta, cuerpo),
  put: (ruta, cuerpo) => pedir('PUT', ruta, cuerpo),
  patch: (ruta, cuerpo) => pedir('PATCH', ruta, cuerpo),
  del: (ruta) => pedir('DELETE', ruta)
};
export const mensaje = (e) => (e instanceof ApiError ? e.message : 'Ocurrió un error inesperado.');
