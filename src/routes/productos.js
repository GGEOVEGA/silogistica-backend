const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { verificarToken, soloAdmin } = require("../middleware/auth");
const prisma = new PrismaClient();

router.get("/", verificarToken, async (req, res) => {
  const productos = await prisma.producto.findMany({
    include: { categoria: true },
    orderBy: { nombre: "asc" },
  });
  res.json(productos);
});

router.get("/alertas", verificarToken, async (req, res) => {
  const productos = await prisma.producto.findMany({
    where: { activo: true },
    include: { categoria: true },
  });
  const alertas = productos.filter((p) => p.stockActual <= p.stockMinimo);
  res.json(alertas);
});

router.post("/", verificarToken, soloAdmin, async (req, res) => {
  const {
    referencia,
    nombre,
    descripcion,
    stockActual,
    stockMinimo,
    stockMaximo,
    ubicacion,
    categoriaId,
  } = req.body;
  try {
    const producto = await prisma.producto.create({
      data: {
        referencia,
        nombre,
        descripcion,
        stockActual: parseInt(stockActual),
        stockMinimo: parseInt(stockMinimo),
        stockMaximo: parseInt(stockMaximo),
        ubicacion,
        categoriaId: parseInt(categoriaId),
      },
      include: { categoria: true },
    });
    res.json(producto);
  } catch {
    res.status(400).json({ error: "La referencia ya existe" });
  }
});

router.put("/:id", verificarToken, soloAdmin, async (req, res) => {
  const {
    nombre,
    descripcion,
    stockMinimo,
    stockMaximo,
    ubicacion,
    categoriaId,
  } = req.body;
  const producto = await prisma.producto.update({
    where: { id: parseInt(req.params.id) },
    data: {
      nombre,
      descripcion,
      stockMinimo: parseInt(stockMinimo),
      stockMaximo: parseInt(stockMaximo),
      ubicacion,
      categoriaId: parseInt(categoriaId),
    },
    include: { categoria: true },
  });
  res.json(producto);
});

router.patch("/:id/estado", verificarToken, soloAdmin, async (req, res) => {
  const { activo } = req.body;
  const producto = await prisma.producto.update({
    where: { id: parseInt(req.params.id) },
    data: { activo },
  });
  res.json(producto);
});

module.exports = router;
