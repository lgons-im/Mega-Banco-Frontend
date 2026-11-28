import AuthForm from '../components/AuthForm.jsx';

export default function Login() {
  return (
    <div className="login">
      <div className="caja login__caja">
        <h1>MegaMercado Perú</h1>
        <p className="suave">MegaMercado + Banco Andino · acceso único</p>
        <AuthForm destino={() => '/'} />
      </div>
    </div>
  );
}
