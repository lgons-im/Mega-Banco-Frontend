// Marca de Banco Andino: imagen personalizada desde link
export default function LogoBA({ texto = true, claro = true }) {
  return (
    <span className="bk-logo">
      <img
        src="https://static.wikia.nocookie.net/americadiferente/images/a/a5/Banco_Andino_%28logo%29.png/revision/latest?cb=20200703192237&path-prefix=es"
        alt="Banco Andino"
        width="38"
        height="38"
        style={{ borderRadius: "11px", objectFit: "contain" }}
      />
      {texto && (
        <span className={"bk-logo__t" + (claro ? "" : " bk-logo__t--osc")}>
          Banco <b>Andino</b>
        </span>
      )}
    </span>
  );v
}
