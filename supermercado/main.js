const productos = [
  { id: 1,  nombre: "Manzanas",   precio: 2.50, categoria: "Frutas"    },
  { id: 2,  nombre: "Leche",      precio: 3.20, categoria: "Lácteos"   },
  { id: 3,  nombre: "Pan",        precio: 1.80, categoria: "Panadería" },
  { id: 4,  nombre: "Queso",      precio: 5.00, categoria: "Lácteos"   },
  { id: 5,  nombre: "Tomates",    precio: 2.00, categoria: "Verduras"  },
  { id: 6,  nombre: "Huevos",     precio: 4.50, categoria: "Lácteos"   },
  { id: 7,  nombre: "Arroz",      precio: 3.00, categoria: "Granos"    },
  { id: 8,  nombre: "Aceite",     precio: 6.00, categoria: "Aceites"   },
  { id: 9,  nombre: "Plátanos",   precio: 1.50, categoria: "Frutas"    },
  { id: 10, nombre: "Zanahorias", precio: 1.80, categoria: "Verduras"  },
  { id: 11, nombre: "Yogur",      precio: 2.80, categoria: "Lácteos"   },
  { id: 12, nombre: "Café",       precio: 7.50, categoria: "Bebidas"   },
];

let carrito = [];
let categoriaActiva = "Todas";

function mostrarProductos() {
  const contenedor = document.getElementById("productosLista");
  const filtrados = categoriaActiva === "Todas" ? productos : productos.filter(p => p.categoria === categoriaActiva);

  contenedor.innerHTML = filtrados.length === 0
    ? `<p class="sin-resultados">No hay productos en esta categoría.</p>`
    : filtrados.map(p => {
        const enCarrito = carrito.find(i => i.id === p.id);
        return `
          <div class="producto-card">
            <h3>${p.nombre}</h3>
            <p class="producto-categoria">${p.categoria}</p>
            <p class="producto-precio">$${p.precio.toFixed(2)}</p>
            <button class="${enCarrito ? "btn-en-carrito" : ""}" onclick="agregarAlCarrito(${p.id})">
              ${enCarrito ? `En carrito (${enCarrito.cantidad})` : "Agregar al carrito"}
            </button>
          </div>`;
      }).join("");
}

function agregarAlCarrito(id) {
  const producto = productos.find(p => p.id === id);
  const item = carrito.find(i => i.id === id);

  if (item) {
    item.cantidad++;
  } else {
    carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
  }

  mostrarToast(`${producto.nombre} agregado al carrito`);
  actualizarCarrito();
  mostrarProductos();
}

function actualizarCarrito() {
  const contenedor = document.getElementById("carritoLista");

  if (carrito.length === 0) {
    contenedor.innerHTML = `
      <div class="carrito-vacio">
        <span class="carrito-vacio-icon">🛒</span>
        <p>El carrito está vacío</p>
        <p class="carrito-vacio-sub">¡Agrega productos para comenzar!</p>
      </div>`;
    document.getElementById("totalPrecio").textContent = "0.00";
    document.getElementById("totalCantidad").textContent = "0";
    actualizarBadge();
    return;
  }

  contenedor.innerHTML = carrito.map(item => `
    <div class="carrito-item">
      <div class="carrito-item-info">
        <span class="carrito-item-nombre">${item.nombre}</span>
        <span class="carrito-item-precio">$${item.precio.toFixed(2)} c/u</span>
      </div>
      <div class="carrito-item-controles">
        <button class="btn-cantidad" onclick="disminuirCantidad(${item.id})">−</button>
        <span class="carrito-item-cantidad">${item.cantidad}</span>
        <button class="btn-cantidad" onclick="aumentarCantidad(${item.id})">+</button>
      </div>
      <span class="carrito-item-subtotal">$${(item.precio * item.cantidad).toFixed(2)}</span>
      <button class="btn-eliminar" onclick="eliminarDelCarrito(${item.id})" title="Eliminar">✕</button>
    </div>`).join("");

  calcularTotales();
}

function calcularTotales() {
  const total     = carrito.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const cantidad  = carrito.reduce((acc, i) => acc + i.cantidad, 0);
  document.getElementById("totalPrecio").textContent   = total.toFixed(2);
  document.getElementById("totalCantidad").textContent = cantidad;
  actualizarBadge();
}

function eliminarDelCarrito(id) {
  carrito = carrito.filter(i => i.id !== id);
  actualizarCarrito();
  mostrarProductos();
}

function limpiarCarrito() {
  if (carrito.length === 0 || !confirm("¿Deseas limpiar el carrito?")) return;
  carrito = [];
  actualizarCarrito();
  mostrarProductos();
  mostrarToast("Carrito limpiado");
}

function aumentarCantidad(id) {
  const item = carrito.find(i => i.id === id);
  if (item) { item.cantidad++; actualizarCarrito(); mostrarProductos(); }
}

function disminuirCantidad(id) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;
  item.cantidad === 1 ? eliminarDelCarrito(id) : (item.cantidad--, actualizarCarrito(), mostrarProductos());
}

function filtrarCategoria(categoria) {
  categoriaActiva = categoria;
  document.querySelectorAll(".btn-filtro").forEach(btn =>
    btn.classList.toggle("activo", btn.dataset.categoria === categoria)
  );
  mostrarProductos();
}

function renderizarFiltros() {
  const categorias = ["Todas", ...new Set(productos.map(p => p.categoria))];
  const contenedor = document.getElementById("filtrosCategoria");
  contenedor.innerHTML = categorias.map(cat =>
    `<button class="btn-filtro${cat === "Todas" ? " activo" : ""}" data-categoria="${cat}" onclick="filtrarCategoria('${cat}')">${cat}</button>`
  ).join("");
}

function mostrarToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("visible");
  setTimeout(() => toast.classList.remove("visible"), 2500);
}

function actualizarBadge() {
  const total = carrito.reduce((acc, i) => acc + i.cantidad, 0);
  const badge = document.getElementById("cartBadge");
  badge.textContent = total;
  badge.style.display = total > 0 ? "flex" : "none";
}

document.addEventListener("DOMContentLoaded", () => {
  renderizarFiltros();
  mostrarProductos();
  actualizarCarrito();
  document.getElementById("limpiarCarrito").addEventListener("click", limpiarCarrito);
});