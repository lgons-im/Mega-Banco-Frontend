import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext.jsx";
import { Aviso } from "../../components/ui.jsx";
import { Item, Reveal, Stagger } from "../../motion/Reveal.jsx";
import TarjetaCuenta from "../../components/banco/TarjetaCuenta.jsx";

const SERVICIOS = [
  [
    "Cuenta de ahorros",
    "Ábrela en un minuto con tu usuario de MegaMercado. Sin trámites en papel.",
    "/banco/abrir-cuenta",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSk4JlmESPyfDHzrmdmTuSim0_CHmZFa0rnV-AAc5-ysQ&s=10",
  ],
  [
    "Depósitos y retiros",
    "Pide tu ticket desde la web y la cajera te atiende en ventanilla.",
    "/banco/solicitudes",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoC2OZ8gq6LOjaGUZ8_4PvFAj398V8VWMCPqHhDQezFg&s=10",
  ],
  [
    "Pagos en comercios",
    "Paga tu delivery de MegaMercado y el comercio cobra al instante.",
    "/banco/mis-cuentas",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdgI3nVWMIZz__G7JXarU9HhnMsKwz4UFN3Ru9kH0ZXw&s=10",
  ],
  [
    "Movimientos al instante",
    "Depósitos, pagos y retiros con su código de operación, siempre a la vista.",
    "/banco/movimientos",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTklGVyToSLoi4FsFwPT-oed-lWUyMb6x6d7T96Y7oiA&s=10",
  ],
];
const PASOS = [
  [
    "Abre tu cuenta",
    "Eliges el tipo de cuenta y obtienes tu número al instante.",
  ],
  [
    "Pide tu ticket",
    "Solicitas un depósito o retiro y recibes un ticket en la cola.",
  ],
  [
    "La cajera te atiende",
    "Ella toma tu ticket, lo despacha y tu saldo se actualiza.",
  ],
  [
    "Paga tus compras",
    "Pagas en MegaMercado y el comercio recibe su abono en la misma operación.",
  ],
];
const PREGUNTAS = [
  [
    "¿Cómo abro una cuenta?",
    "Inicia sesión con tu usuario de MegaMercado, entra a “Abrir cuenta”, confirma tu DNI y elige el tipo. El número de cuenta se genera al instante.",
  ],
  [
    "¿Cómo deposito dinero?",
    "Desde “Solicitudes” pides un depósito y recibes un ticket. Llevas el efectivo a ventanilla; la cajera atiende tu ticket y, al despacharlo, tu saldo se actualiza.",
  ],
  [
    "¿Qué pasa si no me alcanza el saldo al pagar?",
    "No se cobra nada. La pasarela te avisa cuánto te falta y te ofrece solicitar un depósito por ese monto.",
  ],
  [
    "¿El pago y el abono ocurren a la vez?",
    "Sí. El cobro a tu cuenta, el abono al comercio y el cambio de estado del pedido se guardan en una sola transacción: o ocurren todos o ninguno.",
  ],
  [
    "¿Puedo pagar con Yape o Plin?",
    "Están contemplados en la pasarela como próximos métodos. Por ahora, el pago activo es con tu cuenta Banco Andino.",
  ],
];

