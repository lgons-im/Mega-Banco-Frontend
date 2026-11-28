import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIAS } from '../../lib/categorias.js';
import { useProductos } from '../../hooks/useProductos.jsx';
import { lineasDe, subtotalDe } from '../../lib/carrito.js';
import { useCarrito } from '../../hooks/useCarrito.js';
import { formatearSoles } from '../../lib/tarifario.js';
import ProductCard from '../../components/ProductCard.jsx';

// Catálogo público (cualquiera arma su carrito; para pagar se pide iniciar sesión)
export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || 'todas';
  const q = params.get('q') || '';
  const { productos, buscar, cargando, error, recargar } = useProductos();
  const lineas = lineasDe(useCarrito(), buscar);
  const visibles = useMemo(() => productos.filter((p) =>
    (cat === 'todas' || p.categoria === cat || (cat === 'ofertas' && p.antes)) &&
    p.nombre.toLowerCase().includes(q.trim().toLowerCase())), [productos, cat, q]);
  const cambiar = (c) => { const n = new URLSearchParams(params); c === 'todas' ? n.delete('cat') : n.set('cat', c); setParams(n); };

  return (
    <>
      <div className="seccion__cabecera"><h1>{CATEGORIAS.find((c) => c.id === cat)?.nombre ?? 'Catálogo'}{q && ` · “${q}”`}</h1></div>
      <div className="chips" role="group" aria-label="Categorías">
        {CATEGORIAS.map((c) => <button key={c.id} type="button" className={'chip' + (cat === c.id ? ' chip--on' : '')} aria-pressed={cat === c.id} onClick={() => cambiar(c.id)}>{c.nombre}</button>)}
      </div>
      <div className="catalogo">
        <div>
          {cargando && <p className="caja">Cargando productos… (si el servidor estaba dormido, puede tardar unos segundos)</p>}
          {error && <p className="caja aviso aviso--error">{error} <button type="button" className="btn btn--chico" onClick={recargar}>Reintentar</button></p>}
          {!cargando && !error && !visibles.length && <p className="caja">No encontramos productos con ese filtro.</p>}
          <div className="grilla">{visibles.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </div>
        <aside className="caja resumen">
          <h2>Tu carrito</h2>
          {!lineas.length ? <p className="suave">Aún no agregas productos.</p> : (
            <ul>{lineas.map(({ p, cant }) => <li key={p.id}><span>{cant} × {p.nombre}</span><b>{formatearSoles(p.precio * cant)}</b></li>)}</ul>
          )}
          <p>Subtotal: <strong>{formatearSoles(subtotalDe(lineas))}</strong></p>
          <Link className={'btn btn--bloque' + (lineas.length ? '' : ' btn--off')} to="/megamercado/pedido" aria-disabled={!lineas.length}>Pagar mi pedido</Link>
        </aside>
      </div>
    </>
  );
}
