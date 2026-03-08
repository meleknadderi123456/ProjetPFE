const db = require("../db");

/* ================= GET VEHICULES ================= */

exports.getVehicules = (req, res) => {

  const sql = "SELECT * FROM vehicules ORDER BY id_vehicules DESC";

  db.query(sql, (err, result) => {

    if (err) return res.status(500).json(err);

    res.json(result);

  });

};

/* ================= ADD VEHICULE ================= */

exports.addVehicule = (req, res) => {

  const {
    matricule_vehicule,
    modele,
    marque,
    status,
    date_mise_en_service
  } = req.body;

  const sql = `
    INSERT INTO vehicules 
    (matricule_vehicule, modele, marque, status, date_mise_en_service)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [matricule_vehicule, modele, marque, status, date_mise_en_service],
    (err, result) => {

      if (err) return res.status(500).json(err);

      res.json({ message: "Véhicule ajouté" });

    }
  );

};

/* ================= UPDATE VEHICULE ================= */

exports.updateVehicule = (req, res) => {

  const id = req.params.id;

  const {
    matricule_vehicule,
    modele,
    marque,
    status,
    date_mise_en_service
  } = req.body;

  const sql = `
    UPDATE vehicules 
    SET matricule_vehicule=?,
        modele=?,
        marque=?,
        status=?,
        date_mise_en_service=?
    WHERE id_vehicules=?
  `;

  db.query(
    sql,
    [matricule_vehicule, modele, marque, status, date_mise_en_service, id],
    (err, result) => {

      if (err) return res.status(500).json(err);

      res.json({ message: "Véhicule modifié" });

    }
  );

};

/* ================= DELETE VEHICULE ================= */

exports.deleteVehicule = (req, res) => {

  const id = req.params.id;

  const sql = "DELETE FROM vehicules WHERE id_vehicules=?";

  db.query(sql, [id], (err, result) => {

    if (err) return res.status(500).json(err);

    res.json({ message: "Véhicule supprimé" });

  });

};