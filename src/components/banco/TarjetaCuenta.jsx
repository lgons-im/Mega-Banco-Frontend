import { motion } from 'framer-motion';
import { formatearSoles } from '../../lib/tarifario.js';

// Tarjeta visual de una cuenta (se usa en la portada, en Mis cuentas y en la pasarela)
export default function TarjetaCuenta({ numero, tipo, saldo, titular, flotar, ...p }) {
  return (
    <motion.div className={'bk-tarjeta' + (tipo === 'empresarial' ? ' bk-tarjeta--emp' : '')} animate={flotar ? { opacity: 1, x: 0, rotate: 0, y: [0, -10, 0] } : undefined}
      transition={flotar ? { default: { duration: 0.7 }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut' } } : undefined} {...p}>
      <div className="bk-tarjeta__top"><span className="bk-tarjeta__marca">Banco Andino</span><span className="bk-tarjeta__tipo">{tipo}</span></div>
      <div className="bk-tarjeta__chip" aria-hidden="true" />
      <strong className="bk-tarjeta__num">{numero}</strong>
      <div className="bk-tarjeta__pie"><span>{titular}</span>{saldo !== undefined && <b>{formatearSoles(saldo)}</b>}</div>
    </motion.div>
  );
}
