const mongoose = require("mongoose");
const Product = require("../models/Product");

const CAMPOS_PRODUCTO_PERMITIDOS = [
  "nombre",
  "descripcion",
  "precio",
  "stock",
  "imagenUrl",
  "categorias",
];

const CAMPOS_QUE_ADMITEN_VACIO = ["descripcion", "imagenUrl"];

const obtenerDatosProducto = (datos) => {
  if (
    !datos ||
    typeof datos !== "object" ||
    Array.isArray(datos) ||
    Object.keys(datos).length === 0
  ) {
    return null;
  }

  const camposRecibidos = Object.keys(datos);

  const camposDesconocidos = camposRecibidos.filter(
    (campo) => !CAMPOS_PRODUCTO_PERMITIDOS.includes(campo),
  );

  if (camposDesconocidos.length > 0) {
    return null;
  }

  const contieneValoresInvalidos = camposRecibidos.some((campo) => {
    const valor = datos[campo];

    if (valor === null || valor === undefined) {
      return true;
    }

    if (typeof valor === "string" && !valor.trim()) {
      return !CAMPOS_QUE_ADMITEN_VACIO.includes(campo);
    }

    return false;
  });

  if (contieneValoresInvalidos) {
    return null;
  }

  return Object.fromEntries(
    camposRecibidos.map((campo) => [campo, datos[campo]]),
  );
};

// GET /api/productos
const obtenerProductos = async (req, res, next) => {
  try {
    const productos = await Product.find();

    res.json(productos);
  } catch (error) {
    next(error);
  }
};

// GET /api/productos/:id
const obtenerProductoPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        error: "ID de producto inválido.",
      });
    }

    const producto = await Product.findById(id);

    if (!producto) {
      return res.status(404).json({
        error: "Producto no encontrado.",
      });
    }

    res.json(producto);
  } catch (error) {
    next(error);
  }
};

// POST /api/productos
const crearProducto = async (req, res, next) => {
  try {
    const datosProducto = obtenerDatosProducto(req.body);

    if (!datosProducto) {
      return res.status(400).json({
        error:
          "Los datos del producto contienen campos no permitidos o tienen un formato inválido.",
      });
    }

    const producto = await Product.create(datosProducto);

    res.status(201).json(producto);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        error: "Datos del producto inválidos.",
      });
    }

    next(error);
  }
};

// PUT /api/productos/:id
const actualizarProducto = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        error: "ID de producto inválido.",
      });
    }

    const datosProducto = obtenerDatosProducto(req.body);

    if (!datosProducto) {
      return res.status(400).json({
        error:
          "Los datos del producto contienen campos no permitidos o tienen un formato inválido.",
      });
    }

    const producto = await Product.findOneAndUpdate(
      { _id: id },
      datosProducto,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!producto) {
      return res.status(404).json({
        error: "Producto no encontrado.",
      });
    }

    res.json(producto);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        error: "Datos del producto inválidos.",
      });
    }

    next(error);
  }
};

// DELETE /api/productos/:id
const eliminarProducto = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        error: "ID de producto inválido.",
      });
    }

    const producto = await Product.findByIdAndDelete(id);

    if (!producto) {
      return res.status(404).json({
        error: "Producto no encontrado.",
      });
    }

    res.json({
      mensaje: "Producto eliminado correctamente.",
      producto,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
