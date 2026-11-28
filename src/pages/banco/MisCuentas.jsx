import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, mensaje } from '../../api/client.js';
import { Aviso } from '../../components/ui.jsx';
import { Item, Stagger } from '../../motion/Reveal.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { useAuth } from '../../context/AuthContext.jsx';
import TarjetaCuenta from '../../components/banco/TarjetaCuenta.jsx';

export default function MisCuentas() {
  const { usuario } = useAuth();
  const [params] = useSearchParams();
  const [cuentas, setCuentas] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/banco/cuentas').then(setCuentas).catch((e) => { setCuentas([]); setError(mensaje(e)); }); }, []);
  const total = (cuentas ?? []).reduce((a, c) => a + c.saldo, 0);
  return (
    <div className="bk-wrap bk-pag">
      <h1>Mis cuentas</h1>
      <Aviso tipo="error">{error}</Aviso>
      <Aviso tipo="info">{params.get('depositar') ? 'Para depositar, pide un ticket desde “Solicitudes a ventanilla”: la cajera lo atiende y tu saldo se actualiza.' : ''}</Aviso>
      {cuentas && !cuentas.length && <p className="caja">Aún no tienes cuentas. <Link to="/banco/abrir-cuenta">Abrir cuenta de ahorros</Link></p>}
      {cuentas?.length > 0 && <p className="suave">Saldo total: <b>{formatearSoles(total)}</b></p>}
      {cuentas?.length > 0 && <Stagger className="bk-cuentas">
        {cuentas.map((c) => (
          <Item key={c.id} className="bk-cuenta">
            <TarjetaCuenta numero={c.numero} tipo={c.tipo} saldo={c.saldo} titular={usuario.nombre} />
            <div className="fila">
              <Link className="btn btn--chico" to={'/banco/solicitudes?cuenta=' + c.id}>Depositar / Retirar</Link>
              <Link className="btn btn--chico btn--borde" to={'/banco/movimientos?cuenta=' + c.id}>Movimientos</Link>
              <Link className="btn btn--chico btn--borde" to={`/banco/cuenta/${c.id}/editar`}>Editar</Link>
            </div>
          </Item>
        ))}
      </Stagger>}
    </div>
  );
}
