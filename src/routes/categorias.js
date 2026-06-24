const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { verificarToken, soloAdmin } = require("../middleware/auth");
const prisma = new PrismaClient();

router.get("/", verificarToken, async (req, res) => {
  const categorias = await prisma.categoria.findMany({
    include: { _count: { select: { productos: true } } },
  });
  res.json(categorias);
});

router.post("/", verificarToken, soloAdmin, async (req, res) => {
  const { nombre, descripcion } = req.body;
  try {
    const categoria = await prisma.categoria.create({
      data: { nombre, descripcion },
    });
    res.json(categoria);
  } catch {
    res.status(400).json({ error: "La categoría ya existe" });
  }
});

router.put("/:id", verificarToken, soloAdmin, async (req, res) => {
  const { nombre, descripcion } = req.body;
  const categoria = await prisma.categoria.update({
    where: { id: parseInt(req.params.id) },
    data: { nombre, descripcion },
  });
  res.json(categoria);
});

router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
  await prisma.categoria.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ mensaje: "Categoría eliminada" });
});

module.exports = router;
