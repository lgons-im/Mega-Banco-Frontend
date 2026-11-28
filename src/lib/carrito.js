import { redondear } from './tarifario.js';

const CLAVE = 'mm_carrito';
export const leerCarrito = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
function guardar(c) { localStorage.setItem(CLAVE, JSON.stringify(c)); window.dispatchEvent(new Event('carrito:cambio')); }
export function cambiarCantidad(id, delta) {
  const c = leerCarrito(); const n = (c[id] || 0) + delta;
  if (n <= 0) delete c[id]; else c[id] = n; guardar(c);
}
export const vaciarCarrito = () => guardar({});
// `buscar` viene de useProductos(): convierte {id: cantidad} en líneas con el producto real de la BD
export const lineasDe = (c, buscar) => Object.entries(c).map(([id, cant]) => ({ p: buscar(Number(id)), cant: Number(cant) || 0 })).filter((l) => l.p);
export const subtotalDe = (lineas) => redondear(lineas.reduce((a, l) => a + l.p.precio * l.cant, 0));
export const detalleDe = (lineas) => lineas.map((l) => `${l.cant} x ${l.p.nombre} (${l.p.presentacion})`).join('; ');
