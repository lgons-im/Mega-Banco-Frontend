import { createContext, useContext, useEffect, useState } from 'react';
import { api, ApiError, leerSesion } from '../api/client.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);

  // Si el servidor dice que el token venció, se cierra la sesión en pantalla
  useEffect(() => { const f = () => setSesion(null); window.addEventListener('sesion:vencida', f); return () => window.removeEventListener('sesion:vencida', f); }, []);

  // 1 usuario · 1 login · varios roles (usuario_rol)
  async function iniciarSesion(correo, contrasena) {
    try {
      const s = await api.post('/auth/login', { correo, contrasena });
      sessionStorage.setItem('sesion', JSON.stringify(s));
      setSesion(s);
      return s;
    } catch (e) { if (e instanceof ApiError && e.status === 401) return null; throw e; }
  }
  const registrarUsuario = (nombre, correo, contrasena) => api.post('/auth/registro', { nombre, correo, contrasena });
  function cerrarSesion() { sessionStorage.removeItem('sesion'); setSesion(null); }
  const actualizarUsuario = (cambios) => {
    const s = { ...sesion, usuario: { ...sesion.usuario, ...cambios } };
    sessionStorage.setItem('sesion', JSON.stringify(s)); setSesion(s);
  };
  const rolEn = (modulo) => sesion?.roles.find((r) => r.modulo === modulo)?.rol ?? null;
  const tieneRol = (modulo, ...roles) => { const r = rolEn(modulo); return !!r && (roles.length === 0 || roles.includes(r)); };

  return (
    <Ctx.Provider value={{ sesion, usuario: sesion?.usuario, roles: sesion?.roles ?? [], iniciarSesion, registrarUsuario, cerrarSesion, actualizarUsuario, rolEn, tieneRol }}>
      {children}
    </Ctx.Provider>
  );
}
