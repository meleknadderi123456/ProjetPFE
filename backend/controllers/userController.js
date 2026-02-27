const db = require("../db");
const bcrypt = require("bcrypt");

/* ================= GET USERS ================= */

exports.getUsers = (req,res)=>{

 db.query(
  "SELECT id,nom,email,role,mat,created_at FROM users",
  (err,result)=>{
   if(err){
    console.log(err);
    return res.status(500).json(err);
   }

   res.json(result);
  }
 );

}


/* ================= ADD USER ================= */

exports.addUser = async(req,res)=>{

 try{

  const {nom,email,password,role,mat} = req.body;

  if(!nom || !email || !password || !role){
    return res.status(400).json("Missing fields");
  }

  const hashPassword = await bcrypt.hash(password,10);

  db.query(
   `
   INSERT INTO users
   (nom,email,password,role,mat)
   VALUES (?,?,?,?,?)
   `,
   [nom,email,hashPassword,role,mat],
   (err)=>{

    if(err){
     console.log(err);
     return res.status(500).json(err);
    }

    res.json({message:"User added"});

   }
  );

 }catch(err){
  res.status(500).json(err);
 }

}


/* ================= UPDATE USER ================= */

exports.updateUser = async(req,res)=>{

 const id = req.params.id;

 const {nom,email,password,role,mat} = req.body;

 try{

  let sql;
  let params;

  if(password && password !== ""){

   const hashPassword = await bcrypt.hash(password,10);

   sql = `
    UPDATE users 
    SET nom=?,email=?,password=?,role=?,mat=?
    WHERE id=?
   `;

   params = [nom,email,hashPassword,role,mat,id];

  }else{

   sql = `
    UPDATE users 
    SET nom=?,email=?,role=?,mat=?
    WHERE id=?
   `;

   params = [nom,email,role,mat,id];

  }

  db.query(sql,params,(err)=>{

   if(err){
    console.log(err);
    return res.status(500).json(err);
   }

   res.json({message:"User updated"});

  });

 }catch(err){
  res.status(500).json(err);
 }

}


/* ================= DELETE USER ================= */

exports.deleteUser = (req,res)=>{

 const id = req.params.id;

 db.query(
  "DELETE FROM users WHERE id=?",
  [id],
  (err)=>{

   if(err){
    console.log(err);
    return res.status(500).json(err);
   }

   res.json({message:"User deleted"});

  }
 );

}