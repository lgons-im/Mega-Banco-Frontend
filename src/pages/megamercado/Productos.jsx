// Gestión adm/empleado: crea, edita y elimina productos del catálogo (API protegida con token y rol)
import { useState } from 'react';
import { api, mensaje } from '../../api/client.js';
import { useProductos } from '../../hooks/useProductos.jsx';
import { useToast } from '../../components/Toast.jsx';
import { useConfirm } from '../../components/Confirm.jsx';
import { Campo } from '../../components/ui.jsx';
import { formatearSoles } from '../../lib/tarifario.js';

const VACIO = { nombre: '', presentacion: '', categoria: 'abarrotes', precio: '', antes: '', img: '' };

export default function Productos() {
  const { productos, recargar } = useProductos();
  const toast = useToast();
  const confirmar = useConfirm();
  const [f, setF] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState({});
  const cambiar = (e) => setF({ ...f, [e.target.name]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    try {
      const cuerpo = { ...f, precio: Number(f.precio), antes: f.antes === '' ? null : Number(f.antes) };
      if (editId) await api.put('/productos/' + editId, cuerpo); else await api.post('/productos', cuerpo);
      toast(editId ? 'Producto actualizado' : 'Producto creado'); setF(VACIO); setEditId(null); setErr({}); await recargar();
    } catch (er) { setErr(er.data?.campos ?? {}); toast(mensaje(er), 'error'); }
  }
  async function eliminar(p) {
    if (!(await confirmar({ titulo: `¿Eliminar "${p.nombre}"?`, ok: 'Eliminar', peligro: true }))) return;
    try { await api.del('/productos/' + p.id); toast('Producto eliminado'); await recargar(); } catch (er) { toast(mensaje(er), 'error'); }
  }

  return (
    <>
      <h1>Productos del catálogo</h1>
      <form onSubmit={guardar} noValidate className="caja grid2">
        <Campo id="nombre" label="Nombre" error={err.nombre}><input id="nombre" name="nombre" value={f.nombre} onChange={cambiar} /></Campo>
        <Campo id="presentacion" label="Presentación" error={err.presentacion}><input id="presentacion" name="presentacion" value={f.presentacion} onChange={cambiar} /></Campo>
        <Campo id="categoria" label="Categoría" error={err.categoria}><select id="categoria" name="categoria" value={f.categoria} onChange={cambiar}>{['abarrotes', 'frutas', 'lacteos', 'limpieza'].map((c) => <option key={c}>{c}</option>)}</select></Campo>
        <Campo id="precio" label="Precio (S/)" error={err.precio}><input id="precio" name="precio" type="number" step="0.01" value={f.precio} onChange={cambiar} /></Campo>
        <Campo id="antes" label="Precio anterior (opcional)" error={err.antes}><input id="antes" name="antes" type="number" step="0.01" value={f.antes ?? ''} onChange={cambiar} /></Campo>
        <Campo id="img" label="URL de imagen (opcional)" error={err.img}><input id="img" name="img" value={f.img ?? ''} onChange={cambiar} /></Campo>
        <div className="campo--ancho fila"><button className="btn">{editId ? 'Guardar cambios' : 'Crear producto'}</button>{editId && <button type="button" className="btn btn--borde" onClick={() => { setEditId(null); setF(VACIO); }}>Cancelar</button>}</div>
      </form>
      <div className="tabla-wrap"><table>
        <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th><span className="sr">Acciones</span></th></tr></thead>
        <tbody>{productos.map((p) => (
          <tr key={p.id}><td>{p.nombre} <span className="suave">· {p.presentacion}</span></td><td>{p.categoria}</td><td>{formatearSoles(p.precio)}</td>
            <td className="acciones"><button className="btn btn--chico btn--borde" onClick={() => { setEditId(p.id); setF({ ...p, antes: p.antes ?? '', img: p.img ?? '' }); window.scrollTo(0, 0); }}>Editar</button>
              <button className="btn btn--chico btn--peligro" onClick={() => eliminar(p)}>Eliminar</button></td></tr>))}</tbody>
      </table></div>
    </>
  );
}
