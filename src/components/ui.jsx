// Piezas pequeñas compartidas: estados con color (UX-4) y campos con label (UX-6)
const COLOR = {
  registrado: 'gris', pendiente: 'ambar', 'por despachar': 'ambar', 'en proceso': 'ambar', derivado: 'ambar',
  pagado: 'verde', atendido: 'verde', aprobado: 'verde', despachado: 'verde', depositado: 'verde', abonado: 'verde', activa: 'verde', exonerado: 'verde',
  rechazado: 'rojo', retirado: 'rojo', rechazada: 'rojo', atendida: 'verde', en_espera: 'ambar', en_atencion: 'azul', cancelada: 'gris'
};
const TEXTO = { en_espera: 'en espera', en_atencion: 'en atención', atendida: 'atendida', rechazada: 'rechazada', cancelada: 'cancelada' };
export const Estado = ({ valor, texto }) => <span className={'estado estado--' + (COLOR[valor] ?? 'gris')}>{texto ?? TEXTO[valor] ?? valor}</span>;

export function Campo({ id, label, error, precargado, children }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{label}{precargado && <small className="precargado"> precargado</small>}</label>
      {children}
      {error && <p className="error" id={id + '-error'} role="alert">{error}</p>}
    </div>
  );
}

export const Aviso = ({ tipo = 'info', children }) => (children ? <div className={'aviso aviso--' + tipo} role={tipo === 'error' ? 'alert' : 'status'}>{children}</div> : null);

export const ETIQUETA_OP = {
  deposito: { texto: 'depositado', signo: '+', nombre: 'Depósito' },
  abono: { texto: 'abonado', signo: '+', nombre: 'Abono' },
  pago: { texto: 'pagado', signo: '-', nombre: 'Pago MegaMercado' },
  retiro: { texto: 'retirado', signo: '-', nombre: 'Retiro' }
};
