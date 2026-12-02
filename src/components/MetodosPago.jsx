import { motion } from "framer-motion";

// Plataformas de pago de Perú. Solo Banco Andino está integrado; las demás se muestran como referencia (próximamente).
const METODOS = [
  {
    id: "banco",
    nombre: "Banco Andino",
    nota: "Pago al instante con tu cuenta",
    activo: true,
    color: "#0E3299",
    logo: "https://static.wikia.nocookie.net/americadiferente/images/a/a5/Banco_Andino_%28logo%29.png/revision/latest?cb=20200703192237&path-prefix=es",
  },
  {
    id: "yape",
    nombre: "Yape",
    nota: "Próximamente",
    color: "#742284",
    logo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Icono_de_la_aplicaci%C3%B3n_Yape.png/250px-Icono_de_la_aplicaci%C3%B3n_Yape.png?utm_source=es.wikipedia.org&utm_campaign=parser&utm_content=thumbnail",
  },
  {
    id: "plin",
    nombre: "Plin",
    nota: "Próximamente",
    color: "#00A9E0",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_QSzLOU3dhew6PQyZEkVJnnCZGu3w7K9M59Umtt-_5A&s=10",
  },
  {
    id: "tarjeta",
    nombre: "Tarjeta Visa / Mastercard",
    nota: "Próximamente",
    color: "#444",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5wl4NS3UvSWP-dlkVQ_iq24RPxalCkWxlNoEsoM5wkbxRv1SndaJg0QrT&s=10",
  },
  {
    id: "pagoefectivo",
    nombre: "PagoEfectivo",
    nota: "Próximamente",
    color: "#E4002B",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5kbddQ7nyqOcPP4xr6dq9HI0gODgujs_ZvvdCbDUa3w&s=10",
  },
];

export default function MetodosPago({ valor = "banco" }) {
  return (
    <fieldset className="metodos">
      <legend>Método de pago</legend>
      {METODOS.map((m, i) => (
        <motion.label
          key={m.id}
          className={"metodo" + (m.activo ? " metodo--on" : " metodo--off")}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i }}
          whileHover={m.activo ? { y: -2 } : undefined}
        >
          <input
            type="radio"
            name="metodo"
            value={m.id}
            checked={valor === m.id}
            disabled={!m.activo}
            readOnly
          />
          <img
            src={m.logo}
            alt={m.nombre}
            className="metodo__logo"
            style={{ objectFit: "contain" }}
          />
          <span>
            <strong>{m.nombre}</strong>
            <small>{m.nota}</small>
          </span>
        </motion.label>
      ))}
    </fieldset>
  );
}
