// F2 · HU-17.2 · Checkout de MegaMercado: arma el pedido y lo envía a la PASARELA de Banco Andino para pagarlo
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, mensaje } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/Toast.jsx';
import { useProductos } from '../../hooks/useProductos.jsx';
import PedidoForm, { PEDIDO_VACIO } from '../../components/PedidoForm.jsx';
import MetodosPago from '../../components/MetodosPago.jsx';
import { detalleDe, lineasDe, subtotalDe, vaciarCarrito } from '../../lib/carrito.js';
import { useCarrito } from '../../hooks/useCarrito.js';
import { pesoCarritoKg } from '../../lib/peso.js';
import { formatearSoles } from '../../lib/tarifario.js';

export default function PagoDelivery() {
  const { usuario } = useAuth();
  const toast = useToast();
  const ir = useNavigate();
  const carrito = useCarrito();
  const { buscar, cargando } = useProductos();
  const lineas = useMemo(() => lineasDe(carrito, buscar), [carrito, buscar]);
  const [previo, setPrevio] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // UX-2: datos precargados del último pedido
  useEffect(() => { api.get('/megamercado/pedidos/ultimo').then(setPrevio).catch(() => setPrevio({})); }, []);

  if (cargando) return <p>Cargando…</p>;
  if (!lineas.length) return (<><h1>Pedido delivery</h1><div className="caja"><p>Tu carrito está vacío.</p><Link className="btn" to="/catalogo">Ir al catálogo</Link></div></>);
  if (!previo) return <p>Cargando…</p>;

  const peso = pesoCarritoKg(lineas);
  const inicial = { ...PEDIDO_VACIO, nombre_contacto: usuario.nombre, ...previo, detalle_pedido: detalleDe(lineas), peso_kg: peso };

  async function continuar(d) {
    setEnviando(true);
    try {
      // El servidor calcula precios, peso y delivery; el navegador solo manda qué productos y a dónde
      const p = await api.post('/megamercado/pedidos', { items: lineas.map((l) => ({ id: l.p.id, cant: l.cant })), datos: d });
      vaciarCarrito();
      toast(`Pedido ${p.codigo} registrado. Ahora págalo en Banco Andino.`);
      ir('/banco/pasarela/' + p.id);
    } catch (e) { toast(mensaje(e), 'error'); setEnviando(false); }
  }

  return (
    <>
      <h1>Pedido delivery</h1>
      <div className="caja">
        <strong>Productos:</strong> {detalleDe(lineas)} <Link to="/catalogo">(cambiar)</Link>
        <p>Subtotal productos: <b>{formatearSoles(subtotalDe(lineas))}</b> · Delivery se calcula según el peso ({peso.toFixed(1)} kg).</p>
      </div>
      <MetodosPago valor="banco" />
      <PedidoForm inicial={inicial} pesoFijo onGuardar={continuar} guardando={enviando} textoBoton="Continuar a Banco Andino →" />
      <p className="suave">Al continuar te llevamos a la pasarela de Banco Andino, donde eliges tu cuenta y confirmas el pago.</p>
    </>
  );
}
