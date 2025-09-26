const db = require("../database/conexion.js");

class CobrosController {
  async cobrarcuota(req, res) {
    const cfechacobro = new Date();

    const { idsocio, anocobro, mescobro, recibo, importe } = req.body;

    if (!idsocio || !anocobro || !mescobro)
      return res.status(400).json({ error: "Faltan datos obligatorios" });

    try {
      const sql = `
          INSERT INTO cobros (idsocio, anocobro, mescobro, recibo, importe, fechacobro)
          VALUES (?, ?, ?, ?,?,?)
        `;
      const [result] = await db.query(sql, [
        idsocio,
        anocobro,
        mescobro,
        recibo,
        importe,
        cfechacobro,
      ]);

      return res.status(201).json({ id: result.insertId });
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }

  async cuotaActual(req, res) {
    try {
      const sql = "SELECT cuota FROM valores LIMIT 1"; // LIMIT 1 por claridad
      const [rows] = await db.query(sql);

      if (rows.length === 0) {
        return res
          .status(404)
          .json({ error: "No se encontró el valor de cuota" });
      }

      return res.json({ cuota: rows[0].cuota });
    } catch (err) {
      console.error("Error en cuotaactual:", err);
      return res.status(500).json({ error: err.message });
    }
  }

  async validarRecibo(req, res) {
    const { recibo, idsocio } = req.params;

    try {
      const sql = "SELECT idsocio FROM cobros WHERE recibo = ?";
      const [rows] = await db.query(sql, [recibo]);

      if (rows.length === 0) {
        // No existe el recibo → válido
        return res.json({ valido: true });
      }

      // Existe, verifico si es del mismo socio
      const reciboSocio = rows[0].idsocio;
      if (reciboSocio == idsocio) {
        return res.json({ valido: true });
      }

      // Existe y es de otro socio → inválido
      return res.json({ valido: false });
    } catch (err) {
      console.error("Error en validarRecibo:", err);
      return res.status(500).json({ error: err.message });
    }
  }

  async consultarCobros(req, res) {
    const { idsocio } = req.params;

    try {
      const [rows] = await db.query(
        `SELECT 
           idcobro,
           CONCAT(mescobro, '/', anocobro) AS mescobro,
           DATE_FORMAT(fechacobro, '%d/%m/%y') AS fechacobro,
           idsocio,
           importe,
           recibo
         FROM cobros
         WHERE idsocio = ?
         ORDER BY anocobro DESC, mescobro DESC`,
        [idsocio]
      );

      if (rows.length === 0) {
        return res.status(404).json({ error: "Sin cobros" });
      }

      console.log("Cobros encontrados:", JSON.stringify(rows, null, 2));
      return res.status(200).json(rows);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
}

module.exports = new CobrosController();
