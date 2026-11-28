import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// reglas = [[modulo, rol1, rol2...], ...]  →  TODAS deben cumplirse (el servidor vuelve a validarlas)
export default function RutaProtegida({ reglas, children }) {
  const { sesion, tieneRol } = useAuth();
  const { pathname } = useLocation();
  const esBanco = pathname.startsWith('/banco');
  if (!sesion) return <Navigate to={esBanco ? '/banco/login' : '/login'} replace state={{ desde: pathname, aviso: 'Inicia sesión para continuar.' }} />;
  if (!reglas.every(([modulo, ...roles]) => tieneRol(modulo, ...roles))) {
    return <Navigate to={esBanco ? '/banco' : '/'} replace state={{ aviso: 'Tu rol no tiene acceso a esa página.' }} />;
  }
  return children;
}
