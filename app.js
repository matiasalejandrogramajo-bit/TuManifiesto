let carrito = JSON.parse(localStorage.getItem('carritoTuManifiesto')) || [];
let productosCatalogo = [];

function actualizarContador() {
  const contador = document.getElementById('contador-carrito');
  if (contador) {
    const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    contador.textContent = totalItems;
  }
}

function guardarCarrito() {
  localStorage.setItem('carritoTuManifiesto', JSON.stringify(carrito));
  actualizarContador();
}

// Consulta HTTP mediante fetch a nuestro archivo JSON alojado en GitHub Pages
async function cargarProductosDesdeAPI() {
  const contenedor = document.getElementById('contenedor-productos');
  if (!contenedor) return;

  contenedor.innerHTML = '<p>Cargando catálogo...</p>';

  try {
    const respuesta = await fetch('./productos.json');
    if (!respuesta.ok) throw new Error('No se pudo cargar el catálogo');
    productosCatalogo = await respuesta.json();
    renderizarProductos(productosCatalogo);
  } catch (error) {
    contenedor.innerHTML = '<p>Error al cargar los productos. Intentá recargar la página.</p>';
    console.error(error);
  }
}

function renderizarProductos(productos) {
  const contenedor = document.getElementById('contenedor-productos');
  contenedor.innerHTML = '';

  productos.forEach(prod => {
    const opcionesTalle = prod.talles.map(talle => `<option value="${talle}">${talle}</option>`).join('');
    const tarjeta = document.createElement('article');
    tarjeta.classList.add('tarjeta');
    tarjeta.innerHTML = `
      <img src="${prod.imagen}" alt="${prod.nombre}">
      <div class="tarjeta-info">
        <span class="categoria">${prod.categoria}</span>
        <h3>${prod.nombre}</h3>
        <p class="precio">$${prod.precio.toLocaleString('es-AR')}</p>
        <div class="selector-talle">
          <label for="talle-${prod.id}">Talle:</label>
          <select id="talle-${prod.id}">${opcionesTalle}</select>
        </div>
        <button class="btn-primario" onclick="agregarAlCarrito(${prod.id})">Agregar al carrito</button>
      </div>
    `;
    contenedor.appendChild(tarjeta);
  });
}

function inicializarFiltros() {
  const botonesFiltro = document.querySelectorAll('.btn-filtro');
  if (!botonesFiltro.length) return;

  botonesFiltro.forEach(boton => {
    boton.addEventListener('click', () => {
      botonesFiltro.forEach(btn => btn.classList.remove('activo'));
      boton.classList.add('activo');
      const categoriaSeleccionada = boton.getAttribute('data-categoria');
      if (categoriaSeleccionada === 'Todos') {
        renderizarProductos(productosCatalogo);
      } else {
        const filtrados = productosCatalogo.filter(p => p.categoria === categoriaSeleccionada);
        renderizarProductos(filtrados);
      }
    });
  });
}

function agregarAlCarrito(id) {
  const producto = productosCatalogo.find(p => p.id === id);
  const selectTalle = document.getElementById(`talle-${id}`);
  const talleElegido = selectTalle ? selectTalle.value : 'Único';
  const idUnico = `${id}-${talleElegido}`;
  const existe = carrito.find(item => item.idUnico === idUnico);

  if (existe) {
    existe.cantidad++;
  } else {
    carrito.push({
      idUnico,
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      talle: talleElegido,
      cantidad: 1
    });
  }
  guardarCarrito();
  alert(`¡Agregaste "${producto.nombre}" (Talle: ${talleElegido}) al carrito!`);
}

function renderizarCarrito() {
  const lista = document.getElementById('lista-carrito');
  const totalSpan = document.getElementById('total-carrito');
  if (!lista || !totalSpan) return;

  lista.innerHTML = '';
  let total = 0;

  if (carrito.length === 0) {
    lista.innerHTML = '<p>Tu carrito está vacío.</p>';
    totalSpan.textContent = '0';
    return;
  }

  carrito.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    const div = document.createElement('div');
    div.classList.add('item-carrito');
    div.innerHTML = `
      <div>
        <h4>${item.nombre} <small>(Talle: ${item.talle})</small></h4>
        <p>Precio unitario: $${item.precio.toLocaleString('es-AR')} | Cantidad: ${item.cantidad}</p>
      </div>
      <div>
        <strong>$${subtotal.toLocaleString('es-AR')}</strong>
        <button class="btn-secundario" style="margin-left: 10px;" onclick="eliminarDelCarrito('${item.idUnico}')">X</button>
      </div>
    `;
    lista.appendChild(div);
  });
  totalSpan.textContent = total.toLocaleString('es-AR');
}

function eliminarDelCarrito(idUnico) {
  carrito = carrito.filter(item => item.idUnico !== idUnico);
  guardarCarrito();
  renderizarCarrito();
}

document.addEventListener('DOMContentLoaded', () => {
  actualizarContador();
  cargarProductosDesdeAPI();
  inicializarFiltros();
  renderizarCarrito();

  const btnVaciar = document.getElementById('btn-vaciar');
  if (btnVaciar) {
    btnVaciar.addEventListener('click', () => {
      carrito = [];
      guardarCarrito();
      renderizarCarrito();
    });
  }

  const btnFinalizar = document.getElementById('btn-finalizar');
  if (btnFinalizar) {
    btnFinalizar.addEventListener('click', () => {
      if (carrito.length === 0) { alert('El carrito está vacío.'); return; }
      alert('¡Gracias por tu compra! Nos comunicaremos para coordinar el envío.');
      carrito = [];
      guardarCarrito();
      renderizarCarrito();
    });
  }

  const formContacto = document.getElementById('form-contacto');
  if (formContacto) {
    formContacto.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('¡Consulta enviada! Te responderemos a la brevedad.');
      formContacto.reset();
    });
  }
});
