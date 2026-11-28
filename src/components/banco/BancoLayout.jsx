import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.jsx';
import PageTransition from '../../motion/PageTransition.jsx';
import LogoBA from './LogoBA.jsx';
import { MENU } from '../../lib/menu.js';

const PUBLICO = [['/banco', 'Inicio'], ['/banco#servicios', 'Servicios'], ['/banco#pagos', 'Pagos'], ['/banco#preguntas', 'Preguntas']];

// Sitio independiente: Banco Andino tiene su propia cabecera, navegación, pie y diseño
export default function BancoLayout() {
  const { sesion, usuario, rolEn, tieneRol, cerrarSesion } = useAuth();
  const ir = useNavigate();
  const { pathname } = useLocation();
  const [abierto, setAbierto] = useState(false);
  useEffect(() => setAbierto(false), [pathname]);

  const rol = rolEn('banco');
  const items = (sesion && MENU.find((a) => a.modulo === 'banco' && a.rol === rol)?.items.filter((i) => !i.requiere || tieneRol(...i.requiere))) || [];
  const enlaces = items.length ? items.map((i) => [i.ruta, i.label]) : PUBLICO;
  const Enlaces = ({ clase }) => enlaces.map(([a, t]) => (
    a.includes('#') ? <a key={a} className={clase} href={a} onClick={(e) => { e.preventDefault(); ir(a); setAbierto(false); }}>{t}</a>
      : <NavLink key={a} to={a} end={a === '/banco'} className={({ isActive }) => clase + (isActive ? ' on' : '')}>{t}</NavLink>
  ));

  return (
    <div className="bk">
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="bk-header no-print">
        <div className="bk-wrap bk-header__fila">
          <Link to="/banco" aria-label="Banco Andino, inicio"><LogoBA /></Link>
          <nav className="bk-nav" aria-label="Banco Andino"><Enlaces clase="bk-nav__a" /></nav>
          <div className="bk-header__acc">
            <a className="bk-mega" href="/" onClick={(e) => { e.preventDefault(); ir('/'); }}>MegaMercado ↗</a>
            {sesion ? (<>
              <span className="bk-chip">{usuario.nombre.split(' ')[0]}{rol === 'empleado' ? ' · cajera' : ''}</span>
              <button type="button" className="btn btn--claro btn--chico" onClick={() => { cerrarSesion(); ir('/banco'); }}>Salir</button>
            </>) : (<>
              <Link className="btn btn--claro btn--chico" to="/banco/login">Iniciar sesión</Link>
              <Link className="btn btn--chico" to="/banco/abrir-cuenta">Abrir cuenta</Link>
            </>)}
          </div>
          <button type="button" className="bk-burger" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => setAbierto(true)}><span /><span /><span /></button>
        </div>
      </header>

      <AnimatePresence>
        {abierto && (
          <motion.div className="bk-drawer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAbierto(false)}>
            <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.28 }} onClick={(e) => e.stopPropagation()} aria-label="Menú">
              <button type="button" className="bk-drawer__x" aria-label="Cerrar menú" onClick={() => setAbierto(false)}>×</button>
              <Enlaces clase="bk-drawer__a" />
              <a className="bk-drawer__a" href="/" onClick={(e) => { e.preventDefault(); ir('/'); }}>MegaMercado ↗</a>
              {sesion ? <button type="button" className="btn" onClick={() => { cerrarSesion(); ir('/banco'); }}>Salir</button> : <Link className="btn" to="/banco/login">Iniciar sesión</Link>}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="contenido" tabIndex={-1} className="bk-main"><PageTransition /></main>

      <footer className="bk-footer no-print">
        <div className="bk-wrap bk-footer__cols">
          <div><LogoBA /><p>Tu dinero, tus pagos y tu ventanilla en un solo lugar. Proyecto académico: no es una entidad financiera real.</p></div>
          <div><h2>Banco</h2><ul><li><Link to="/banco">Inicio</Link></li><li><Link to="/banco/abrir-cuenta">Abrir cuenta</Link></li><li><Link to="/banco/mis-cuentas">Mis cuentas</Link></li></ul></div>
          <div><h2>Servicios</h2><ul><li><Link to="/banco/solicitudes">Depósitos y retiros</Link></li><li><Link to="/banco/movimientos">Movimientos</Link></li><li><a href="/banco#pagos" onClick={(e) => { e.preventDefault(); ir('/banco#pagos'); }}>Pagos en comercios</a></li></ul></div>
          <div><h2>Atención</h2><ul><li>Ventanilla: todos los días</li><li>8:00 am – 10:00 pm</li><li><Link to="/sedes">Sedes</Link></li></ul></div>
        </div>
        <p className="bk-footer__copy">© 2026 Banco Andino Perú · Proyecto académico</p>
      </footer>
    </div>
  );
}
