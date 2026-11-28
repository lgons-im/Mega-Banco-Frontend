# Frontend · React (Vite) — MegaMercado + Banco Andino

Dos sitios independientes en una sola SPA, con un solo login y roles. Publicable en **Vercel**.

## Estructura
```
src/
├── main.jsx        punto de entrada: providers (sesión, avisos, diálogos, productos) y estilos
├── App.jsx         todas las rutas (React Router) y la transición entre los dos sitios
├── pages/          una pantalla por ruta: Home, Login, Sedes · megamercado/ · banco/ · integraciones/
├── components/     piezas reutilizables: Layout, ProductCard, PedidoForm, Toast… · banco/ (BancoLayout, TarjetaCuenta)
├── hooks/          useCarrito, useProductos (catálogo desde la API), usePolling
├── api/            client.js: único punto que habla con el backend (fetch + token)
├── context/        AuthContext: sesión y roles
├── motion/         animaciones de entrada y salida (framer-motion)
├── lib/            funciones puras: tarifario, peso, carrito, menú por rol
└── styles/         theme.css (MegaMercado) · extra.css · banco.css (Banco Andino)
```

## Local
```
copy .env.example .env
npm install
npm run dev        → http://localhost:5173   (el backend debe estar corriendo)
```

## Vercel
- Framework: Vite · Build: `npm run build` · Output: `dist`
- Variable de entorno: `VITE_API_URL=https://tu-api.onrender.com`
- `vercel.json` ya redirige todas las rutas a `index.html` (para recargar `/banco` sin error).

Deploy en Vercel
