// Fuente única del menú por (módulo, rol). Lo usan MenuRoles, Inicio y las migas de pan.
export const NOMBRE_APP = { megamercado: 'MegaMercado', banco: 'Banco Andino' };

export const MENU = [
  { modulo: 'megamercado', rol: 'cliente', items: [
    { ruta: '/catalogo', label: 'Catálogo' },
    { ruta: '/megamercado/pedido', label: 'Pedido delivery' },
    { ruta: '/megamercado/mis-pedidos', label: 'Mis pedidos' } ] },
  { modulo: 'megamercado', rol: 'administrador', items: [
    { ruta: '/megamercado/panel', label: 'Panel de pedidos' },
    { ruta: '/megamercado/productos', label: 'Productos' },
    { ruta: '/megamercado/cobros', label: 'Cobros por día' } ] },
  { modulo: 'megamercado', rol: 'empleado', items: [
    { ruta: '/megamercado/reparto', label: 'Pedidos pagados' },
    { ruta: '/megamercado/productos', label: 'Productos' },
    { ruta: '/megamercado/panel', label: 'Panel de pedidos' } ] },
  { modulo: 'banco', rol: 'cliente', items: [
    { ruta: '/banco/abrir-cuenta', label: 'Abrir cuenta de ahorros' },
    { ruta: '/banco/mis-cuentas', label: 'Mis cuentas' },
    { ruta: '/banco/movimientos', label: 'Movimientos' },
    { ruta: '/banco/solicitudes', label: 'Solicitudes a ventanilla' },
    { ruta: '/banco/cuenta-empresa', label: 'Cuenta empresarial', requiere: ['megamercado', 'administrador'] } ] },
  { modulo: 'banco', rol: 'empleado', items: [
    { ruta: '/banco/ventanilla', label: 'Ventanilla · depósitos' },
    { ruta: '/banco/panel', label: 'Panel de cuentas' } ] }
];
