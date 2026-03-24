const db = require("../db");

/* =========================
   GET ALL PLANNING
========================= */
exports.getPlanning = async (req, res) => {
 try {
  // Vérification du rôle
  if(req.user.role === "agent") {
    // Agent ne voit que son planning
    const mat = req.user.mat ; // ou req.user.id si tu as un id unique
    const [rows] = await db.query(`
      SELECT 
        planning.date_service,
        ligne.lib_ligne,
        vehicules.matricule_vehicule,
        planning.heure_debut,
        planning.heure_fin
      FROM planning
      LEFT JOIN ligne ON planning.code_ligne = ligne.code_ligne
      LEFT JOIN vehicules ON planning.id_vehicule = vehicules.id_vehicules
      WHERE planning.mat_agent = ?
    `, [mat]);

    return res.json(rows);
  }

  // GRH voit tout
  const [rows] = await db.query(`
   SELECT 
   planning.id_planning,
   planning.date_service,
   ligne.lib_ligne,
   vehicules.matricule_vehicule,
   agent.nom,
   planning.heure_debut,
   planning.heure_fin
   FROM planning
   JOIN ligne ON planning.code_ligne = ligne.code_ligne
   JOIN vehicules ON planning.id_vehicule = vehicules.id_vehicules
   LEFT JOIN agent ON planning.mat_agent = agent.mat
  `);

  res.json(rows);

 } catch (err) {
  res.status(500).json(err);
 }
};

/* =========================
   CREATE PLANNING
========================= */
exports.addPlanning = async (req, res) => {
  try {
    // Seul le GRH peut ajouter un planning
    if(req.user.role !== "grh") {
      return res.status(403).json({ message: "Seul le GRH peut ajouter un planning ❌" });
    }

    const {
     date_service,
     code_ligne,
     id_vehicule,
     mat_agent,
     heure_debut,
     heure_fin
    } = req.body;

    await db.query(
     `INSERT INTO planning
     (date_service, code_ligne, id_vehicule, mat_agent, heure_debut, heure_fin)
     VALUES (?,?,?,?,?,?)`,
     [date_service, code_ligne, id_vehicule, mat_agent, heure_debut, heure_fin]
    );

    res.json({ message: "Planning ajouté ✅" });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   UPDATE PLANNING
========================= */
exports.updatePlanning = async (req, res) => {
  try {
    // Seul le GRH peut modifier
    if(req.user.role !== "grh") {
      return res.status(403).json({ message: "Seul le GRH peut modifier un planning ❌" });
    }

    const id = req.params.id;
    const {
     date_service,
     code_ligne,
     id_vehicule,
     mat_agent,
     heure_debut,
     heure_fin
    } = req.body;

    await db.query(
     `UPDATE planning SET
     date_service=?,
     code_ligne=?,
     id_vehicule=?,
     mat_agent=?,
     heure_debut=?,
     heure_fin=?
     WHERE id_planning=?`,
     [date_service, code_ligne, id_vehicule, mat_agent, heure_debut, heure_fin, id]
    );

    res.json({ message: "Planning modifié ✅" });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   DELETE PLANNING
========================= */
exports.deletePlanning = async (req, res) => {
  try {
    // Seul le GRH peut supprimer
    if(req.user.role !== "grh") {
      return res.status(403).json({ message: "Seul le GRH peut supprimer un planning ❌" });
    }

    const id = req.params.id;

    await db.query(
     `DELETE FROM planning WHERE id_planning=?`,
     [id]
    );

    res.json({ message: "Planning supprimé ✅" });

  } catch (err) {
    res.status(500).json(err);
  }
};

exports.getPlanningByAgent = async (req,res)=>{
 try{
  const mat = req.params.id;
  const [rows] = await db.query(`
    SELECT 
      planning.date_service,
      ligne.lib_ligne,
      vehicules.matricule_vehicule,
      planning.heure_debut,
      planning.heure_fin
    FROM planning
    LEFT JOIN ligne ON planning.code_ligne = ligne.code_ligne
    LEFT JOIN vehicules ON planning.id_vehicule = vehicules.id_vehicules
    WHERE planning.mat_agent = ?
  `,[mat]);

  res.json(rows);
 }catch(err){
  console.log(err); 
  res.status(500).json({error: err.message});
 }
}