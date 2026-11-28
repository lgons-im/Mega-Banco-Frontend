import { motion } from 'framer-motion';
import AuthForm from '../../components/AuthForm.jsx';
import TarjetaCuenta from '../../components/banco/TarjetaCuenta.jsx';

export default function BancoLogin() {
  return (
    <div className="bk-wrap bk-login">
      <motion.div className="bk-login__lado" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
        <h1>Tu banca, <span>en una sola entrada</span></h1>
        <p>Usa el mismo usuario de MegaMercado: un solo login, varios roles. Entra como cliente o como cajera.</p>
        <TarjetaCuenta numero="001-0004587" tipo="ahorros" titular="Tu nombre" saldo={300} flotar />
      </motion.div>
      <motion.div className="caja bk-login__caja" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.1 }}>
        <h2>Ingresa a Banco Andino</h2>
        <AuthForm destino={(s) => (s.roles.some((r) => r.modulo === 'banco' && r.rol === 'empleado') ? '/banco/ventanilla' : s.roles.some((r) => r.modulo === 'banco') ? '/banco/mis-cuentas' : '/banco')} />
      </motion.div>
    </div>
  );
}
