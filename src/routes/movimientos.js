const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { verificarToken } = require("../middleware/auth");
const prisma = new PrismaClient();

router.get("/", verificarToken, async (req, res) => {
  const movimientos = await prisma.movimiento.findMany({
    include: {
      producto: true,
      usuario: { select: { id: true, nombre: true, rol: true } },
    },
    orderBy: { fecha: "desc" },
    take: 100,
  });
  res.json(movimientos);
});

router.post("/", verificarToken, async (req, res) => {
  const { productoId, tipo, cantidad, observacion } = req.body;
  const cant = parseInt(cantidad);
  try {
    const producto = await prisma.producto.findUnique({
      where: { id: parseInt(productoId) },
    });
    if (!producto)
      return res.status(404).json({ error: "Producto no encontrado" });
    let nuevoStock = producto.stockActual;
    if (tipo === "entrada") nuevoStock += cant;
    else if (tipo === "salida") {
      if (producto.stockActual < cant)
        return res.status(400).json({ error: "Stock insuficiente" });
      nuevoStock -= cant;
    }
    const [movimiento] = await prisma.$transaction([
      prisma.movimiento.create({
        data: {
          productoId: parseInt(productoId),
          tipo,
          cantidad: cant,
          observacion,
          usuarioId: req.usuario.id,
        },
        include: {
          producto: true,
          usuario: { select: { id: true, nombre: true, rol: true } },
        },
      }),
      prisma.producto.update({
        where: { id: parseInt(productoId) },
        data: { stockActual: nuevoStock },
      }),
    ]);
    res.json(movimiento);
  } catch (error) {
    res.status(500).json({ error: "Error al registrar movimiento" });
  }
});

module.exports = router;
