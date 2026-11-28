import { cambiarCantidad } from '../lib/carrito.js';
import { useCarrito } from '../hooks/useCarrito.js';
import { formatearSoles } from '../lib/tarifario.js';

export const descuento = (p) => (p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0);
export const respaldo = (e) => { if (!e.target.dataset.r) { e.target.dataset.r = '1'; e.target.src = '/img/placeholder.svg'; } };
const NOMBRE_CAT = { frutas: 'Frutas y verduras', abarrotes: 'Abarrotes', lacteos: 'Lácteos', limpieza: 'Limpieza' };

// Tarjeta de producto con el diseño original de MegaMercado
export default function ProductCard({ p }) {
  const cant = useCarrito()[p.id] || 0;
  const d = descuento(p);
  return (
    <article className={'tarjeta' + (d ? ' tarjeta--oferta' : '')}>
      {d > 0 && <span className="tarjeta__descuento">-{d}%</span>}
      <div className="tarjeta__foto"><img src={p.img} alt={p.nombre} loading="lazy" onError={respaldo} /></div>
      <p className="tarjeta__cat">{NOMBRE_CAT[p.categoria] ?? p.categoria}</p>
      <h3 className="tarjeta__nombre">{p.nombre}</h3>
      <p className="tarjeta__pres">{p.presentacion}</p>
      <div className="tarjeta__precios">
        <span className={'precio' + (d ? ' precio--oferta' : '')}>{formatearSoles(p.precio)}</span>
        {d > 0 && <span className="precio-antes"><span className="sr-only">Antes </span>{formatearSoles(p.antes)}</span>}
      </div>
      <div className="tarjeta__accion">
        {!cant ? <button type="button" className="btn btn--bloque" onClick={() => cambiarCantidad(p.id, 1)}>Agregar</button> : (
          <div className="cantidad" role="group" aria-label={'Cantidad de ' + p.nombre}>
            <button type="button" aria-label={'Quitar una unidad de ' + p.nombre} onClick={() => cambiarCantidad(p.id, -1)}>−</button>
            <span aria-live="polite">{cant}</span>
            <button type="button" aria-label={'Agregar una unidad de ' + p.nombre} onClick={() => cambiarCantidad(p.id, 1)}>+</button>
          </div>
        )}
      </div>
    </article>
  );
}
