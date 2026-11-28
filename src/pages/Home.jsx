import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Aviso } from '../components/ui.jsx';
import ProductCard, { respaldo } from '../components/ProductCard.jsx';
import { Banco, Billetera, Bolsa, Camion, Etiqueta, Leche, Limpieza, Lista, Lupa, Manzana, Tarjeta } from '../components/Iconos.jsx';
import { useProductos } from '../hooks/useProductos.jsx';

const SLIDES = [
  { clase: 'acento', titulo: 'Ofertas semanales', texto: 'Hasta 20 % de descuento en abarrotes y limpieza.', boton: 'Ver ofertas', a: '/catalogo?cat=ofertas', ids: [1, 2, 10] },
  { clase: 'primario', titulo: 'Delivery en el día', texto: 'Haz tu pedido y págalo con tu cuenta Banco Andino.', boton: 'Solicitar delivery', a: '/megamercado/pedido', ids: [5, 13, 14] },
  { clase: 'verde', titulo: 'Frutas frescas', texto: 'Plátano, manzana y naranja para toda la semana.', boton: 'Ver frutas', a: '/catalogo?cat=frutas', ids: [7, 6, 8] }
];
const CATS = [['abarrotes', 'Abarrotes', Bolsa], ['frutas', 'Frutas y verduras', Manzana], ['lacteos', 'Lácteos', Leche], ['limpieza', 'Limpieza', Limpieza], ['ofertas', 'Ofertas', Etiqueta]];

function Hero() {
  const { buscar } = useProductos();
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const ir = (n) => setI((n + SLIDES.length) % SLIDES.length);
  useEffect(() => {
    if (pausa || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 5500);
    return () => clearInterval(t);
  }, [pausa]);
  return (
    <section className="hero" aria-label="Promociones" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} onFocus={() => setPausa(true)}>
      <div className="hero__ventana">
        <div className="hero__pista" style={{ transform: `translateX(-${i * 100}%)` }}>
          {SLIDES.map((s, n) => (
            <article key={s.titulo} className={'slide slide--' + s.clase} role="group" aria-roledescription="diapositiva" aria-label={`${n + 1} de ${SLIDES.length}`} inert={n !== i ? '' : undefined}>
              <div><h2>{s.titulo}</h2><p>{s.texto}</p><Link className={'btn' + (s.clase === 'acento' ? ' btn--primario' : '')} to={s.a}>{s.boton}</Link></div>
              <div className="slide__fotos">{s.ids.map((id) => { const p = buscar(id); return p && <img key={id} src={p.img} alt={p.nombre} loading="lazy" onError={respaldo} />; })}</div>
            </article>
          ))}
        </div>
      </div>
      <button type="button" className="hero__flecha hero__flecha--prev" aria-label="Diapositiva anterior" onClick={() => { ir(i - 1); setPausa(true); }}>‹</button>
      <button type="button" className="hero__flecha hero__flecha--next" aria-label="Diapositiva siguiente" onClick={() => { ir(i + 1); setPausa(true); }}>›</button>
      <div className="hero__puntos">{SLIDES.map((_, n) => <button key={n} type="button" aria-label={`Ir a la diapositiva ${n + 1}`} aria-current={String(n === i)} onClick={() => { ir(n); setPausa(true); }} />)}</div>
    </section>
  );
}

// Servicios del banco: mismas "fichas redondas" que Compra por categoría
export const SERVICIOS_BANCO = [
  { a: '/banco/abrir-cuenta', t: 'Abrir cuenta', Ico: Banco },
  { a: '/banco/mis-cuentas', t: 'Mis cuentas', Ico: Billetera },
  { a: '/banco/movimientos', t: 'Movimientos', Ico: Lista },
  { a: '/megamercado/pedido', t: 'Paga tu delivery', Ico: Tarjeta, oferta: true }
];

