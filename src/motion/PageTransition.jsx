import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useOutlet } from 'react-router-dom';

const variantes = {
  entra: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
  sale: { opacity: 0, y: -12, transition: { duration: 0.16, ease: 'easeIn' } }
};

// Cada página entra deslizando y sale con fundido. useOutlet congela la página saliente para que se vea mientras se va.
export default function PageTransition() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  useEffect(() => { window.scrollTo(0, 0); document.getElementById('contenido')?.focus({ preventScroll: true }); }, [pathname]);
  return (
    <AnimatePresence mode="wait">
      <motion.div key={pathname} variants={variantes} initial="entra" animate="visible" exit="sale">{outlet}</motion.div>
    </AnimatePresence>
  );
}
