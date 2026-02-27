const db = require("../db");

/* GET ALL */
exports.getGrh = (req,res)=>{
 db.query("SELECT * FROM grh",(err,result)=>{
  if(err) return res.status(500).json(err);
  res.json(result);
 });
}

/* ADD */
exports.addGrh = (req,res)=>{
 const {nom,prenom,email,telephone} = req.body;

 db.query(
  "INSERT INTO grh(nom,prenom,email,telephone) VALUES (?,?,?,?)",
  [nom,prenom,email,telephone],
  (err,result)=>{
   if(err) return res.status(500).json(err);
   res.json({message:"GRH ajouté"});
  }
 );
}

/* UPDATE */
exports.updateGrh = (req,res)=>{
 const id = req.params.id;
 const {nom,prenom,email,telephone} = req.body;

 db.query(
  "UPDATE grh SET nom=?, prenom=?, email=?, telephone=? WHERE id_grh=?",
  [nom,prenom,email,telephone,id],
  (err,result)=>{
   if(err) return res.status(500).json(err);
   res.json({message:"GRH modifié"});
  }
 );
}

/* DELETE */
exports.deleteGrh = (req,res)=>{
 const id = req.params.id;

 db.query(
  "DELETE FROM grh WHERE id_grh=?",
  [id],
  (err,result)=>{
   if(err) return res.status(500).json(err);
   res.json({message:"GRH supprimé"});
  }
 );
}