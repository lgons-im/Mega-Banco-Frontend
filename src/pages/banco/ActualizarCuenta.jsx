// Actualizar (banco): el cliente cambia el tipo de SU cuenta
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { Aviso, Campo } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';

export default function ActualizarCuenta() {
  const { id } = useParams();
  const toast = useToast();
  const ir = useNavigate();
  const [c, setC] = useState(undefined);
  const [tipo, setTipo] = useState('ahorros');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { api.get('/banco/cuentas/' + id).then((r) => { setC(r); setTipo(r.tipo); }).catch(() => setC(null)); }, [id]);

  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    try { await api.patch('/banco/cuentas/' + id, { tipo }); toast('Cuenta actualizada'); ir('/banco/mis-cuentas'); }
    catch (err) { toast(mensaje(err), 'error'); setGuardando(false); }
  }

  if (c === undefined) return <div className="bk-wrap bk-pag"><p>Cargando…</p></div>;
  if (c === null) return <div className="bk-wrap bk-pag"><Aviso tipo="error">No encontramos esa cuenta en tu perfil.</Aviso></div>;
  return (
    <div className="bk-wrap bk-pag">
      <h1>Cuenta {c.numero}</h1>
      <p>Saldo disponible: <b>{formatearSoles(c.saldo)}</b> (el saldo solo cambia con operaciones en ventanilla o pagos).</p>
      <form onSubmit={guardar} className="caja grid2" noValidate>
        <Campo id="tipo" label="Tipo de cuenta"><select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="ahorros">Ahorros</option><option value="corriente">Corriente</option></select></Campo>
        <div className="campo--ancho"><button className="btn" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar cambios'}</button></div>
      </form>
    </div>
  );
}
