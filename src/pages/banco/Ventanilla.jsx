// VENTANILLA de la cajera: atiende la cola de tickets y los despacha (o los rechaza con motivo)
import { useCallback, useState } from 'react';
import { usePolling } from '../../hooks/usePolling.js';
import { AnimatePresence, motion } from 'framer-motion';
import { api, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { Campo, Estado } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { codigoOp } from '../../lib/utils.js';

const MOTIVOS = ['Documento de identidad no coincide', 'No se recibió el efectivo', 'Saldo insuficiente para el retiro', 'Cliente no se presentó', 'Otro'];
const TABS = [['en_espera', 'En espera'], ['en_atencion', 'En atención'], ['cerradas', 'Atendidas hoy']];

function Ticket({ s, yo, ocupado, onAtender, onConfirmar, onLiberar, onRechazar }) {
  const [rech, setRech] = useState(false);
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [otro, setOtro] = useState('');
  const mio = s.estado === 'en_atencion' && s.id_cajero === yo;
  return (
    <motion.article layout className={'caja bk-tk bk-ticket--' + s.estado} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 80, transition: { duration: 0.25 } }}>
      <div className="bk-tk__cab">
        <b className="bk-ticket__n">{s.ticket}</b>
        <span className={'bk-tag bk-tag--' + s.tipo}>{s.tipo === 'deposito' ? 'Depósito' : 'Retiro'}</span>
        <Estado valor={s.estado} /><small className="suave">{s.hora}</small>
      </div>
      <p className="bk-tk__monto">{formatearSoles(s.monto)}</p>
      <p><b>{s.cliente}</b> · DNI {s.dni ?? '—'}<br /><span className="suave">Cuenta {s.numero} · saldo {formatearSoles(s.saldo)}</span></p>
      {s.estado === 'en_atencion' && !mio && <p className="suave">Lo atiende {s.cajera}.</p>}
      {s.motivo && <p className="suave">Motivo: {s.motivo}</p>}
      {s.id_operacion && <p className="suave">Operación {codigoOp(s.id_operacion)}</p>}
      {s.estado === 'en_espera' && <button className="btn" disabled={ocupado} onClick={() => onAtender(s)}>Atender</button>}
      {mio && !rech && (
        <div className="fila">
          <button className="btn" disabled={ocupado} onClick={() => onConfirmar(s)}>{s.tipo === 'deposito' ? 'Confirmar depósito y despachar' : 'Entregar retiro y despachar'}</button>
          <button className="btn btn--peligro btn--chico" onClick={() => setRech(true)}>Rechazar</button>
          <button className="btn btn--borde btn--chico" disabled={ocupado} onClick={() => onLiberar(s)}>Devolver a la cola</button>
        </div>
      )}
      <AnimatePresence>
        {mio && rech && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
            <Campo id={'mot' + s.id} label="Motivo del rechazo"><select id={'mot' + s.id} value={motivo} onChange={(e) => setMotivo(e.target.value)}>{MOTIVOS.map((m) => <option key={m}>{m}</option>)}</select></Campo>
            {motivo === 'Otro' && <Campo id={'otro' + s.id} label="Detalle"><input id={'otro' + s.id} value={otro} onChange={(e) => setOtro(e.target.value)} maxLength={100} /></Campo>}
            <div className="fila"><button className="btn btn--peligro btn--chico" disabled={ocupado} onClick={() => onRechazar(s, motivo === 'Otro' ? otro : motivo)}>Confirmar rechazo</button><button className="btn btn--borde btn--chico" onClick={() => setRech(false)}>Volver</button></div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export default function Ventanilla() {
  const toast = useToast();
  const [cola, setCola] = useState(null);
  const [yo, setYo] = useState(null);
  const [tab, setTab] = useState('en_espera');
  const [ocupado, setOcupado] = useState(false);
  const [rec, setRec] = useState([]);
  const [pres, setPres] = useState({ numero: '', tipo: 'deposito', monto: '' });
  const [cta, setCta] = useState(null);
  const [errP, setErrP] = useState('');

  const cargar = useCallback(async () => {
    try { const r = await api.get('/banco/ventanilla/cola'); setCola(r.filas); setYo(r.yo); setRec(await api.get('/banco/ventanilla/recientes')); } catch (e) { toast(mensaje(e), 'error'); }
  }, [toast]);
  usePolling(cargar, 8000);   // la cola se refresca sola

  const accion = (fn, okMsg) => async (...a) => {
    setOcupado(true);
    try { const r = await fn(...a); if (okMsg) toast(okMsg(r, ...a)); } catch (e) { toast(mensaje(e), 'error'); } finally { setOcupado(false); await cargar(); }
  };
  const atender = accion((s) => api.post(`/banco/ventanilla/solicitudes/${s.id}/atender`).then((r) => { setTab('en_atencion'); return r; }), (r) => `Atendiendo ${r.ticket}`);
  const confirmar = accion((s) => api.post(`/banco/ventanilla/solicitudes/${s.id}/confirmar`), (r, s) => `${s.ticket} despachado · ${codigoOp(r.id_operacion)}`);
  const liberar = accion((s) => api.post(`/banco/ventanilla/solicitudes/${s.id}/liberar`), (_, s) => `${s.ticket} devuelto a la cola`);
  const rechazar = accion((s, motivo) => api.post(`/banco/ventanilla/solicitudes/${s.id}/rechazar`, { motivo }), (_, s) => `${s.ticket} rechazado`);
  const siguiente = () => { const s = (cola ?? []).find((x) => x.estado === 'en_espera'); s ? atender(s) : toast('No hay tickets en espera.'); };

  async function buscar(e) {
    e.preventDefault(); setCta(null); setErrP('');
    try { setCta(await api.get('/banco/ventanilla/cuenta?numero=' + encodeURIComponent(pres.numero.trim()))); } catch (er) { setErrP(mensaje(er)); }
  }
  async function registrar(e) {
    e.preventDefault();
    const m = Number(pres.monto);
    if (!(m >= 1 && m <= 50000)) return setErrP('Monto entre S/ 1 y S/ 50,000.');
    setErrP(''); setOcupado(true);
    try { const r = await api.post('/banco/ventanilla/operacion', { idCuenta: cta.id, tipo: pres.tipo, monto: m }); toast('Operación registrada · ' + codigoOp(r.id_operacion)); setCta(null); setPres({ ...pres, numero: '', monto: '' }); await cargar(); }
    catch (er) { setErrP(mensaje(er)); } finally { setOcupado(false); }
  }

  const filas = cola ?? [];
  const lista = tab === 'cerradas' ? filas.filter((s) => ['atendida', 'rechazada'].includes(s.estado)).reverse() : filas.filter((s) => s.estado === tab);
  const n = (e) => filas.filter((s) => s.estado === e).length;

  return (
    <div className="bk-wrap bk-pag">
      <div className="fila fila--entre"><h1>Ventanilla · atención</h1><button className="btn" onClick={siguiente} disabled={ocupado || !n('en_espera')}>Llamar siguiente ({n('en_espera')})</button></div>
      <div role="tablist" className="tabs bk-tabs">
        {TABS.map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}{k !== 'cerradas' && <span className="bk-n">{n(k)}</span>}</button>)}
      </div>
      <div className="bk-cola">
        <AnimatePresence mode="popLayout" initial={false}>
          {lista.map((s) => <Ticket key={s.id} s={s} yo={yo} ocupado={ocupado} onAtender={atender} onConfirmar={confirmar} onLiberar={liberar} onRechazar={rechazar} />)}
        </AnimatePresence>
        {cola && !lista.length && <p className="caja">{tab === 'en_espera' ? 'No hay clientes esperando. ¡Cola al día!' : tab === 'en_atencion' ? 'No tienes tickets en atención.' : 'Aún no hay tickets cerrados hoy.'}</p>}
      </div>

      <h2>Atención presencial</h2>
      <p className="suave">Para clientes que llegan sin ticket: busca la cuenta y registra la operación.</p>
      <form onSubmit={buscar} noValidate className="fila fila--fin">
        <Campo id="numero" label="Número de cuenta" error={!cta ? errP : ''}><input id="numero" placeholder="001-0004587" value={pres.numero} onChange={(e) => setPres({ ...pres, numero: e.target.value })} /></Campo>
        <button className="btn btn--borde">Buscar cuenta</button>
      </form>
      <AnimatePresence>
        {cta && (
          <motion.form key="pr" onSubmit={registrar} noValidate className="caja" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p>Titular: <b>{cta.titular}</b> · DNI {cta.dni ?? '—'} · Cuenta {cta.numero} · saldo {formatearSoles(cta.saldo)}</p>
            <div className="grid2">
              <Campo id="ptipo" label="Operación"><select id="ptipo" value={pres.tipo} onChange={(e) => setPres({ ...pres, tipo: e.target.value })}><option value="deposito">Depósito</option><option value="retiro">Retiro</option></select></Campo>
              <Campo id="pmonto" label="Monto (S/)" error={errP}><input id="pmonto" type="number" step="0.01" min="1" value={pres.monto} onChange={(e) => setPres({ ...pres, monto: e.target.value })} /></Campo>
            </div>
            <button className="btn" disabled={ocupado}>{ocupado ? 'Guardando...' : 'Registrar operación'}</button>
          </motion.form>
        )}
      </AnimatePresence>

      <h2>Últimas operaciones de ventanilla</h2>
      <div className="tabla-wrap"><table>
        <thead><tr><th>Hora</th><th>Cuenta</th><th>Titular</th><th>Operación</th><th>Monto</th></tr></thead>
        <tbody>{rec.map((r) => <tr key={r.id}><td>{r.hora}</td><td>{r.numero}</td><td>{r.titular}</td><td><Estado valor={r.tipo === 'deposito' ? 'depositado' : 'retirado'} /></td><td>{formatearSoles(r.monto)}</td></tr>)}
          {!rec.length && <tr><td colSpan="5">Sin operaciones todavía.</td></tr>}</tbody>
      </table></div>
    </div>
  );
}
