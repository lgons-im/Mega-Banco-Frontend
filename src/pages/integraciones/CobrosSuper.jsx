// F3 · HU-17.4 · El administrador de MegaMercado ve los abonos de cada día
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { Aviso } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';

export default function CobrosSuper() {
  const [filas, setFilas] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/megamercado/cobros').then(setFilas).catch((e) => setError(mensaje(e))); }, []);

  const max = Math.max(1, ...(filas ?? []).map((f) => f.total));
  return (
    <>
      <h1>Cobros por día</h1>
      <Aviso tipo="error">{error}</Aviso>
      {filas && !filas.length && <p className="caja">Aún no hay cobros en la cuenta empresarial.</p>}
      <ul className="barras" aria-label="Cobros por día">
        {(filas ?? []).map((f, i) => (
          <li key={f.dia}><span>{f.dia}</span>
            <span className="barra"><motion.i initial={{ width: 0 }} animate={{ width: (f.total / max) * 100 + '%' }} transition={{ duration: 0.8, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] }} /></span>
            <b>{formatearSoles(f.total)}</b></li>
        ))}
      </ul>
      {filas?.length > 0 && <p className="suave">Total cobrado: <b>{formatearSoles(filas.reduce((a, f) => a + f.total, 0))}</b></p>}
    </>
  );
}
