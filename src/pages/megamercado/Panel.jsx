import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/Toast.jsx';
import { useConfirm } from '../../components/Confirm.jsx';
import PedidoForm from '../../components/PedidoForm.jsx';
import { Aviso, Estado } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { turnoActual } from '../../lib/utils.js';

const TURNOS = { manana: 'mañana (6:00 a 14:00)', tarde: 'tarde (14:00 a 22:00)', noche: 'noche (22:00 a 6:00)' };

// Panel CRUD: administrador (siempre) y empleado (solo en su turno; el servidor lo vuelve a validar)
export default function Panel() {
  const { usuario, rolEn } = useAuth();
  const toast = useToast();
  const confirmar = useConfirm();
  const esAdmin = rolEn('megamercado') === 'administrador';
  const puede = esAdmin || usuario.turno === turnoActual();
  const [filas, setFilas] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [q, setQ] = useState('');
  const [editando, setEditando] = useState(null); // null | 'nuevo' | fila
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(() => api.get('/megamercado/panel/pedidos').then(setFilas).catch((e) => toast(mensaje(e), 'error')), [toast]);
  useEffect(() => { cargar(); }, [cargar]);

  async function guardar(d) {
    setGuardando(true);
    try {
      if (editando === 'nuevo') { const r = await api.post('/megamercado/panel/pedidos', d); toast('Pedido creado · ' + r.codigo); }
      else { await api.put('/megamercado/panel/pedidos/' + editando.id, d); toast('Pedido actualizado'); }
      setEditando(null); await cargar();
    } catch (e) { toast(mensaje(e), 'error'); } finally { setGuardando(false); }
  }

  async function eliminar(f) {
    if (f.estado_pago === 'pagado') return toast('Un pedido pagado no se elimina. Cámbialo a "rechazado".', 'error');
    if (!(await confirmar({ titulo: `¿Eliminar el pedido ${f.codigo_seguimiento}?`, texto: 'Esta acción no se puede deshacer.', ok: 'Eliminar', peligro: true }))) return;
    try { await api.del('/megamercado/panel/pedidos/' + f.id); toast('Pedido eliminado'); await cargar(); } catch (e) { toast(mensaje(e), 'error'); }
  }

  const vistas = (filas ?? []).filter((f) => (!filtro || f.estado === filtro) &&
    (f.codigo_seguimiento + ' ' + (f.cliente ?? '') + ' ' + f.nombre_contacto).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <>
      <h1>Panel de pedidos</h1>
      <Aviso tipo={puede ? 'ok' : 'error'}>{puede
        ? (esAdmin ? 'Administrador: puedes crear, editar, cambiar estados y eliminar.' : `Turno ${TURNOS[usuario.turno]}: puedes modificar pedidos.`)
        : `Tu turno es ${TURNOS[usuario.turno]}. Ahora toca el turno ${TURNOS[turnoActual()]}: solo puedes consultar.`}</Aviso>
      <div className="fila">
        <label className="sr" htmlFor="b">Buscar</label>
        <input id="b" placeholder="Buscar por código o cliente…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sr" htmlFor="f">Estado</label>
        <select id="f" value={filtro} onChange={(e) => setFiltro(e.target.value)}><option value="">Todos</option><option>registrado</option><option>atendido</option><option>rechazado</option></select>
        {puede && <button className="btn" onClick={() => setEditando('nuevo')}>Nuevo pedido</button>}
      </div>
      <AnimatePresence>
        {editando && (
          <motion.section className="caja" key="form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
            <h2>{editando === 'nuevo' ? 'Nuevo pedido' : 'Editar ' + editando.codigo_seguimiento}</h2>
            <PedidoForm inicial={editando === 'nuevo' ? undefined : editando} fechaOriginal={editando?.fecha_entrega} mostrarEstado onGuardar={guardar} guardando={guardando} textoBoton="Guardar" />
            <button className="btn btn--borde" onClick={() => setEditando(null)}>Cancelar</button>
          </motion.section>
        )}
      </AnimatePresence>
      <div className="tabla-wrap">
        <table>
          <thead><tr><th>Código</th><th>Cliente</th><th>Entrega</th><th>Monto</th><th>Pago</th><th>Estado</th><th><span className="sr">Acciones</span></th></tr></thead>
          <tbody>
            <AnimatePresence initial={false}>
              {vistas.map((f) => (
                <motion.tr key={f.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <td>{f.codigo_seguimiento}</td><td>{f.cliente ?? f.nombre_contacto}</td><td>{f.distrito} · {f.franja_horaria}</td>
                  <td>{formatearSoles(f.monto)}</td><td><Estado valor={f.estado_pago} /></td><td><Estado valor={f.estado} /></td>
                  <td className="acciones">{puede && <>
                    <button className="btn btn--chico btn--borde" onClick={() => setEditando(f)}>Editar</button>
                    <button className="btn btn--chico btn--peligro" onClick={() => eliminar(f)}>Eliminar</button></>}</td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {filas && !vistas.length && <tr><td colSpan="7">No hay pedidos con ese filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
