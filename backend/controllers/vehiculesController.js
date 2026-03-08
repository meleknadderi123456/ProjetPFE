const db = require("../db");

/* ================= GET VEHICULES ================= */

exports.getVehicules = async (req, res) => {

 try {

  const [rows] = await db.query(
   "SELECT * FROM vehicules ORDER BY id_vehicules DESC"
  );

  res.json(rows);

 } catch (err) {

  console.error(err);
  res.status(500).json(err);

 }

};


/* ================= ADD VEHICULE ================= */

exports.addVehicule = async (req, res) => {

 try {

  const {
   matricule_vehicule,
   modele,
   marque,
   status,
   date_mise_en_service
  } = req.body;

  await db.query(
   `INSERT INTO vehicules 
   (matricule_vehicule, modele, marque, status, date_mise_en_service)
   VALUES (?, ?, ?, ?, ?)`,
   [matricule_vehicule, modele, marque, status, date_mise_en_service]
  );

  res.json({ message: "Véhicule ajouté" });

 } catch (err) {

  console.error(err);
  res.status(500).json(err);

 }

};


/* ================= UPDATE VEHICULE ================= */

exports.updateVehicule = async (req, res) => {

 try {

  const id = req.params.id;

  const {
   matricule_vehicule,
   modele,
   marque,
   status,
   date_mise_en_service
  } = req.body;

  await db.query(
   `UPDATE vehicules 
    SET matricule_vehicule=?,
        modele=?,
        marque=?,
        status=?,
        date_mise_en_service=?
    WHERE id_vehicules=?`,
   [matricule_vehicule, modele, marque, status, date_mise_en_service, id]
  );

  res.json({ message: "Véhicule modifié" });

 } catch (err) {

  console.error(err);
  res.status(500).json(err);

 }

};


/* ================= DELETE VEHICULE ================= */

exports.deleteVehicule = async (req, res) => {

 try {

  const id = req.params.id;

  await db.query(
   "DELETE FROM vehicules WHERE id_vehicules=?",
   [id]
  );

  res.json({ message: "Véhicule supprimé" });

 } catch (err) {

  console.error(err);
  res.status(500).json(err);

 }

};