// HU-17.3 · El repartidor ve solo los pedidos PAGADOS y los despacha
import { useCallback, useState } from 'react';
import { usePolling } from '../../hooks/usePolling.js';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { Estado } from '../../components/ui.jsx';
import { codigoOp, formatearFechaISO } from '../../lib/utils.js';

export default function Reparto() {
  const toast = useToast();
  const [filas, setFilas] = useState(null);
  const [cargando, setCargando] = useState(null);

  const cargar = useCallback(() => api.get('/megamercado/reparto').then(setFilas).catch((e) => toast(mensaje(e), 'error')), [toast]);
  usePolling(cargar, 15000);

  async function despachar(f) {
    setCargando(f.id);
    try { await api.post(`/megamercado/reparto/${f.id}/despachar`); toast('Pedido ' + f.codigo_seguimiento + ' despachado'); await cargar(); }
    catch (e) { toast(mensaje(e), 'error'); await cargar(); } finally { setCargando(null); }
  }

  return (
    <>
      <h1>Pedidos pagados</h1>
      <p className="suave">Solo aparecen pedidos ya cobrados por Banco Andino. Se actualiza solo cada 15 segundos.</p>
      <div className="tabla-wrap">
        <table>
          <thead><tr><th>Pedido</th><th>Cliente</th><th>Dirección</th><th>Entrega</th><th>Pago</th><th>Estado</th><th><span className="sr">Acción</span></th></tr></thead>
          <tbody>
            <AnimatePresence initial={false}>
              {(filas ?? []).map((f) => (
                <motion.tr key={f.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <td>{f.codigo_seguimiento}</td><td>{f.cliente}</td><td>{f.direccion}, {f.distrito}</td>
                  <td>{formatearFechaISO(f.fecha_entrega)} · {f.franja_horaria}</td><td>{codigoOp(f.id_operacion)}</td>
                  <td>{f.estado === 'registrado' ? <Estado valor="por despachar" /> : <Estado valor="despachado" />}</td>
                  <td>{f.estado === 'registrado' && <button className="btn btn--chico" disabled={cargando === f.id} onClick={() => despachar(f)}>{cargando === f.id ? 'Guardando...' : 'Despachar'}</button>}</td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {filas && !filas.length && <tr><td colSpan="7">No hay pedidos pagados todavía.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
