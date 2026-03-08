const db = require("../db");


// ===============================
// GET ALL RECLAMATIONS FOR GRH
// ===============================
exports.getAllReclamations = async (req, res) => {

  try {

    const [rows] = await db.query(`
      SELECT 
        r.id_reclamation,
        r.message,
        r.date,
        r.status,
        r.reponse,
        r.notification_agent,
        a.nom,
        a.prenom
      FROM reclamation r
      LEFT JOIN agent a 
      ON r.agentId = a.id_agent
      ORDER BY r.date DESC
    `);

    res.json(rows);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Database error" });

  }

};


// ===============================
// REPLY TO RECLAMATION
// ===============================
exports.replyReclamation = async (req, res) => {

  try {

    const { id } = req.params;
    const { reponse } = req.body;

    if (!reponse) {
      return res.status(400).json({ message: "Réponse obligatoire" });
    }

    await db.query(
      `UPDATE reclamation
       SET reponse = ?, 
           status = 'Traité',
           notification_agent = 1
       WHERE id_reclamation = ?`,
      [reponse, id]
    );

    res.json({ message: "Réponse envoyée avec notification" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });

  }

};


// ===============================
// DELETE RECLAMATION
// ===============================
exports.deleteReclamation = async (req, res) => {

  try {

    const { id } = req.params;

    await db.query(
      "DELETE FROM reclamation WHERE id_reclamation = ?",
      [id]
    );

    res.json({ message: "Réclamation supprimée" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Delete failed" });

  }

};