// Marca de Banco Andino: montañas sobre un cuadrado naranja
export default function LogoBA({ texto = true, claro = true }) {
  return (
    <span className="bk-logo">
      <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#FF6A13" /><path d="M6 29 15 14l5 8 4-6 10 13z" fill="#fff" /><circle cx="29" cy="11" r="3" fill="#FFD7BF" /></svg>
      {texto && <span className={'bk-logo__t' + (claro ? '' : ' bk-logo__t--osc')}>Banco <b>Andino</b></span>}
    </span>
  );
}
