import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { useConfirm } from '../../components/Confirm.jsx';
import { Aviso, Estado } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { codigoOp, formatearFechaISO } from '../../lib/utils.js';

// Consulta: "Mis pedidos". Los pendientes se pagan en la pasarela de Banco Andino.
export default function Consulta() {
  const toast = useToast();
  const confirmar = useConfirm();
  const [pedidos, setPedidos] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(() => api.get('/megamercado/pedidos').then(setPedidos).catch((e) => setError(mensaje(e))), []);
  useEffect(() => { cargar(); }, [cargar]);

  async function cancelar(p) {
    if (!(await confirmar({ titulo: `¿Cancelar el pedido ${p.codigo_seguimiento}?`, texto: 'Aún no está pagado, se eliminará.', ok: 'Sí, cancelar', peligro: true }))) return;
    try { await api.del('/megamercado/pedidos/' + p.id); toast('Pedido cancelado'); await cargar(); } catch (e) { toast(mensaje(e), 'error'); }
  }

  const visibles = (pedidos ?? []).filter((p) => !filtro || p.estado === filtro);
  return (
    <>
      <h1>Mis pedidos</h1>
      <Aviso tipo="error">{error}</Aviso>
      <div className="fila">
        <label className="sr" htmlFor="filtro">Filtrar por estado</label>
        <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todos los estados</option><option>registrado</option><option>atendido</option><option>rechazado</option>
        </select>
        <Link className="btn" to="/catalogo">Nuevo pedido</Link>
        <span className="suave" aria-live="polite">{pedidos ? visibles.length + ' pedido(s)' : 'Cargando…'}</span>
      </div>
      {pedidos && !visibles.length && <p className="caja">Todavía no tienes pedidos. <Link to="/catalogo">Haz tu primer pedido</Link>.</p>}
      <AnimatePresence initial={false}>
        {visibles.map((p) => {
          const editable = p.estado === 'registrado' && p.estado_pago !== 'pagado';
          return (
            <motion.article key={p.id} layout className="caja pedido" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}>
              <div>
                <h2>{p.codigo_seguimiento} <Estado valor={p.estado} /> <Estado valor={p.estado_pago} /></h2>
                <p className="suave">Registrado el {p.fecha_txt} · {p.sede_atencion}</p>
                <p>{p.detalle_pedido}</p>
                <p className="suave">Entrega {formatearFechaISO(p.fecha_entrega)}, {p.franja_horaria} · {p.direccion}, {p.distrito}</p>
                {p.id_operacion && <p className="suave">Pagado con Banco Andino · {codigoOp(p.id_operacion)}</p>}
              </div>
              <div className="pedido__lado">
                <strong>{formatearSoles(p.monto)}</strong>
                {p.estado_pago === 'pendiente' && <Link className="btn btn--chico" to={'/banco/pasarela/' + p.id}>Pagar con Banco Andino</Link>}
                {p.estado_pago === 'pagado' && <Link className="btn btn--chico" to={'/megamercado/comprobante/' + p.id}>Ver boleta</Link>}
                <Link className="btn btn--chico btn--borde" to={`/megamercado/pedido/${p.id}/editar`}>{editable ? 'Editar pedido' : 'Ver detalle'}</Link>
                {p.estado_pago === 'pendiente' && p.estado === 'registrado' && <button className="btn btn--chico btn--peligro" onClick={() => cancelar(p)}>Cancelar</button>}
              </div>
            </motion.article>
          );
        })}
      </AnimatePresence>
    </>
  );
}
