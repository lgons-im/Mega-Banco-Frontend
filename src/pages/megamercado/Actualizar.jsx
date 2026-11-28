import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, mensaje } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import PedidoForm from '../../components/PedidoForm.jsx';
import { Aviso } from '../../components/ui.jsx';

export default function Actualizar() {
  const { id } = useParams();
  const toast = useToast();
  const ir = useNavigate();
  const [pedido, setPedido] = useState(undefined);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { api.get('/megamercado/pedidos/' + id).then(setPedido).catch(() => setPedido(null)); }, [id]);

  async function guardar(d) {
    setGuardando(true);
    try {
      await api.put('/megamercado/pedidos/' + id, d);   // el servidor recalcula el costo (productos + delivery)
      toast('Pedido actualizado. Si cambió el costo, págalo desde Mis pedidos.');
      ir('/megamercado/mis-pedidos');
    } catch (e) { toast(mensaje(e), 'error'); setGuardando(false); }
  }

  if (pedido === undefined) return <p>Cargando…</p>;
  if (pedido === null) return <Aviso tipo="error">No encontramos ese pedido en tu cuenta.</Aviso>;
  const bloqueado = pedido.estado !== 'registrado' || pedido.estado_pago === 'pagado';
  return (
    <>
      <h1>Pedido {pedido.codigo_seguimiento}</h1>
      <Aviso>{bloqueado ? 'Este pedido ya fue pagado o atendido: solo puedes verlo.' : ''}</Aviso>
      <PedidoForm inicial={pedido} fechaOriginal={pedido.fecha_entrega} soloLectura={bloqueado} onGuardar={guardar} guardando={guardando} />
    </>
  );
}
