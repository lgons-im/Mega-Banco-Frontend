import { useState, useEffect } from "react";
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
  const { pathname } = useLocation();
  const [q, setQ] = useState("");

  // Detecta si la ruta actual pertenece a Banco Andino
  const esBanco = pathname.startsWith("/banco");

  // Cambia el título y el ícono (favicon) de la pestaña del navegador según la sección
  useEffect(() => {
    document.title = esBanco ? "Banco Andino Perú" : "MegaMercado Perú";

    const favicon = document.querySelector("link[rel='icon']");
    if (favicon) {
      favicon.href = esBanco ? "/img/logo-banco.svg" : "/img/logo-cesta.svg";
    }
  }, [esBanco]);

  const unidades = Object.values(carrito).reduce(
    (a, n) => a + Number(n || 0),
    0,
  );
  const buscar = (e) => {
    e.preventDefault();
    ir("/catalogo" + (q.trim() ? "?q=" + encodeURIComponent(q.trim()) : ""));
  };
  const activo = ({ isActive }) => (isActive ? "on" : undefined);

  // =========================================================================
  // 1. DISEÑO EXCLUSIVO PARA BANCO ANDINO
  // =========================================================================
  if (esBanco) {
    return (
      <>
        <a className="saltar" href="#contenido">
          Saltar al contenido
        </a>
        <div
          className="topbar no-print"
          style={{ backgroundColor: "#0f172a", color: "#f8fafc" }}
        >
          <div className="contenedor">
            <p>
              Banca Digital 24/7 · Tus compras en MegaMercado sin comisiones
            </p>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#38bdf8" }}
            >
              Ir a MegaMercado ↗
            </a>
          </div>
        </div>

        <header
          className="header no-print"
          style={{ borderBottom: "2px solid #0284c7" }}
        >
          <div className="contenedor header__main">
            <Link
              className="logo"
              to="/banco"
              aria-label="Banco Andino, ir al inicio"
            >
              <img
                src="/img/logo-banco.svg"
                alt=""
                width="44"
                height="44"
                style={{ marginRight: "10px" }}
              />
              Banco<span style={{ color: "#0284c7" }}>Andino</span>
            </Link>

            <div className="header__acciones">
              {sesion ? (
                <>
                  <Link className="cuenta" to="/banco">
                    <Usuario />
                    <span>
                      <span className="cuenta__saludo">Banca en línea</span>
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
                      ir("/banco");
                    }}
                  >
                    Salir
                  </button>
                </>
              ) : (
                <Link className="cuenta" to="/login">
                  <Usuario />
                  <span>
                    <span className="cuenta__saludo">Banca por Internet</span>
                    <span className="cuenta__accion">Iniciar sesión</span>
                  </span>
                </Link>
              )}
            </div>
          </div>

          <nav
            className="nav"
            aria-label="Principal Banco Andino"
            style={{ backgroundColor: "#0f172a" }}
          >
            <div className="contenedor">
              <ul>
                <li>
                  <NavLink to="/banco" end className={activo}>
                    Inicio Banco
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/banco/abrir-cuenta" className={activo}>
                    Abrir cuenta
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/banco/mis-cuentas" className={activo}>
                    Mis cuentas
                  </NavLink>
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

        <footer
          className="footer no-print"
          style={{ backgroundColor: "#0f172a", color: "#cbd5e1" }}
        >
          <div className="contenedor footer__cols">
            <div>
              <Link className="logo" to="/banco" style={{ color: "#fff" }}>
                <img
                  src="/img/logo-banco.svg"
                  alt=""
                  width="44"
                  height="44"
                  style={{ marginRight: "10px" }}
                />
                Banco<span style={{ color: "#38bdf8" }}>Andino</span>
              </Link>
              <p>
                Tu entidad financiera aliada. Abre tu cuenta digital en minutos
                y paga directo en MegaMercado.
              </p>
            </div>
            <div>
              <h2>Productos</h2>
              <ul>
                <li>
                  <Link to="/banco/abrir-cuenta">Cuenta Digital Soles</Link>
                </li>
                <li>
                  <Link to="/banco/mis-cuentas">Consulta de saldos</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Alianzas</h2>
              <ul>
                <li>
                  <a href="/" target="_blank" rel="noopener noreferrer">
                    Tienda MegaMercado ↗
                  </a>
                </li>
                <li>
                  <Link to="/sedes">Agencias y horarios</Link>
                </li>
              </ul>
            </div>
          </div>
          <p className="footer__copy">
            © 2026 Banco Andino Perú · Todos los derechos reservados
          </p>
        </footer>
      </>
    );
  }

  // =========================================================================
  // 2. DISEÑO NORMAL PARA MEGAMERCADO
  // =========================================================================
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
