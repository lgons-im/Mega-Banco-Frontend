import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const Ctx = createContext(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const mostrar = useCallback((texto, tipo = 'ok') => {
    const id = Math.random();
    setItems((a) => [...a.slice(-3), { id, texto, tipo }]);
    setTimeout(() => setItems((a) => a.filter((t) => t.id !== id)), 4500);
  }, []);
  return (
    <Ctx.Provider value={mostrar}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.p key={t.id} layout className={'toast toast--' + t.tipo}
              initial={{ opacity: 0, y: 30, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}>{t.texto}</motion.p>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
