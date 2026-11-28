// Panel CRUD de cuentas (cajera): crear cuenta para un cliente, cambiar tipo y eliminar si no tiene movimientos
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { useConfirm } from '../../components/Confirm.jsx';
import { Campo, Estado } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';

export default function PanelBanco() {
  const toast = useToast();
  const confirmar = useConfirm();
  const [filas, setFilas] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [q, setQ] = useState('');
  const [nueva, setNueva] = useState({ id_usuario: '', tipo: 'ahorros' });
  const [editId, setEditId] = useState(null);
  const [tipoEd, setTipoEd] = useState('ahorros');

  const cargar = useCallback(() => api.get('/banco/panel/cuentas').then(setFilas).catch((e) => toast(mensaje(e), 'error')), [toast]);
  useEffect(() => { cargar(); api.get('/banco/panel/clientes').then(setClientes).catch(() => {}); }, [cargar]);

  async function crear(e) {
    e.preventDefault();
    if (!nueva.id_usuario) return toast('Elige el titular.', 'error');
    try { const c = await api.post('/banco/panel/cuentas', { ...nueva, id_usuario: Number(nueva.id_usuario) }); toast('Cuenta creada · ' + c.numero); await cargar(); } catch (er) { toast(mensaje(er), 'error'); }
  }
  async function guardar(f) { try { await api.patch('/banco/panel/cuentas/' + f.id, { tipo: tipoEd }); toast('Cuenta actualizada'); setEditId(null); await cargar(); } catch (er) { toast(mensaje(er), 'error'); } }
  async function eliminar(f) {
    if (!(await confirmar({ titulo: `¿Eliminar la cuenta ${f.numero}?`, texto: 'Solo se puede si no tiene operaciones ni tickets.', ok: 'Eliminar', peligro: true }))) return;
    try { await api.del('/banco/panel/cuentas/' + f.id); toast('Cuenta eliminada'); await cargar(); } catch (er) { toast(mensaje(er), 'error'); }
  }

  const vistas = (filas ?? []).filter((f) => (f.numero + ' ' + f.titular).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="bk-wrap bk-pag">
      <h1>Panel de cuentas</h1>
      <form onSubmit={crear} className="caja fila fila--fin" noValidate>
        <Campo id="tit" label="Titular"><select id="tit" value={nueva.id_usuario} onChange={(e) => setNueva({ ...nueva, id_usuario: e.target.value })}><option value="">Elige un cliente</option>{clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo>
        <Campo id="tp" label="Tipo"><select id="tp" value={nueva.tipo} onChange={(e) => setNueva({ ...nueva, tipo: e.target.value })}><option value="ahorros">Ahorros</option><option value="corriente">Corriente</option></select></Campo>
        <button className="btn">Crear cuenta</button>
      </form>
      <div className="fila"><label className="sr" htmlFor="bq">Buscar</label><input id="bq" placeholder="Buscar por número o titular…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="tabla-wrap"><table>
        <thead><tr><th>Cuenta</th><th>Titular</th><th>Tipo</th><th>Saldo</th><th>Operaciones</th><th><span className="sr">Acciones</span></th></tr></thead>
        <tbody>
          <AnimatePresence initial={false}>
            {vistas.map((f) => (
              <motion.tr key={f.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <td>{f.numero}</td><td>{f.titular}</td>
                <td>{editId === f.id ? <select aria-label="Tipo" value={tipoEd} onChange={(e) => setTipoEd(e.target.value)}><option value="ahorros">ahorros</option><option value="corriente">corriente</option></select> : f.tipo}</td>
                <td>{formatearSoles(f.saldo)}</td><td>{f.n_ops} <Estado valor="activa" /></td>
                <td className="acciones">{f.tipo === 'empresarial' ? <span className="suave">protegida</span> : editId === f.id ? (<>
                  <button className="btn btn--chico" onClick={() => guardar(f)}>Guardar</button><button className="btn btn--chico btn--borde" onClick={() => setEditId(null)}>Cancelar</button></>) : (<>
                  <button className="btn btn--chico btn--borde" onClick={() => { setEditId(f.id); setTipoEd(f.tipo); }}>Editar</button>
                  <button className="btn btn--chico btn--peligro" onClick={() => eliminar(f)}>Eliminar</button></>)}</td>
              </motion.tr>
            ))}
          </AnimatePresence>
          {filas && !vistas.length && <tr><td colSpan="6">No hay cuentas.</td></tr>}
        </tbody>
      </table></div>
    </div>
  );
}
