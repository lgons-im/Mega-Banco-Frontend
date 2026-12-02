import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import PageTransition from "../motion/PageTransition.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../hooks/useCarrito.js";
import MenuRoles from "./MenuRoles.jsx";
import { Carro, Usuario } from "./Iconos.jsx";
import { MENU, NOMBRE_APP } from "../lib/menu.js";

const FIJAS = {
  "/sedes": "MegaMercado › Sedes",
  "/banco": "Banco Andino › Inicio",
  "/login": "Acceso",
};

function Migas() {
  const { pathname } = useLocation();
  if (pathname === "/") return null;
  let t = FIJAS[pathname];
  for (const a of MENU)
    for (const i of a.items)
      if (!t && (pathname === i.ruta || pathname.startsWith(i.ruta + "/")))
        t = `${NOMBRE_APP[a.modulo]} › ${i.label}`;
  if (!t && pathname.startsWith("/megamercado/comprobante"))
    t = "MegaMercado › Boleta de pago";
  if (!t && pathname.startsWith("/banco/cuenta/"))
    t = "Banco Andino › Editar cuenta";
  return (
    <div className="contenedor">
      <p className="migas">{t ?? "› Inicio"}</p>
    </div>
  );
}

export default function Layout() {
  const { sesion, usuario, cerrarSesion } = useAuth();
  const carrito = useCarrito();
  const ir = useNavigate();
  const [q, setQ] = useState("");

  const unidades = Object.values(carrito).reduce(
    (a, n) => a + Number(n || 0),
    0
  );
  const buscar = (e) => {
    e.preventDefault();
    ir("/catalogo" + (q.trim() ? "?q=" + encodeURIComponent(q.trim()) : ""));
  };
  const activo = ({ isActive }) => (isActive ? "on" : undefined);

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <div className="topbar no-print">
        <div className="contenedor">
          <p>
            Delivery gratis en compras desde S/ 150 · Paga con tu cuenta Banco
            Andino
          </p>
          <Link to="/sedes">Ver nuestras sedes</Link>
        </div>
      </div>
      <header className="header no-print">
        <div className="contenedor header__main">
          <Link className="logo" to="/" aria-label="MegaMercado, ir al inicio">
            <img src="/img/logo-cesta.svg" alt="" width="62" height="50" />
            Mega<span>Mercado</span>
          </Link>
          <form className="buscador" role="search" onSubmit={buscar}>
            <label className="sr-only" htmlFor="q">
              Buscar productos
            </label>
            <input
              id="q"
              type="search"
              placeholder="¿Qué estás buscando hoy?"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button type="submit">Buscar</button>
          </form>
          <div className="header__acciones">
            {sesion ? (
              <>
                <Link className="cuenta" to="/">
                  <Usuario />
                  <span>
                    <span className="cuenta__saludo">Hola</span>
                    <span className="cuenta__accion">
                      {usuario.nombre.split(" ")[0]}
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  className="salir"
                  onClick={() => {
                    cerrarSesion();
                    ir("/");
                  }}
                >
                  Salir
                </button>
              </>
            ) : (
              <Link className="cuenta" to="/login">
                <Usuario />
                <span>
                  <span className="cuenta__saludo">Hola</span>
                  <span className="cuenta__accion">Iniciar sesión</span>
                </span>
              </Link>
            )}
            <Link
              className="carrito"
              to="/megamercado/pedido"
              aria-label="Mi pedido"
            >
              <span className="sr-only">Productos en mi pedido:</span>
              <Carro />
              <span className="carrito__contador">{unidades}</span>
            </Link>
          </div>
        </div>
        <nav className="nav" aria-label="Principal">
          <div className="contenedor">
            <ul>
              <li>
                <NavLink to="/" end className={activo}>
                  Inicio
                </NavLink>
              </li>
              <li>
                <NavLink to="/catalogo" className={activo}>
                  Catálogo
                </NavLink>
              </li>
              <li>
                <NavLink to="/megamercado/pedido" className={activo}>
                  Delivery
                </NavLink>
              </li>
              <li>
                <a href="/banco" target="_blank" rel="noopener noreferrer">
                  Banco Andino ↗
                </a>
              </li>
              <li>
                <NavLink to="/sedes" className={activo}>
                  Sedes
                </NavLink>
              </li>
              <li>
                <Link className="nav__oferta" to="/catalogo?cat=ofertas">
                  Ofertas de la semana
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>
      <MenuRoles />
      <Migas />
      <main id="contenido" tabIndex={-1}>
        <div className="contenedor pagina">
          <PageTransition />
        </div>
      </main>
      <footer className="footer no-print">
        <div className="contenedor footer__cols">
          <div>
            <Link className="logo" to="/">
              <img src="/img/logo-cesta.svg" alt="" width="62" height="50" />
              Mega<span>Mercado</span>
            </Link>
            <p>
              Tu supermercado de confianza. Compra en línea, paga con Banco
              Andino y recibe en casa.
            </p>
          </div>
          <div>
            <h2>Compra</h2>
            <ul>
              <li>
                <Link to="/catalogo">Catálogo</Link>
              </li>
              <li>
                <Link to="/catalogo?cat=ofertas">Ofertas</Link>
              </li>
              <li>
                <Link to="/megamercado/pedido">Solicitar delivery</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Mi cuenta</h2>
            <ul>
              <li>
                <Link to="/login">Iniciar sesión</Link>
              </li>
              <li>
                <Link to="/login">Crear cuenta</Link>
              </li>
              <li>
                <Link to="/megamercado/mis-pedidos">Mis pedidos</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Banco Andino</h2>
            <ul>
              <li>
                <a href="/banco" target="_blank" rel="noopener noreferrer">
                  Conoce el banco
                </a>
              </li>
              <li>
                <a
                  href="/banco/abrir-cuenta"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Abrir cuenta
                </a>
              </li>
              <li>
                <a
                  href="/banco/mis-cuentas"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mis cuentas
                </a>
              </li>
              <li>
                <Link to="/sedes">Sedes · 8:00 am - 10:00 pm</Link>
              </li>
            </ul>
          </div>
        </div>
        <p className="footer__copy">
          © 2026 MegaMercado Perú · Banco Andino Perú
        </p>
      </footer>
    </>
  );
}