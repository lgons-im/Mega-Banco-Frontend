import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../api/client.js';
import { ETIQUETA_OP, Estado } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { codigoOp } from '../../lib/utils.js';

export default function Movimientos() {
  const [params, setParams] = useSearchParams();
  const [cuentas, setCuentas] = useState(null);
  const [ops, setOps] = useState([]);
  const idSel = Number(params.get('cuenta')) || cuentas?.[0]?.id;
  const cta = cuentas?.find((c) => c.id === idSel);

  useEffect(() => { api.get('/banco/cuentas').then(setCuentas).catch(() => setCuentas([])); }, []);
  useEffect(() => { if (cta) api.get(`/banco/cuentas/${cta.id}/movimientos`).then(setOps).catch(() => setOps([])); }, [cta?.id]); // eslint-disable-line

  if (cuentas && !cuentas.length) return <div className="bk-wrap bk-pag"><h1>Movimientos</h1><p className="caja">No tienes cuentas todavía.</p></div>;
  return (
    <div className="bk-wrap bk-pag">
      <h1>Movimientos {cta && '· ' + cta.numero}</h1>
      {cuentas?.length > 1 && (
        <div className="fila"><label htmlFor="c">Cuenta</label>
          <select id="c" value={idSel} onChange={(e) => setParams({ cuenta: e.target.value })}>{cuentas.map((c) => <option key={c.id} value={c.id}>{c.numero}</option>)}</select></div>
      )}
      <AnimatePresence initial={false}>
        {ops.map((o, i) => {
          const e = ETIQUETA_OP[o.tipo];
          return (
            <motion.article key={o.id} layout className="caja fila fila--entre" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}>
              <span>{e.nombre} {codigoOp(o.id)} · <b className={e.signo === '+' ? 'bk-mas' : 'bk-menos'}>{e.signo}{formatearSoles(o.monto)}</b>{o.referencia ? ' · ' + o.referencia : ''}<small className="suave"> · {o.fecha}</small></span><Estado valor={e.texto} />
            </motion.article>
          );
        })}
      </AnimatePresence>
      {cta && <article className="caja fila fila--entre"><span>Saldo disponible <b>{formatearSoles(cta.saldo)}</b></span><Estado valor="activa" /></article>}
    </div>
  );
}
