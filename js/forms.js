// Fusión Lumiere — forms.js
let modoEdicion = false;
let productoEdicionId = null;

// Renderizar el catálogo desde los datos guardados
function renderCatalogo() {
  const catalogoContainer = document.getElementById('catalogo');
  const data = dataManager.getStoredData();
  catalogoContainer.innerHTML = '';
  data.CATALOGO.forEach(producto => {
    const card = document.createElement('div');
    card.className = 'producto-card';
    card.innerHTML = `
      <img src="${producto.FOTOS || 'assets/placeholder.png'}" alt="${producto.NOMBRE_PRODUCTO}" onerror="this.src='assets/placeholder.png'">
      <div class="info">
        <div class="nombre">${producto.NOMBRE_PRODUCTO}</div>
        <div class="descripcion">${producto.DESCRIPCIÓN || ''}</div>
        <div class="precio">$${Number(producto.PRECIO_VENTA).toLocaleString()}</div>
        <div class="acciones">
          <button class="btn-editar" onclick="editarProducto(${producto.ID})">✏️ Editar</button>
          <button class="btn-borrar" onclick="borrarProducto(${producto.ID})">🗑️ Borrar</button>
        </div>
      </div>
    `;
    catalogoContainer.appendChild(card);
  });
}

// Configurar manejadores del formulario
function setupFormHandlers() {
  const imagenInput = document.getElementById('imagen-input');
  const vistaPrevia = document.getElementById('vista-previa');

  imagenInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        vistaPrevia.src = event.target.result;
        vistaPrevia.style.display = 'block';
      };
      reader.readAsDataURL(file);
    } else {
      vistaPrevia.style.display = 'none';
    }
  });

  document.getElementById('producto-form').addEventListener('submit', guardarProducto);
  document.getElementById('btn-cancelar').addEventListener('click', cancelarEdicion);
}

// Guardar o actualizar producto
function guardarProducto(e) {
  e.preventDefault();
  const nombre = document.getElementById('nombre').value.trim();
  const descripcion = document.getElementById('descripcion').value.trim();
  const precio = document.getElementById('precio').value;
  const categoria = document.getElementById('categoria').value;
  const imagenFile = document.getElementById('imagen-input').files[0];

  if (!nombre || !precio) {
    alert('Por favor, completa los campos obligatorios.');
    return;
  }

  let imagenData = null;
  if (imagenFile) {
    const reader = new FileReader();
    reader.onload = () => {
      procesarGuardado(reader.result);
    };
    reader.readAsDataURL(imagenFile);
  } else {
    // Usar imagen existente si estamos editando y no se sube nueva
    if (modoEdicion) {
      const data = dataManager.getStoredData();
      const prod = data.CATALOGO.find(p => p.ID === productoEdicionId);
      procesarGuardado(prod ? prod.FOTOS : null);
    } else {
      procesarGuardado(null);
    }
  }

  function procesarGuardado(imagenBase64) {
    const data = dataManager.getStoredData();

    if (modoEdicion) {
      // Actualizar existente
      const index = data.CATALOGO.findIndex(p => p.ID === productoEdicionId);
      if (index !== -1) {
        data.CATALOGO[index] = {
          ...data.CATALOGO[index],
          NOMBRE_PRODUCTO: nombre,
          DESCRIPCIÓN: descripcion,
          PRECIO_VENTA: precio,
          CATEGORIA: categoria,
          FOTOS: imagenBase64
        };
      }
    } else {
      // Nuevo producto
      const nuevoProducto = {
        ID: Date.now(),
        NOMBRE_PRODUCTO: nombre,
        DESCRIPCIÓN: descripcion,
        PRECIO_VENTA: precio,
        CATEGORIA: categoria,
        FOTOS: imagenBase64,
        STOCK_DISPONIBLE: 1
      };
      data.CATALOGO.push(nuevoProducto);
    }

    dataManager.saveData(data);
    renderCatalogo();
    document.getElementById('producto-form').reset();
    document.getElementById('vista-previa').style.display = 'none';
    document.getElementById('imagen-input').value = '';
    document.getElementById('btn-cancelar').style.display = 'none';
    modoEdicion = false;
    productoEdicionId = null;
    document.getElementById('form-titulo').textContent = 'Agregar nuevo producto';
  }
}

// Editar producto
function editarProducto(id) {
  const data = dataManager.getStoredData();
  const producto = data.CATALOGO.find(p => p.ID === id);
  if (!producto) return;

  document.getElementById('producto-id').value = id;
  document.getElementById('nombre').value = producto.NOMBRE_PRODUCTO;
  document.getElementById('descripcion').value = producto.DESCRIPCIÓN || '';
  document.getElementById('precio').value = producto.PRECIO_VENTA;
  document.getElementById('categoria').value = producto.CATEGORIA;

  const vistaPrevia = document.getElementById('vista-previa');
  if (producto.FOTOS) {
    vistaPrevia.src = producto.FOTOS;
    vistaPrevia.style.display = 'block';
  } else {
    vistaPrevia.style.display = 'none';
  }

  modoEdicion = true;
  productoEdicionId = id;
  document.getElementById('form-titulo').textContent = 'Editar producto';
  document.getElementById('btn-cancelar').style.display = 'inline-block';

  // Scroll al formulario
  document.querySelector('.formulario-seccion').scrollIntoView({ behavior: 'smooth' });
}

// Cancelar edición
function cancelarEdicion() {
  modoEdicion = false;
  productoEdicionId = null;
  document.getElementById('producto-form').reset();
  document.getElementById('vista-previa').style.display = 'none';
  document.getElementById('imagen-input').value = '';
  document.getElementById('btn-cancelar').style.display = 'none';
  document.getElementById('form-titulo').textContent = 'Agregar nuevo producto';
}

// Borrar producto
function borrarProducto(id) {
  if (!confirm('¿Seguro que quieres eliminar este producto y su imagen? Esta acción no se puede deshacer.')) {
    return;
  }

  const data = dataManager.getStoredData();
  data.CATALOGO = data.CATALOGO.filter(p => p.ID !== id);
  dataManager.saveData(data);
  renderCatalogo();
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  renderCatalogo();
  setupFormHandlers();
});