const db = require("../db");


// ==========================
// GET ALL ABSENCES
// ==========================
exports.getAbsences = async (req,res)=>{

 try{

 const [rows] = await db.query(`
  SELECT 
    a.id_absence,
    ag.nom,
    ag.prenom,
    ag.matricule_agent AS matricule,
    a.date_debut,
    a.date_fin,
    a.type,
    a.statut,
    a.justification,
    a.file_path
  FROM base_absenteisme.absence a
  JOIN base_global.agent ag 
    ON a.mat = ag.matricule_agent
  ORDER BY a.id_absence DESC
`);

  res.json(rows);

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

};


// ==========================
// ADD ABSENCE
// ==========================
exports.addAbsence = async (req,res)=>{

 try{

  const {
   mat,
   date_debut,
   date_fin,
   type,
   statut,
   justification
  } = req.body;

  const file_path = req.file ? req.file.path : null;

  await db.query(
  `INSERT INTO base_absenteisme.absence
   (mat, date_debut, date_fin, type, statut, justification, file_path)
   VALUES (?,?,?,?,?,?,?)`,
  [mat, date_debut, date_fin, type, statut, justification, file_path]
);

  res.json({
   message:"Absence ajoutée"
  });

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

};


// ==========================
// UPDATE STATUT
// ==========================
exports.updateStatut = async (req,res)=>{

 try{

  const { statut } = req.body;

  await db.query(
   "UPDATE absence SET statut=? WHERE id_absence=?",
   [statut,req.params.id]
  );

  res.json({
   message:"Statut updated"
  });

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

};


// ==========================
// DELETE ABSENCE
// ==========================
exports.deleteAbsence = async (req,res)=>{

 try{

  await db.query(
   "DELETE FROM absence WHERE id_absence=?",
   [req.params.id]
  );

  res.json({
   message:"Absence deleted"
  });

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

};