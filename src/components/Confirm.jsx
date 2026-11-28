import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const Ctx = createContext(async () => false);
export const useConfirm = () => useContext(Ctx);

// Reemplaza a window.confirm() por un diálogo propio con animación de entrada y salida
export function ConfirmProvider({ children }) {
  const [d, setD] = useState(null);
  const cancelar = useRef(null);
  const confirmar = useCallback((opciones) => new Promise((resolver) => setD({ ...opciones, resolver })), []);
  const cerrar = (v) => { d?.resolver(v); setD(null); };
  useEffect(() => {
    if (!d) return;
    cancelar.current?.focus();
    const f = (e) => e.key === 'Escape' && cerrar(false);
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }); // eslint-disable-line
  return (
    <Ctx.Provider value={confirmar}>
      {children}
      <AnimatePresence>
        {d && (
          <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cerrar(false)}>
            <motion.div className="modal__caja" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 30, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
              <h2 id="dlg-t">{d.titulo}</h2>
              {d.texto && <p>{d.texto}</p>}
              <div className="fila">
                <button ref={cancelar} type="button" className="btn btn--borde" onClick={() => cerrar(false)}>Cancelar</button>
                <button type="button" className={'btn' + (d.peligro ? ' btn--peligro' : '')} onClick={() => cerrar(true)}>{d.ok ?? 'Aceptar'}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
