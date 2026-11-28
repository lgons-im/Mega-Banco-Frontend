import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, mensaje } from '../api/client.js';

// El catálogo sale de la tabla `productos` de Neon (GET /api/productos), no de un archivo del frontend
const Ctx = createContext({ productos: [], cargando: true, error: '', buscar: () => undefined, recargar: () => {} });
export const useProductos = () => useContext(Ctx);

export function ProductosProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const recargar = useCallback(() => {
    setCargando(true);
    return api.get('/productos').then((r) => { setProductos(r); setError(''); }).catch((e) => setError(mensaje(e))).finally(() => setCargando(false));
  }, []);
  useEffect(() => { recargar(); }, [recargar]);
  const buscar = useMemo(() => { const m = new Map(productos.map((p) => [p.id, p])); return (id) => m.get(Number(id)); }, [productos]);
  return <Ctx.Provider value={{ productos, cargando, error, buscar, recargar }}>{children}</Ctx.Provider>;
}
