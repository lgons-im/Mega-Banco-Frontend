import { motion } from 'framer-motion';

// Plataformas de pago de Perú. Solo Banco Andino está integrado; las demás se muestran como referencia (próximamente).
const METODOS = [
  { id: 'banco', nombre: 'Banco Andino', nota: 'Pago al instante con tu cuenta', activo: true, color: '#0E3299' },
  { id: 'yape', nombre: 'Yape', nota: 'Próximamente', color: '#742284' },
  { id: 'plin', nombre: 'Plin', nota: 'Próximamente', color: '#00A9E0' },
  { id: 'tarjeta', nombre: 'Tarjeta Visa / Mastercard', nota: 'Próximamente', color: '#444' },
  { id: 'pagoefectivo', nombre: 'PagoEfectivo', nota: 'Próximamente', color: '#E4002B' }
];

export default function MetodosPago({ valor = 'banco' }) {
  return (
    <fieldset className="metodos">
      <legend>Método de pago</legend>
      {METODOS.map((m, i) => (
        <motion.label key={m.id} className={'metodo' + (m.activo ? ' metodo--on' : ' metodo--off')} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}
          whileHover={m.activo ? { y: -2 } : undefined}>
          <input type="radio" name="metodo" value={m.id} checked={valor === m.id} disabled={!m.activo} readOnly />
          <span className="metodo__logo" style={{ background: m.color }} aria-hidden="true">{m.nombre[0]}</span>
          <span><strong>{m.nombre}</strong><small>{m.nota}</small></span>
        </motion.label>
      ))}
    </fieldset>
  );
}
