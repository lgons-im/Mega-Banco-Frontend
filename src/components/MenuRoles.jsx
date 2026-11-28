import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { MENU, NOMBRE_APP } from '../lib/menu.js';

// Franja "Mis apps": solo las apps (y opciones) de los roles del usuario (UX-1); resalta la actual (UX-5)
export default function MenuRoles() {
  const { rolEn, tieneRol } = useAuth();
  const { pathname } = useLocation();
  const apps = MENU.filter((a) => rolEn(a.modulo) === a.rol);
  if (!apps.length) return null;
  return (
    <nav className="apps" aria-label="Mis apps">
      <div className="contenedor apps__fila">
        {apps.map((a) => {
          const items = a.items.filter((i) => !i.requiere || tieneRol(...i.requiere));
          const activa = pathname.startsWith('/' + a.modulo) || items.some((i) => pathname === i.ruta);
          return (
            <div key={a.modulo} className={'apps__app' + (activa ? ' apps__app--activa' : '')}>
              <NavLink to={items[0].ruta} className="apps__nombre" aria-current={activa ? 'page' : undefined}>
                {NOMBRE_APP[a.modulo]}<small>{a.rol}</small>
              </NavLink>
              {activa && <ul>{items.map((i) => <li key={i.ruta}><NavLink to={i.ruta} className={({ isActive }) => (isActive ? 'on' : '')}>{i.label}</NavLink></li>)}</ul>}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
