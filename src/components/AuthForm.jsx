import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { mensaje } from '../api/client.js';
import { Aviso, Campo } from './ui.jsx';

// Mismo login para las dos plataformas (1 usuario · 1 login · varios roles); cada sitio lo muestra con su propio diseño
export default function AuthForm({ destino }) {
  const { sesion, iniciarSesion, registrarUsuario } = useAuth();
  const ir = useNavigate();
  const { state } = useLocation();
  const [tab, setTab] = useState('login');
  const [aviso, setAviso] = useState(state?.aviso ? { tipo: 'info', texto: state.aviso } : null);
  const [cargando, setCargando] = useState(false);
  const [f, setF] = useState({ nombre: '', correo: '', contrasena: '', repetir: '' });
  const cambiar = (e) => setF({ ...f, [e.target.name]: e.target.value });

  if (sesion) return <Navigate to={state?.desde ?? destino(sesion)} replace />;

  async function entrar(e) {
    e.preventDefault();
    if (!f.correo.trim() || !f.contrasena) return setAviso({ tipo: 'error', texto: 'Ingresa tu correo y tu contraseña.' });
    setCargando(true);
    try {
      const s = await iniciarSesion(f.correo.trim(), f.contrasena);
      if (!s) return setAviso({ tipo: 'error', texto: 'Correo o contraseña incorrectos.' });
      ir(state?.desde ?? destino(s), { replace: true });
    } catch (err) { setAviso({ tipo: 'error', texto: mensaje(err) }); } finally { setCargando(false); }
  }

  async function crear(e) {
    e.preventDefault();
    if (f.contrasena !== f.repetir) return setAviso({ tipo: 'error', texto: 'Las contraseñas no coinciden.' });
    setCargando(true);
    try {
      await registrarUsuario(f.nombre.trim(), f.correo.trim(), f.contrasena);
      setTab('login'); setF({ ...f, contrasena: '', repetir: '' });
      setAviso({ tipo: 'ok', texto: 'Cuenta creada. Ahora inicia sesión.' });
    } catch (err) { setAviso({ tipo: 'error', texto: mensaje(err) }); } finally { setCargando(false); }
  }

  return (
    <>
      <div role="tablist" className="tabs">
        {[['login', 'Ingresar'], ['cuenta', 'Crear cuenta']].map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setAviso(null); }}>{t}</button>
        ))}
      </div>
      <Aviso tipo={aviso?.tipo}>{aviso?.texto}</Aviso>
      {tab === 'login' ? (
        <form onSubmit={entrar} noValidate>
          <Campo id="correo" label="Correo"><input id="correo" name="correo" type="email" autoComplete="username" value={f.correo} onChange={cambiar} /></Campo>
          <Campo id="contrasena" label="Contraseña"><input id="contrasena" name="contrasena" type="password" autoComplete="current-password" value={f.contrasena} onChange={cambiar} /></Campo>
          <button className="btn" disabled={cargando}>{cargando ? 'Ingresando...' : 'Ingresar'}</button>
        </form>
      ) : (
        <form onSubmit={crear} noValidate>
          <Campo id="nombre" label="Nombre completo"><input id="nombre" name="nombre" value={f.nombre} onChange={cambiar} /></Campo>
          <Campo id="correo2" label="Correo"><input id="correo2" name="correo" type="email" value={f.correo} onChange={cambiar} /></Campo>
          <Campo id="contrasena2" label="Contraseña"><input id="contrasena2" name="contrasena" type="password" autoComplete="new-password" value={f.contrasena} onChange={cambiar} /></Campo>
          <Campo id="repetir" label="Repite la contraseña"><input id="repetir" name="repetir" type="password" autoComplete="new-password" value={f.repetir} onChange={cambiar} /></Campo>
          <button className="btn" disabled={cargando}>{cargando ? 'Creando...' : 'Crear cuenta'}</button>
        </form>
      )}
    </>
  );
}
