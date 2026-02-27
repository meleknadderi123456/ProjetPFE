const db = require("../db");

exports.getStats = async (req,res)=>{

 try{

  const [users] = await db.promise().query(
   "SELECT COUNT(*) as count FROM users"
  );

  const [agents] = await db.promise().query(
   "SELECT COUNT(*) as count FROM agent"
  );

  const [grh] = await db.promise().query(
   "SELECT COUNT(*) as count FROM grh"
  );

  const [vehicules] = await db.promise().query(
   "SELECT COUNT(*) as count FROM vehicules"
  );

  res.json({
   users: users[0].count,
   agents: agents[0].count,
   grh: grh[0].count,
   vehicules: vehicules[0].count
  });

 }catch(err){
  console.error(err);
  res.status(500).json({message:"Server error"});
 }

}