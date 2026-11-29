const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const PRODUCT_CATEGORIES = [
  "living",
  "habitacion",
  "cocina",
  "oficina",
  "casa",
];

// Adapta el modelo de MongoDB al formato utilizado por el frontend.
export function normalizeProduct(product) {
  if (!product) return product;

  return {
    ...product,
    id: String(product.id ?? product._id ?? ""),
    name: product.name ?? product.nombre ?? "",
    description: product.description ?? product.descripcion ?? "",
    price: Number(product.price ?? product.precio ?? 0),
    stock: Number(product.stock ?? 0),
    image: product.image ?? product.imagenUrl ?? "",
    alt: product.alt ?? product.name ?? product.nombre ?? "",
    categories: product.categories ?? product.categorias ?? "casa",
  };
}

export function productImageSrc(image) {
  if (!image) return "/assets/sofa-patagonia.png";

  if (/^(https?:|data:|blob:)/i.test(image) || image.startsWith("/")) {
    return image;
  }

  return `/assets/${image}`;
}

function toApiPayload(product) {
  return {
    nombre: String(product.name ?? product.nombre ?? "").trim(),
    descripcion: String(
      product.description ?? product.descripcion ?? "",
    ).trim(),
    precio: Number(product.price ?? product.precio),
    stock: Number(product.stock ?? 0),
    imagenUrl: String(product.image ?? product.imagenUrl ?? "").trim(),
    categorias: String(product.categories ?? product.categorias ?? "").trim(),
  };
}

// Solicitudes de productos con autenticación y manejo de errores HTTP.
async function requestProductos(path = "", options = {}) {
  const token = localStorage.getItem("hermanos-jota-token");

  const response = await fetch(`${API_BASE}/productos${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(options.method && options.method !== "GET" && token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      body?.error ||
        body?.message ||
        "No se pudo completar la operación con productos.",
    );

    error.status = response.status;
    throw error;
  }

  return body;
}

// Obtiene productos exclusivamente desde el backend.
export async function getProductosStrict() {
  const products = await requestProductos();

  return Array.isArray(products) ? products.map(normalizeProduct) : [];
}

// Obtiene el catálogo.
export async function getProductos() {
  return getProductosStrict();
}

// Funciones de administración.
export async function getAdminProductos() {
  return getProductosStrict();
}

export async function getAdminProductoById(id) {
  const product = await requestProductos(`/${encodeURIComponent(id)}`);

  return normalizeProduct(product);
}

export async function createProducto(product) {
  const result = await requestProductos("", {
    method: "POST",
    body: JSON.stringify(toApiPayload(product)),
  });

  return normalizeProduct(result);
}

export async function updateProducto(id, product) {
  const result = await requestProductos(`/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(toApiPayload(product)),
  });

  return normalizeProduct(result);
}

export async function deleteProducto(id) {
  return requestProductos(`/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Normalización y filtrado de categorías.
export function normalizeCategories(categories = "") {
  return String(categories).toLowerCase().trim().split(/\s+/).filter(Boolean);
}

export function filterProducts(products, { category = "", search = "" } = {}) {
  const normalizedCategory = category.trim().toLowerCase();
  const normalizedSearch = search.trim().toLowerCase();

  return products.filter((product) => {
    const categories = normalizeCategories(product?.categories);

    const matchesCategory =
      !normalizedCategory ||
      categories.includes(normalizedCategory) ||
      normalizedCategory === "all";

    const haystack =
      `${product?.name ?? ""} ${product?.categories ?? ""}`.toLowerCase();

    const matchesSearch =
      !normalizedSearch || haystack.includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });
}

// Obtiene un producto individual desde el backend.
export async function getProductoById(id) {
  const product = await requestProductos(`/${encodeURIComponent(id)}`);

  return normalizeProduct(product);
}

// Registra un pedido para el usuario autenticado.
export async function createPedido(payload, token) {
  const response = await fetch(`${API_BASE}/pedidos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(body.error || "No se pudo registrar el pedido.");

    error.status = response.status;
    throw error;
  }

  return body;
}

// Obtiene el historial de pedidos del usuario autenticado.
export async function getMisPedidos(token) {
  const response = await fetch(`${API_BASE}/pedidos/mis-pedidos`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      body.error || "No se pudo obtener el historial de pedidos.",
    );

    error.status = response.status;
    throw error;
  }

  return body;
}
// Envía un mensaje desde el formulario de contacto.
export async function sendContactMessage(payload) {
  const response = await fetch(`${API_BASE}/contacto`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(body.error || "No se pudo enviar el mensaje.");

    error.status = response.status;
    throw error;
  }

  return body;
}
