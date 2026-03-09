const db = require("../db");

exports.addConge = async (req,res)=>{

 try{

  const {agentId,date_debut,date_fin,raison} = req.body;

  await db.query(
   `INSERT INTO conge (agentId,date_debut,date_fin,raison)
    VALUES (?,?,?,?)`,
   [agentId,date_debut,date_fin,raison]
  );

  res.json({message:"Demande envoyée"});

 }catch(err){
  console.log(err);
  res.status(500).json({message:"Error"});
 }

};
exports.getAgentConges = async (req,res)=>{

 try{

  const agentId = req.params.agentId;

  const [rows] = await db.query(
   "SELECT * FROM conge WHERE agentId=? ORDER BY created_at DESC",
   [agentId]
  );

  res.json(rows);

 }catch(err){
  console.log(err);
 }

};

exports.getAllConges = async (req,res)=>{

 try{

  const [rows] = await db.query(`
   SELECT 
   c.*,
   a.nom,
   a.prenom
   FROM conge c
   JOIN agent a ON c.agentId = a.id_agent
   ORDER BY c.created_at DESC
  `);

  res.json(rows);

 }catch(err){
  console.log(err);
 }

};

exports.acceptConge = async (req,res)=>{

 const id = req.params.id;

 await db.query(
  "UPDATE conge SET status='Accepté' WHERE id_conge=?",
  [id]
 );

 res.json({message:"Congé accepté"});

};

exports.refuseConge = async (req,res)=>{

 const id = req.params.id;

 await db.query(
  "UPDATE conge SET status='Refusé' WHERE id_conge=?",
  [id]
 );

 res.json({message:"Congé refusé"});

};
exports.getAgentConges = async (req,res)=>{

 try{

  const agentId = req.params.agentId;

  const [rows] = await db.query(
   "SELECT * FROM conge WHERE agentId=? ORDER BY created_at DESC",
   [agentId]
  );

  res.json(rows);

 }catch(err){
  console.log(err);
 }

};