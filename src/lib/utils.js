export const hoyISO = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
export const codigoOp = (id) => 'OP-' + String(id).padStart(5, '0');
export const formatearFechaISO = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
export const turnoActual = () => { const h = new Date().getHours(); return h >= 6 && h < 14 ? 'manana' : h >= 14 && h < 22 ? 'tarde' : 'noche'; };

export function validarPedido(d, fechaOriginal = null) {
  const e = {};
  if (!d.nombre_contacto || d.nombre_contacto.trim().length < 3) e.nombre_contacto = 'Escribe el nombre de quien recibe (mínimo 3 letras).';
  if (!/^9\d{8}$/.test(d.telefono || '')) e.telefono = 'Celular de 9 dígitos que empiece con 9.';
  if (!d.direccion || d.direccion.trim().length < 5) e.direccion = 'Escribe la dirección de entrega completa.';
  if (!d.distrito?.trim()) e.distrito = 'Indica el distrito.';
  if (!d.sede_atencion) e.sede_atencion = 'Elige la sede que atenderá el pedido.';
  if (!d.fecha_entrega) e.fecha_entrega = 'Elige la fecha de entrega.';
  else if (d.fecha_entrega < hoyISO() && d.fecha_entrega !== fechaOriginal) e.fecha_entrega = 'La fecha no puede ser anterior a hoy.';
  if (!d.franja_horaria) e.franja_horaria = 'Elige una franja horaria.';
  if (!d.detalle_pedido || d.detalle_pedido.trim().length < 5) e.detalle_pedido = 'Escribe qué productos necesitas.';
  const peso = Number(d.peso_kg);
  if (!(peso > 0 && peso <= 100)) e.peso_kg = 'Peso entre 0.1 y 100 kg.';
  return e;
}
