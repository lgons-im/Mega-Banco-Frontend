import { Link } from 'react-router-dom';

const SEDES = [
  { nombre: 'Sede Central', dir: 'Av. Principal 123 - Centro', horario: 'Todos los días, 8:00 am - 10:00 pm' },
  { nombre: 'Sede Norte', dir: 'Av. Universitaria 456 - Los Olivos', horario: 'Todos los días, 8:00 am - 10:00 pm' }
];

// Contacto: sedes de MegaMercado (migrado de contacto.html) · pública
export default function Sedes() {
  return (
    <>
      <h1>Nuestras sedes</h1>
      <p className="suave">Elige la sede más cercana. Las dos atienden pedidos de delivery y la ventanilla de Banco Andino.</p>
      <div className="grilla grilla--sedes">
        {SEDES.map((s) => (
          <article key={s.nombre} className="caja">
            <h2>{s.nombre}</h2><p>{s.dir}</p><p className="suave">{s.horario}</p>
            <Link className="btn btn--chico" to="/megamercado/pedido">Pedir delivery</Link>
          </article>
        ))}
      </div>
    </>
  );
}
