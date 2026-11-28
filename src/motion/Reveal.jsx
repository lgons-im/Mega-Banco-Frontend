import { motion } from 'framer-motion';

const suave = [0.22, 1, 0.36, 1];
// Aparece al entrar en pantalla (una sola vez)
export const Reveal = ({ as = 'div', delay = 0, y = 26, x = 0, children, ...p }) => {
  const M = motion[as];
  return <M initial={{ opacity: 0, y, x }} whileInView={{ opacity: 1, y: 0, x: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.6, delay, ease: suave }} {...p}>{children}</M>;
};
// Contenedor que escalona a sus hijos <Item>
export const Stagger = ({ as = 'div', gap = 0.09, children, ...p }) => {
  const M = motion[as];
  return <M initial="oculto" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={{ visible: { transition: { staggerChildren: gap } } }} {...p}>{children}</M>;
};
export const Item = ({ as = 'div', children, ...p }) => {
  const M = motion[as];
  return <M variants={{ oculto: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: suave } } }} {...p}>{children}</M>;
};