function Pregunta({ q, a }) {
  const [on, setOn] = useState(false);
  return (
    <div className={"bk-faq__item" + (on ? " on" : "")}>
      <button type="button" aria-expanded={on} onClick={() => setOn(!on)}>
        {q}
        <motion.span animate={{ rotate: on ? 45 : 0 }}>+</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {on && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: "hidden" }}
          >
            <p>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function BancoHome() {
  const { sesion, rolEn } = useAuth();
  const { hash, state } = useLocation();
  useEffect(() => {
    if (hash)
      setTimeout(
        () =>
          document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }),
        450,
      );
  }, [hash]);
  const abrir = sesion
    ? rolEn("banco") === "empleado"
      ? ["/banco/ventanilla", "Ir a ventanilla"]
      : ["/banco/mis-cuentas", "Ir a mis cuentas"]
    : ["/banco/abrir-cuenta", "Abrir mi cuenta"];

  return (
    <>
      <section className="bk-hero">
        <div className="bk-wrap bk-hero__fila">
          <Stagger gap={0.12} className="bk-hero__txt">
            <Item as="p" className="bk-pill">
              Banco Andino Perú
            </Item>
            <Item as="h1">
              La tranquilidad financiera que <span>tú y tu negocio</span>{" "}
              necesitan
            </Item>
            <Item as="p" className="bk-hero__sub">
              Abre tu cuenta, deposita en ventanilla y paga tu delivery sin
              salir de la página. El comercio cobra al instante.
            </Item>
            <Item className="bk-hero__btns">
              <Link className="btn" to={abrir[0]}>
                {abrir[1]}
              </Link>
              <a className="btn btn--claro" href="#servicios">
                Conocer servicios
              </a>
            </Item>
            <Aviso tipo="info">{state?.aviso}</Aviso>
          </Stagger>
          <div className="bk-hero__vis" aria-hidden="true">
            <motion.div
              className="bk-hero__bloque"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            />
            <TarjetaCuenta
              numero="001-0004587"
              tipo="ahorros"
              titular="Cliente 1"
              saldo={300}
              flotar
              initial={{ opacity: 0, x: 80, rotate: 6 }}
            />
            <motion.div
              className="bk-hero__ticket"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <small>Ticket</small>
              <b>T-0001</b>
              <span>Depósito · S/ 300.00</span>
              <i>✔ atendido</i>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="bk-wrap bk-panel">
        <Reveal className="bk-panel__caja">
          <div className="bk-panel__vis" aria-hidden="true">
            <TarjetaCuenta
              numero="002-0000050"
              tipo="empresarial"
              titular="MegaMercado Perú"
              saldo={7450}
            />
          </div>
          <div>
            <h2>
              Hecho para <span>descomplicar</span> el día a día de tu negocio
            </h2>
            <p>
              Tu comercio recibe los abonos de cada venta en su cuenta
              empresarial y consulta los cobros por día, sin conciliaciones
              manuales.
            </p>
            <Link className="btn btn--chico" to="/banco/abrir-cuenta">
              Abrir cuenta
            </Link>
          </div>
        </Reveal>
      </section>

      <section id="servicios" className="bk-wrap bk-sec">
        <Reveal as="h2" className="bk-sec__t">
          Banco Andino tiene lo que necesitas
        </Reveal>
        <Stagger className="bk-grid4">
          {SERVICIOS.map(([t, d, a, e]) => (
            <Item key={t}>
              <Link to={a} className="bk-serv">
                <img
                  src={e}
                  alt={t}
                  style={{
                    width: "44px",
                    height: "44px",
                    objectFit: "contain",
                    marginBottom: "10px",
                    display: "block",
                  }}
                />
                <h3>{t}</h3>
                <p>{d}</p>
                <i>Ver más →</i>
              </Link>
            </Item>
          ))}
        </Stagger>
      </section>

      <section className="bk-wrap bk-sec">
        <Reveal as="h2" className="bk-sec__t">
          Cómo funciona
        </Reveal>
        <Stagger as="ol" className="bk-pasos">
          {PASOS.map(([t, d], i) => (
            <Item as="li" key={t}>
              <b>{i + 1}</b>
              <h3>{t}</h3>
              <p>{d}</p>
            </Item>
          ))}
        </Stagger>
      </section>

      <section id="pagos" className="bk-wrap bk-sec">
        <Reveal className="bk-pagos">
          <div>
            <h2>Pagos en comercios aliados</h2>
            <p>
              Banco Andino funciona como pasarela: el comercio te envía aquí,
              pagas con tu cuenta y vuelves a tu boleta. Otras plataformas del
              Perú están contempladas para más adelante.
            </p>
          </div>
          <ul>
            <li className="on">
              <b>MegaMercado Perú</b>
              <span>Activo</span>
            </li>
            <li>
              <b>Yape</b>
              <span>Próximamente</span>
            </li>
            <li>
              <b>Plin</b>
              <span>Próximamente</span>
            </li>
            <li>
              <b>PagoEfectivo</b>
              <span>Próximamente</span>
            </li>
          </ul>
        </Reveal>
      </section>

      <section className="bk-stats">
        <Stagger className="bk-wrap bk-stats__fila">
          <Item>
            <b>1</b>
            <span>sola transacción: pago + abono</span>
          </Item>
          <Item>
            <b>24/7</b>
            <span>saldo y movimientos en línea</span>
          </Item>
          <Item>
            <b>S/ 0</b>
            <span>costo por abrir tu cuenta</span>
          </Item>
        </Stagger>
      </section>

      <section id="preguntas" className="bk-wrap bk-sec bk-faq">
        <Reveal as="h2" className="bk-sec__t">
          Preguntas frecuentes
        </Reveal>
        <Reveal>
          {PREGUNTAS.map(([q, a]) => (
            <Pregunta key={q} q={q} a={a} />
          ))}
        </Reveal>
      </section>

      <section className="bk-wrap">
        <Reveal className="bk-cta">
          <h2>Forma parte de Banco Andino</h2>
          <Link className="btn btn--claro" to={abrir[0]}>
            {abrir[1]}
          </Link>
        </Reveal>
      </section>
    </>
  );
}
