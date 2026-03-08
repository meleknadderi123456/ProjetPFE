const db = require("../db");

exports.getStats = async (req,res)=>{

 try{

  const [users] = await db.query(
   "SELECT COUNT(*) as count FROM users"
  );

  const [agents] = await db.query(
   "SELECT COUNT(*) as count FROM agent"
  );

  

  const [vehicules] = await db.query(
   "SELECT COUNT(*) as count FROM vehicules"
  );

  res.json({
   users: users[0].count,
   agents: agents[0].count,
   vehicules: vehicules[0].count
  });

 }catch(err){
  console.error(err);
  res.status(500).json({message:"Server error"});
 }

};