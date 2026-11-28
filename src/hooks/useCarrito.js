import { useEffect, useState } from 'react';
import { leerCarrito } from '../lib/carrito.js';

// Carrito en localStorage; se actualiza solo cuando cualquier botón lo cambia
export function useCarrito() {
  const [c, setC] = useState(leerCarrito);
  useEffect(() => { const f = () => setC(leerCarrito()); window.addEventListener('carrito:cambio', f); return () => window.removeEventListener('carrito:cambio', f); }, []);
  return c;
}
