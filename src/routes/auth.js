const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario)
      return res.status(401).json({ error: "Credenciales incorrectas" });
    if (!usuario.activo)
      return res.status(401).json({ error: "Usuario inactivo" });
    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido)
      return res.status(401).json({ error: "Credenciales incorrectas" });
    const token = jwt.sign(
      {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );
    res.json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// Registro inicial admin (solo usar una vez)
router.post("/setup", async (req, res) => {
  const { nombre, email, password } = req.body;
  try {
    const existe = await prisma.usuario.findFirst();
    if (existe)
      return res.status(400).json({ error: "Ya existe un administrador" });
    const hash = await bcrypt.hash(password, 10);
    const usuario = await prisma.usuario.create({
      data: { nombre, email, password: hash, rol: "admin" },
    });
    res.json({
      mensaje: "Administrador creado",
      usuario: { id: usuario.id, nombre: usuario.nombre },
    });
  } catch (error) {
    res.status(500).json({ error: "Error al crear administrador" });
  }
});

module.exports = router;
