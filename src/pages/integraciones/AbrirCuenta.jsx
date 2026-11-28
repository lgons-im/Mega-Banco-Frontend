// F1 · HU-17.1 · El cliente abre su cuenta; el depósito se pide como ticket y lo despacha la cajera
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/Toast.jsx';
import { Campo } from '../../components/ui.jsx';
import TarjetaCuenta from '../../components/banco/TarjetaCuenta.jsx';

export default function AbrirCuenta() {
  const { usuario, actualizarUsuario } = useAuth();
  const toast = useToast();
  const [dni, setDni] = useState(usuario.dni ?? '');
  const [tipo, setTipo] = useState('ahorros');
  const [err, setErr] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [nueva, setNueva] = useState(null);

  async function abrir(e) {
    e.preventDefault();
    if (!/^\d{8}$/.test(dni)) return setErr('El DNI tiene 8 dígitos.');
    setErr(''); setGuardando(true);
    try {
      const c = await api.post('/banco/cuentas', { tipo, dni });
      if (!usuario.dni) actualizarUsuario({ dni });
      setNueva(c); toast('Cuenta abierta · ' + c.numero);
    } catch (e2) { toast(mensaje(e2), 'error'); } finally { setGuardando(false); }
  }

  return (
    <div className="bk-wrap bk-pag">
      <h1>Abrir cuenta {tipo === 'corriente' ? 'corriente' : 'de ahorros'}</h1>
      <div className="bk-dos">
        <AnimatePresence mode="wait">
          {nueva ? (
            <motion.div key="ok" className="caja bk-exito" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <svg viewBox="0 0 52 52" width="64" height="64" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none" stroke="#12805C" strokeWidth="3" />
                <motion.path d="M14 27l8 8 16-17" fill="none" stroke="#12805C" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.2 }} /></svg>
              <h2>¡Cuenta abierta!</h2>
              <p>Tu número es <b>{nueva.numero}</b>. Para ponerle saldo, pide un depósito: la cajera te atiende en ventanilla.</p>
              <div className="fila">
                <Link className="btn" to={`/banco/solicitudes?cuenta=${nueva.id}&tipo=deposito`}>Pedir mi primer depósito</Link>
                <Link className="btn btn--borde" to="/banco/mis-cuentas">Ver mis cuentas</Link>
              </div>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={abrir} noValidate className="caja grid2" exit={{ opacity: 0, x: -30 }}>
              <Campo id="titular" label="Titular" precargado><input id="titular" className="pre" value={usuario.nombre} readOnly /></Campo>
              <Campo id="dni" label="DNI" precargado={!!usuario.dni} error={err}>
                <input id="dni" className={usuario.dni ? 'pre' : ''} value={dni} readOnly={!!usuario.dni} inputMode="numeric" maxLength={8} onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))} aria-invalid={!!err} />
              </Campo>
              <Campo id="tipo" label="Tipo"><select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="ahorros">Ahorros</option><option value="corriente">Corriente</option></select></Campo>
              <Campo id="moneda" label="Moneda"><input id="moneda" value="Soles" disabled /></Campo>
              <div className="campo--ancho"><button className="btn" disabled={guardando}>{guardando ? 'Guardando...' : 'Abrir cuenta'}</button></div>
            </motion.form>
          )}
        </AnimatePresence>
        <div className="bk-prev" aria-hidden="true"><TarjetaCuenta numero={nueva?.numero ?? '001-0000000'} tipo={tipo} titular={usuario.nombre} saldo={0} flotar /></div>
      </div>
    </div>
  );
}
