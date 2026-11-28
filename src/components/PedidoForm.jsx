import { useState } from 'react';
import { Campo } from './ui.jsx';
import { calcularMontoServicio, formatearSoles } from '../lib/tarifario.js';
import { hoyISO, validarPedido } from '../lib/utils.js';

export const SEDES = ['Sede Central', 'Sede Norte'];
export const FRANJAS = ['8:00 - 12:00', '12:00 - 16:00', '16:00 - 20:00'];
export const PEDIDO_VACIO = { nombre_contacto: '', telefono: '', direccion: '', distrito: '', referencia: '', sede_atencion: '', fecha_entrega: '', franja_horaria: '', detalle_pedido: '', peso_kg: '', incluye_congelados: false, estado: 'registrado' };

// Formulario de pedido compartido por Actualizar (cliente) y Panel (admin/empleado)
export default function PedidoForm({ inicial, fechaOriginal, soloLectura, pesoFijo, mostrarEstado, onGuardar, guardando, textoBoton = 'Guardar cambios' }) {
  const [d, setD] = useState({ ...PEDIDO_VACIO, ...inicial });
  const [err, setErr] = useState({});
  const cambiar = (e) => setD({ ...d, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const monto = calcularMontoServicio({ peso_kg: d.peso_kg, incluye_congelados: d.incluye_congelados ? 'on' : '' });

  function enviar(e) {
    e.preventDefault();
    const errores = validarPedido(d, fechaOriginal);
    setErr(errores);
    if (Object.keys(errores).length) return document.querySelector('[aria-invalid="true"]')?.focus();
    onGuardar(d, monto);
  }
  const p = (n, extra = {}) => ({ id: n, name: n, value: d[n] ?? '', onChange: cambiar, disabled: soloLectura, 'aria-invalid': !!err[n], 'aria-describedby': err[n] ? n + '-error' : undefined, ...extra });

  return (
    <form onSubmit={enviar} noValidate className="grid2">
      <Campo id="nombre_contacto" label="Nombre de quien recibe" error={err.nombre_contacto}><input {...p('nombre_contacto')} /></Campo>
      <Campo id="telefono" label="Celular" error={err.telefono}><input {...p('telefono', { inputMode: 'numeric', maxLength: 9 })} /></Campo>
      <Campo id="direccion" label="Dirección de entrega" error={err.direccion}><input {...p('direccion')} /></Campo>
      <Campo id="distrito" label="Distrito" error={err.distrito}><input {...p('distrito')} /></Campo>
      <Campo id="referencia" label="Referencia (opcional)"><input {...p('referencia')} /></Campo>
      <Campo id="sede_atencion" label="Sede que atiende" error={err.sede_atencion}>
        <select {...p('sede_atencion')}><option value="">Elige una opción</option>{SEDES.map((s) => <option key={s}>{s}</option>)}</select>
      </Campo>
      <Campo id="fecha_entrega" label="Fecha de entrega" error={err.fecha_entrega}><input type="date" min={hoyISO()} {...p('fecha_entrega')} /></Campo>
      <Campo id="franja_horaria" label="Franja horaria" error={err.franja_horaria}>
        <select {...p('franja_horaria')}><option value="">Elige una opción</option>{FRANJAS.map((s) => <option key={s}>{s}</option>)}</select>
      </Campo>
      <Campo id="peso_kg" label="Peso (kg)" error={err.peso_kg}><input type="number" step="0.1" min="0.1" {...p('peso_kg', pesoFijo ? { disabled: true } : {})} /></Campo>
      <div className="campo campo--check">
        <label><input type="checkbox" name="incluye_congelados" checked={!!d.incluye_congelados} onChange={cambiar} disabled={soloLectura} /> Incluye congelados (+ S/ 5.00)</label>
      </div>
      <div className="campo campo--ancho">
        <Campo id="detalle_pedido" label="Detalle del pedido" error={err.detalle_pedido}><textarea rows="3" {...p('detalle_pedido')} /></Campo>
      </div>
      {mostrarEstado && (
        <Campo id="estado" label="Estado">
          <select {...p('estado')}><option>registrado</option><option>atendido</option><option>rechazado</option></select>
        </Campo>
      )}
      <p className="campo--ancho suave">Costo de delivery estimado: <strong>{formatearSoles(monto)}</strong></p>
      {!soloLectura && <div className="campo--ancho"><button className="btn" disabled={guardando}>{guardando ? 'Guardando...' : textoBoton}</button></div>}
    </form>
  );
}
