import { useEffect } from "react";

export default function BancoAndino() {
  useEffect(() => {
    document.title = "Banco Andino Perú";
  }, []);

  return (
    <div
      style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
      }}
    >
      {/* Barra superior del banco */}
      <header
        style={{
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "16px 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <strong style={{ fontSize: "1.25rem" }}>Banco Andino Perú</strong>
        <button
          onClick={() => window.close()}
          style={{
            background: "transparent",
            border: "1px solid #94a3b8",
            color: "#ffffff",
            padding: "6px 14px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Cerrar pestaña
        </button>
      </header>

      {/* Contenido principal de Banco Andino */}
      <main
        style={{
          maxWidth: "900px",
          margin: "40px auto",
          padding: "24px",
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        }}
      >
        <h1
          style={{ fontSize: "2rem", color: "#0f172a", marginBottom: "12px" }}
        >
          Banca por Internet — Banco Andino
        </h1>
        <p
          style={{ color: "#475569", lineHeight: "1.6", marginBottom: "24px" }}
        >
          Gestiona tu cuenta Banco Andino, revisa tus movimientos y realiza
          pagos al instante en MegaMercado Perú.
        </p>

        <div
          style={{
            display: "grid",
            gap: "16px",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          }}
        >
          <div
            style={{
              padding: "20px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
            }}
          >
            <h3 style={{ margin: "0 0 8px 0", color: "#0f172a" }}>
              Cuenta Digital
            </h3>
            <p style={{ margin: 0, color: "#64748b", fontSize: "0.95rem" }}>
              Cero mantenimiento y transferencias inmediatas.
            </p>
          </div>
          <div
            style={{
              padding: "20px",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
            }}
          >
            <h3 style={{ margin: "0 0 8px 0", color: "#0f172a" }}>
              Beneficios MegaMercado
            </h3>
            <p style={{ margin: 0, color: "#64748b", fontSize: "0.95rem" }}>
              Descuentos exclusivos pagando con tu tarjeta Andino.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
