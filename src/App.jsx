import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Layout from './components/Layout.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Sedes from './pages/Sedes.jsx';
import Catalogo from './pages/megamercado/Catalogo.jsx';
import Consulta from './pages/megamercado/Consulta.jsx';
import Actualizar from './pages/megamercado/Actualizar.jsx';
import Comprobante from './pages/megamercado/Comprobante.jsx';
import Panel from './pages/megamercado/Panel.jsx';
import Productos from './pages/megamercado/Productos.jsx';
import Reparto from './pages/megamercado/Reparto.jsx';
import PagoDelivery from './pages/integraciones/PagoDelivery.jsx';
import CobrosSuper from './pages/integraciones/CobrosSuper.jsx';
import AbrirCuenta from './pages/integraciones/AbrirCuenta.jsx';
import BancoLayout from './components/banco/BancoLayout.jsx';
import BancoHome from './pages/banco/BancoHome.jsx';
import BancoLogin from './pages/banco/BancoLogin.jsx';
import MisCuentas from './pages/banco/MisCuentas.jsx';
import Movimientos from './pages/banco/Movimientos.jsx';
import Solicitudes from './pages/banco/Solicitudes.jsx';
import Pasarela from './pages/banco/Pasarela.jsx';
import CuentaEmpresa from './pages/banco/CuentaEmpresa.jsx';
import ActualizarCuenta from './pages/banco/ActualizarCuenta.jsx';
import Ventanilla from './pages/banco/Ventanilla.jsx';
import PanelBanco from './pages/banco/Panel.jsx';

const MM_CLIENTE = [['megamercado', 'cliente']];
const MM_PANEL = [['megamercado', 'administrador', 'empleado']];
const BANCO_CLIENTE = [['banco', 'cliente']];
const BANCO_CAJERA = [['banco', 'empleado']];
const guard = (reglas, el) => <RutaProtegida reglas={reglas}>{el}</RutaProtegida>;

export default function App() {
  const location = useLocation();
  const sitio = location.pathname.startsWith('/banco') ? 'banco' : 'mega';

  // Actualiza el título e ícono de la pestaña del navegador según el sitio activo
  useEffect(() => {
    const esBanco = sitio === 'banco';
    document.title = esBanco ? 'Banco Andino Perú' : 'MegaMercado Perú';

    let favicon = document.querySelector("link[rel='icon']");
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    favicon.href = esBanco ? '/img/logo-banco.svg?v=2' : '/img/logo-cesta.svg?v=1';
  }, [sitio]);

  return (
    <AnimatePresence mode="wait">
      <motion.div key={sitio} className="sitio" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
        <Routes location={location}>
          {/* ───── Sitio 1: MegaMercado ───── */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/sedes" element={<Sedes />} />
            <Route path="/inicio" element={<Navigate to="/" replace />} />
            <Route path="/megamercado/catalogo" element={<Navigate to="/catalogo" replace />} />
            <Route path="/megamercado/pedido" element={guard(MM_CLIENTE, <PagoDelivery />)} />
            <Route path="/megamercado/mis-pedidos" element={guard(MM_CLIENTE, <Consulta />)} />
            <Route path="/megamercado/pedido/:id/editar" element={guard(MM_CLIENTE, <Actualizar />)} />
            <Route path="/megamercado/comprobante/:id" element={guard(MM_CLIENTE, <Comprobante />)} />
            <Route path="/megamercado/panel" element={guard(MM_PANEL, <Panel />)} />
            <Route path="/megamercado/productos" element={guard(MM_PANEL, <Productos />)} />
            <Route path="/megamercado/reparto" element={guard([['megamercado', 'empleado']], <Reparto />)} />
            <Route path="/megamercado/cobros" element={guard([['megamercado', 'administrador']], <CobrosSuper />)} />
          </Route>
          {/* ───── Sitio 2: Banco Andino (propio diseño, propia navegación) ───── */}
          <Route path="/banco" element={<BancoLayout />}>
            <Route index element={<BancoHome />} />
            <Route path="login" element={<BancoLogin />} />
            <Route path="abrir-cuenta" element={guard(BANCO_CLIENTE, <AbrirCuenta />)} />
            <Route path="mis-cuentas" element={guard(BANCO_CLIENTE, <MisCuentas />)} />
            <Route path="movimientos" element={guard(BANCO_CLIENTE, <Movimientos />)} />
            <Route path="solicitudes" element={guard(BANCO_CLIENTE, <Solicitudes />)} />
            <Route path="pasarela/:idPedido" element={guard(BANCO_CLIENTE, <Pasarela />)} />
            <Route path="cuenta/:id/editar" element={guard(BANCO_CLIENTE, <ActualizarCuenta />)} />
            <Route path="cuenta-empresa" element={guard([...BANCO_CLIENTE, ['megamercado', 'administrador']], <CuentaEmpresa />)} />
            <Route path="ventanilla" element={guard(BANCO_CAJERA, <Ventanilla />)} />
            <Route path="panel" element={guard(BANCO_CAJERA, <PanelBanco />)} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}