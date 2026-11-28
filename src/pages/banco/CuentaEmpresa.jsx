import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Aviso, Estado } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { codigoOp } from '../../lib/utils.js';
import TarjetaCuenta from '../../components/banco/TarjetaCuenta.jsx';

// F3 paso 3 · Cuenta empresarial de MegaMercado con sus abonos enlazados a cada cliente
export default function CuentaEmpresa() {
  const { usuario } = useAuth();
  const [d, setD] = useState(undefined);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/banco/cuenta-empresa').then(setD).catch((e) => { setD(null); setError(mensaje(e)); }); }, []);
  if (d === null) return <div className="bk-wrap bk-pag"><Aviso tipo="error">{error}</Aviso></div>;
  if (d === undefined) return <div className="bk-wrap bk-pag"><p>Cargando…</p></div>;
  if (!d.cuenta) return <div className="bk-wrap bk-pag"><p className="caja">Tu usuario no tiene cuenta empresarial.</p></div>;
  return (
    <div className="bk-wrap bk-pag">
      <h1>Cuenta empresarial {d.cuenta.numero}</h1>
      <TarjetaCuenta numero={d.cuenta.numero} tipo="empresarial" titular="MegaMercado Perú" saldo={d.cuenta.saldo} />
      <h2>Abonos recibidos</h2>
      <AnimatePresence initial={false}>
        {d.abonos.map((o, i) => (
          <motion.article key={o.id} layout className="caja fila fila--entre" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}>
            <span>Abono {codigoOp(o.id)} · {o.cliente ?? o.referencia} · <b className="bk-mas">+{formatearSoles(o.monto)}</b></span><Estado valor="abonado" />
          </motion.article>
        ))}
      </AnimatePresence>
      <span className="sr">{usuario.nombre}</span>
    </div>
  );
}