export default function Home() {
  const { productos, cargando, error } = useProductos();
  const { sesion } = useAuth();
  const { state } = useLocation();
  return (
    <>
      <Aviso tipo="info">{state?.aviso}</Aviso>
      <Hero />
      <ul className="beneficios">
        <li><span className="icono"><Camion /></span><span><strong>Delivery en el día</strong><small>Gratis desde S/ 150</small></span></li>
        <li><span className="icono"><Tarjeta /></span><span><strong>Paga como quieras</strong><small>Efectivo, Yape o Banco Andino</small></span></li>
        <li><span className="icono"><Etiqueta /></span><span><strong>Ofertas cada semana</strong><small>Precios bajos en abarrotes</small></span></li>
        <li><span className="icono"><Lupa /></span><span><strong>Sigue tu pedido</strong><small>Con tu código de seguimiento</small></span></li>
      </ul>

      <section className="seccion" aria-labelledby="t-cats">
        <div className="seccion__cabecera"><h2 id="t-cats">Compra por categoría</h2></div>
        <ul className="categorias">{CATS.map(([id, n, Ico]) => (
          <li key={id}><Link to={'/catalogo?cat=' + id}><span className={'circulo' + (id === 'ofertas' ? ' circulo--oferta' : '')} aria-hidden="true"><Ico /></span>{n}</Link></li>
        ))}</ul>
      </section>

      {(cargando || error) && <p className="aviso" role="status">{error || 'Cargando productos desde el servidor…'}</p>}
      <section className="seccion" aria-labelledby="t-ofertas">
        <div className="seccion__cabecera"><h2 id="t-ofertas">Ofertas de la semana</h2><Link to="/catalogo?cat=ofertas">Ver todas</Link></div>
        <div className="grilla">{productos.filter((p) => p.antes).slice(0, 5).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="seccion" aria-labelledby="t-frutas">
        <div className="seccion__cabecera"><h2 id="t-frutas">Frutas y verduras</h2><Link to="/catalogo?cat=frutas">Ver todas</Link></div>
        <div className="grilla">{productos.filter((p) => p.categoria === 'frutas').map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="seccion" aria-labelledby="t-pasos">
        <div className="seccion__cabecera"><h2 id="t-pasos">Así funciona el delivery</h2></div>
        <ol className="pasos">
          <li><strong>Elige tus productos</strong><span>Agrégalos desde el catálogo.</span></li>
          <li><strong>Solicita tu delivery</strong><span>Inicia sesión y completa tu dirección y horario.</span></li>
          <li><strong>Sigue tu pedido</strong><span>Consulta el estado con tu código en Mis pedidos.</span></li>
        </ol>
      </section>

      <figure className="banner">
        <picture><source media="(max-width: 600px)" srcSet="/img/banner-chico.svg" /><img src="/img/banner-grande.svg" alt="Delivery a domicilio en Trujillo" width="1200" height="300" loading="lazy" /></picture>
        <figcaption>Elige tu horario y recibimos tu pedido en la puerta de tu casa.</figcaption>
      </figure>

      {!sesion && (
        <section className="llamado">
          <div><h2>¿Todavía no tienes cuenta?</h2><p>Créala en un minuto y guarda el historial de tus pedidos.</p></div>
          <Link className="btn" to="/login">Crear mi cuenta</Link>
        </section>
      )}

      {/* ───────── BANCO ANDINO: apartado debajo de MegaMercado ───────── */}
      <section className="banco-anuncio" aria-labelledby="t-banco-anuncio">
        <div>
          <span className="etiqueta">Nuevo · Banco Andino Perú</span>
          <h2 id="t-banco-anuncio">¿Quieres abrir una cuenta nueva?</h2>
          <p>Ábrela en un minuto, deposita en ventanilla y paga tu delivery con tu cuenta: el súper cobra al instante.</p>
          <div className="fila">
            <Link className="btn" to="/banco/abrir-cuenta">Abrir mi cuenta</Link>
            <Link className="btn btn--claro" to="/banco">Conocer Banco Andino</Link>
          </div>
        </div>
        <div className="banco-anuncio__tarjeta" aria-hidden="true">
          <small>Banco Andino · Ahorros</small><strong>001-0004587</strong><span>Saldo disponible</span><b>S/ 300.00</b>
        </div>
      </section>

      <section className="seccion" aria-labelledby="t-banco">
        <div className="seccion__cabecera"><h2 id="t-banco">Banco Andino</h2><Link to="/banco">Ver todo</Link></div>
        <ul className="categorias">{SERVICIOS_BANCO.map(({ a, t, Ico, oferta }) => (
          <li key={a}><Link to={a}><span className={'circulo' + (oferta ? ' circulo--oferta' : '')} aria-hidden="true"><Ico /></span>{t}</Link></li>
        ))}</ul>
      </section>
    </>
  );
}
