const db = require("../db");

// ==========================
// GET ALL ABSENCES
// ==========================
exports.getAbsences = (req,res)=>{

 db.query(`
 SELECT 
  a.id_absence,
  ag.nom,
  ag.prenom,
  ag.mat AS matricule,
  ag.fonction,
  a.date_debut,
  a.date_fin,
  a.type,
  a.statut,
  a.justification,
  a.file_path
 FROM absence a
 JOIN agent ag ON a.mat = ag.mat
 ORDER BY a.id_absence DESC
 `,
 (err,result)=>{

   if(err){
     console.log(err);
     return res.status(500).json(err);
   }

   res.json(result);

 });

};


// ==========================
// ADD ABSENCE
// ==========================
exports.addAbsence = (req,res)=>{

 const {
   mat,
   date_debut,
   date_fin,
   type,
   statut,
   justification
 } = req.body;

 const file_path = req.file ? req.file.path : null;

 db.query(
  `INSERT INTO absence
   (mat,date_debut,date_fin,type,statut,justification,file_path)
   VALUES (?,?,?,?,?,?,?)`,
  [mat,date_debut,date_fin,type,statut,justification,file_path],
  (err)=>{

    if(err){
      console.log(err);
      return res.status(500).json(err);
    }

    res.json({
      message:"Absence ajoutée"
    });

  }
 );

};


// ==========================
// UPDATE STATUT
// ==========================
exports.updateStatut = (req,res)=>{

 const { statut } = req.body;

 db.query(
  "UPDATE absence SET statut=? WHERE id_absence=?",
  [statut,req.params.id],
  (err)=>{

    if(err){
      console.log(err);
      return res.status(500).json(err);
    }

    res.json({
      message:"Statut updated"
    });

  }
 );

};


// ==========================
// DELETE ABSENCE
// ==========================
exports.deleteAbsence = (req,res)=>{

 db.query(
   "DELETE FROM absence WHERE id_absence=?",
   [req.params.id],
   (err)=>{

     if(err){
       console.log(err);
       return res.status(500).json(err);
     }

     res.json({
       message:"Absence deleted"
     });

   }
 );

};