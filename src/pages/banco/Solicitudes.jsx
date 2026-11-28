// El cliente pide un depósito o retiro: recibe un TICKET y la cajera lo atiende en ventanilla
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { Campo, Estado } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';

export default function Solicitudes() {
  const toast = useToast();
  const [params] = useSearchParams();
  const [cuentas, setCuentas] = useState(null);
  const [lista, setLista] = useState(null);
  const [f, setF] = useState({ idCuenta: params.get('cuenta') ?? '', tipo: params.get('tipo') ?? 'deposito', monto: params.get('monto') ?? '' });
  const [err, setErr] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(() => api.get('/banco/solicitudes').then(setLista).catch(() => {}), []);
  useEffect(() => {
    api.get('/banco/cuentas').then((c) => { setCuentas(c); setF((x) => ({ ...x, idCuenta: x.idCuenta || String(c[0]?.id ?? '') })); }).catch(() => setCuentas([]));
    cargar(); const t = setInterval(cargar, 10000); return () => clearInterval(t);   // se actualiza solo: ves cuándo te atienden
  }, [cargar]);

  async function pedir(e) {
    e.preventDefault();
    const m = Number(f.monto);
    if (!(m >= 1 && m <= 50000)) return setErr('El monto debe estar entre S/ 1 y S/ 50,000.');
    setErr(''); setEnviando(true);
    try {
      const s = await api.post('/banco/solicitudes', { idCuenta: Number(f.idCuenta), tipo: f.tipo, monto: m });
      toast(`Ticket ${s.ticket} generado. Acércate a ventanilla.`); setF({ ...f, monto: '' }); await cargar();
    } catch (e2) { setErr(mensaje(e2)); } finally { setEnviando(false); }
  }
  async function cancelar(s) { try { await api.post(`/banco/solicitudes/${s.id}/cancelar`); toast('Ticket ' + s.ticket + ' cancelado'); await cargar(); } catch (e) { toast(mensaje(e), 'error'); } }

  if (cuentas && !cuentas.length) return <div className="bk-wrap bk-pag"><h1>Solicitudes a ventanilla</h1><p className="caja">Primero abre una cuenta para poder pedir un depósito o retiro.</p></div>;
  return (
    <div className="bk-wrap bk-pag">
      <h1>Solicitudes a ventanilla</h1>
      <p className="suave">Pide tu ticket desde aquí y lleva tu efectivo (o tu DNI para retirar) a ventanilla. La cajera atiende los tickets por orden de llegada.</p>
      <form onSubmit={pedir} noValidate className="caja grid2">
        <Campo id="cta" label="Cuenta"><select id="cta" value={f.idCuenta} onChange={(e) => setF({ ...f, idCuenta: e.target.value })}>{(cuentas ?? []).map((c) => <option key={c.id} value={c.id}>{c.numero} · {formatearSoles(c.saldo)}</option>)}</select></Campo>
        <Campo id="tp" label="Operación"><select id="tp" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}><option value="deposito">Depósito</option><option value="retiro">Retiro</option></select></Campo>
        <Campo id="mo" label="Monto (S/)" error={err}><input id="mo" type="number" min="1" step="0.01" value={f.monto} onChange={(e) => setF({ ...f, monto: e.target.value })} aria-invalid={!!err} /></Campo>
        <div className="campo--ancho"><button className="btn" disabled={enviando}>{enviando ? 'Generando...' : 'Generar ticket'}</button></div>
      </form>

      <h2>Mis tickets</h2>
      {lista && !lista.length && <p className="caja">Aún no has generado tickets.</p>}
      <AnimatePresence initial={false}>
        {(lista ?? []).map((s) => (
          <motion.article key={s.id} layout className={'caja bk-ticket bk-ticket--' + s.estado} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }}>
            <b className="bk-ticket__n">{s.ticket}</b>
            <div><strong>{s.tipo === 'deposito' ? 'Depósito' : 'Retiro'} · {formatearSoles(s.monto)}</strong><p className="suave">Cuenta {s.numero} · {s.fecha}{s.motivo ? ' · Motivo: ' + s.motivo : ''}</p></div>
            <Estado valor={s.estado} />
            {s.estado === 'en_espera' && <button className="btn btn--chico btn--peligro" onClick={() => cancelar(s)}>Cancelar</button>}
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  );
}
