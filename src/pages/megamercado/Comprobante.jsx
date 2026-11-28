import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, mensaje } from '../../api/client.js';
import { Aviso } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';
import { codigoOp, formatearFechaISO } from '../../lib/utils.js';

// Boleta de pago de un pedido pagado con Banco Andino (aquí vuelve el cliente desde la pasarela)
export default function Comprobante() {
  const { id } = useParams();
  const [b, setB] = useState(undefined);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/megamercado/pedidos/${id}/boleta`).then(setB).catch((e) => { setB(null); setError(mensaje(e)); }); }, [id]);

  if (b === undefined) return <p>Cargando…</p>;
  if (b === null) return <Aviso tipo="error">{error}</Aviso>;
  return (
    <>
      <h1>Boleta de pago</h1>
      <article className="caja boleta">
        <h2>MegaMercado Perú · {b.codigo_seguimiento}</h2>
        <p>Cliente: <b>{b.cliente}</b> · Pagado el {b.fecha_pago}</p>
        <p>Pago con Banco Andino · cuenta {b.cuenta} · operación <b>{codigoOp(b.id_operacion)}</b></p>
        <p>{b.detalle_pedido}</p>
        <p className="suave">Entrega: {b.direccion}, {b.distrito} · {formatearFechaISO(b.fecha_entrega)}, {b.franja_horaria} · {b.sede_atencion}</p>
        <table><tbody>
          <tr><td>Productos</td><td>{formatearSoles(b.subtotal)}</td></tr>
          <tr><td>Delivery</td><td>{formatearSoles(b.delivery)}</td></tr>
          <tr><th>Total pagado</th><th>{formatearSoles(b.total)}</th></tr>
        </tbody></table>
      </article>
      <div className="fila no-print"><button className="btn" onClick={() => window.print()}>Imprimir boleta</button><Link className="btn btn--borde" to="/megamercado/mis-pedidos">Volver a mis pedidos</Link></div>
    </>
  );
}
