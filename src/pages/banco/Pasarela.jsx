// PASARELA DE PAGO de Banco Andino: MegaMercado envía aquí al cliente; paga con su cuenta y regresa a su boleta
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, ApiError, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { Aviso } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { codigoOp } from '../../lib/utils.js';
import LogoBA from '../../components/banco/LogoBA.jsx';

export default function Pasarela() {
  const { idPedido } = useParams();
  const toast = useToast();
  const ir = useNavigate();
  const [d, setD] = useState(undefined);
  const [error, setError] = useState('');
  const [cuenta, setCuenta] = useState('');
  const [pagando, setPagando] = useState(false);
  const [falta, setFalta] = useState(null);
  const [ok, setOk] = useState(null);
  const [seg, setSeg] = useState(6);

  useEffect(() => {
    api.get('/banco/pasarela/' + idPedido).then((r) => { setD(r); setCuenta(String(r.cuentas.find((c) => c.saldo >= r.pedido.total)?.id ?? r.cuentas[0]?.id ?? '')); })
      .catch((e) => { setD(null); setError(mensaje(e)); });
  }, [idPedido]);
  // Tras pagar, vuelve solo a la boleta de MegaMercado
  useEffect(() => {
    if (!ok) return;
    if (seg <= 0) return ir('/megamercado/comprobante/' + idPedido);
    const t = setTimeout(() => setSeg((s) => s - 1), 1000); return () => clearTimeout(t);
  }, [ok, seg, ir, idPedido]);

  async function pagar() {
    setPagando(true); setFalta(null);
    try { const r = await api.post(`/banco/pasarela/${idPedido}/pagar`, { idCuenta: Number(cuenta) }); setOk(r); }
    catch (e) {
      if (e instanceof ApiError && e.data?.saldoInsuficiente) setFalta(e.data.faltante ?? Math.max(0, d.pedido.total - (d.cuentas.find((c) => String(c.id) === cuenta)?.saldo ?? 0)));
      else if (e instanceof ApiError && e.data?.yaPagado) { toast(e.message, 'error'); ir('/megamercado/comprobante/' + idPedido); }
      else toast(mensaje(e), 'error');
    } finally { setPagando(false); }
  }

  if (d === undefined) return <div className="bk-wrap bk-pag"><p>Cargando pasarela…</p></div>;
  if (d === null) return <div className="bk-wrap bk-pag"><Aviso tipo="error">{error}</Aviso><Link className="btn" to="/megamercado/mis-pedidos">Volver a MegaMercado</Link></div>;
  const { pedido: p, cuentas } = d;
  const sel = cuentas.find((c) => String(c.id) === cuenta);

  return (
    <div className="bk-wrap bk-pag">
      <div className="bk-pasarela">
        <div className="bk-pasarela__cab"><LogoBA claro={false} /><span>Pago seguro · Pasarela Banco Andino</span></div>
        <AnimatePresence mode="wait">
          {ok ? (
            <motion.div key="ok" className="bk-exito" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <svg viewBox="0 0 52 52" width="84" height="84" aria-hidden="true"><motion.circle cx="26" cy="26" r="24" fill="#E4F6EE" stroke="#12805C" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                <motion.path d="M14 27l8 8 16-17" fill="none" stroke="#12805C" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.35 }} /></svg>
              <h2>¡Pago exitoso!</h2>
              <p>Operación <b>{codigoOp(ok.id_operacion)}</b> · {formatearSoles(p.total)} abonados a MegaMercado Perú.</p>
              <p className="suave">Te devolvemos a tu boleta en {seg} s…</p>
              <Link className="btn" to={'/megamercado/comprobante/' + idPedido}>Volver a MegaMercado ahora</Link>
            </motion.div>
          ) : p.estado_pago === 'pagado' ? (
            <motion.div key="pagado" className="bk-exito" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><h2>Este pedido ya está pagado</h2><Link className="btn" to={'/megamercado/comprobante/' + idPedido}>Ver mi boleta</Link></motion.div>
          ) : (
            <motion.div key="pagar" className="bk-pasarela__cuerpo" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <section>
                <h2>Resumen de tu compra</h2>
                <p className="suave">Comercio: <b>MegaMercado Perú</b> · Pedido {p.codigo_seguimiento}</p>
                <p>{p.detalle_pedido}</p>
                <table><tbody>
                  <tr><td>Productos</td><td>{formatearSoles(p.subtotal)}</td></tr>
                  <tr><td>Delivery</td><td>{formatearSoles(p.delivery)}</td></tr>
                  <tr><th>Total a pagar</th><th>{formatearSoles(p.total)}</th></tr>
                </tbody></table>
              </section>
              <section>
                <h2>Paga con tu cuenta</h2>
                {!cuentas.length ? (
                  <><Aviso tipo="error">Aún no tienes una cuenta en Banco Andino.</Aviso><Link className="btn" to="/banco/abrir-cuenta">Abrir cuenta</Link></>
                ) : (
                  <>
                    <fieldset className="bk-ctas"><legend className="sr">Elige tu cuenta</legend>
                      {cuentas.map((c) => (
                        <label key={c.id} className={'bk-ctaopt' + (String(c.id) === cuenta ? ' on' : '')}>
                          <input type="radio" name="cta" value={c.id} checked={String(c.id) === cuenta} onChange={() => { setCuenta(String(c.id)); setFalta(null); }} />
                          <span><b>{c.numero}</b><small>{c.tipo} · saldo {formatearSoles(c.saldo)}</small></span>
                          {c.saldo < p.total && <i>Saldo insuficiente</i>}
                        </label>
                      ))}
                    </fieldset>
                    <AnimatePresence>
                      {falta !== null && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                          <Aviso tipo="error">Tu saldo no alcanza: te faltan <b>{formatearSoles(falta)}</b>. No se realizó ningún cobro.</Aviso>
                          <Link className="btn btn--borde" to={`/banco/solicitudes?cuenta=${cuenta}&tipo=deposito&monto=${Math.ceil(falta)}`}>Depositar</Link>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <button className="btn bk-pagar" disabled={pagando || !sel} onClick={pagar}>{pagando ? 'Procesando...' : 'Pagar ' + formatearSoles(p.total)}</button>
                    <Link className="bk-volver" to="/megamercado/mis-pedidos">Cancelar y volver a MegaMercado</Link>
                  </>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
