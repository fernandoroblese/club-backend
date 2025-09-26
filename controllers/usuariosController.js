// controllers/usuariosController.js
const db = require("../database/conexion");
const jsonwebtoken = require("jsonwebtoken");
const bcrypt = require("bcrypt");

secretKey = process.env.JWT_SECRET;

//registro de usuarios
const registrousuario = async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Usuario y contraseña requeridos" });
  }

  const sqlCheck = "SELECT * FROM usuarios WHERE username = ?";
  db.query(sqlCheck, [username], async (err, results) => {
    if (err) {
      return res
        .status(500)
        .json({ error: "Error en la base de datos", detalles: err });
    }

    // ✅ CORREGIDO: Esto es como se chequea si el usuario ya existe
    if (results.length > 0) {
      return res.status(401).json({ error: "Usuario ya existe" });
    }

    try {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      const sqlInsert =
        "INSERT INTO usuarios (username, password, role) VALUES (?, ?, ?)";
      db.query(sqlInsert, [username, hashedPassword, role], (err, result) => {
        if (err) {
          return res.status(500).json({ error: "Error al insertar usuario" });
        }

        res.status(201).json({
          message: "Usuario creado correctamente",
          userId: result.insertId,
        });
      });
    } catch (error) {
      res.status(500).json({ error: "Error al encriptar la contraseña" });
    }
  });
};

// Login de usuario

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Usuario y contraseña requeridos" });
    }

    const [results] = await db.query(
      "SELECT * FROM usuarios WHERE username = ? LIMIT 1",
      [username]
    );

    if (results.length === 0) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    const usuario = results[0];
    const esValido = await bcrypt.compare(password, usuario.password);

    if (!esValido) {
      return res.status(401).json({ error: "Contraseña incorrecta" });
    }

    const etoken = jsonwebtoken.sign(
      {
        id: usuario.id,
        username: usuario.username,
        role: usuario.role,
      },
      secretKey,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      mensaje: "Login exitoso",
      etoken,
      usuario: {
        id: usuario.id,
        username: usuario.username,
        role: usuario.role,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    return res.status(500).json({ error: "Error en el servidor" });
  }
};

module.exports = {
  login,
  registrousuario,
};
