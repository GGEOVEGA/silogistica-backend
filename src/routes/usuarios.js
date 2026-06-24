const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const { verificarToken, soloAdmin } = require("../middleware/auth");
const prisma = new PrismaClient();

// Listar usuarios (solo admin)
router.get("/", verificarToken, soloAdmin, async (req, res) => {
  const usuarios = await prisma.usuario.findMany({
    select: {
      id: true,
      nombre: true,
      email: true,
      rol: true,
      activo: true,
      creadoEn: true,
    },
  });
  res.json(usuarios);
});

// Crear usuario (solo admin)
router.post("/", verificarToken, soloAdmin, async (req, res) => {
  const { nombre, email, password, rol } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const usuario = await prisma.usuario.create({
      data: { nombre, email, password: hash, rol: rol || "operario" },
    });
    res.json({
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    });
  } catch (error) {
    res.status(400).json({ error: "El email ya existe" });
  }
});

// Activar/desactivar usuario (solo admin)
router.patch("/:id/estado", verificarToken, soloAdmin, async (req, res) => {
  const { activo } = req.body;
  const usuario = await prisma.usuario.update({
    where: { id: parseInt(req.params.id) },
    data: { activo },
  });
  res.json({ id: usuario.id, activo: usuario.activo });
});

module.exports = router;
