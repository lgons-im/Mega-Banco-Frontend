import { useEffect } from 'react';

// Ejecuta `fn` al montar y luego cada `ms` milisegundos (cola de la cajera, reparto…)
export function usePolling(fn, ms) {
  useEffect(() => { fn(); const t = setInterval(fn, ms); return () => clearInterval(t); }, [fn, ms]);
}
