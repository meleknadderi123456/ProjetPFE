const db = require("./db");
const bcrypt = require("bcryptjs");

function createAdmin(){

  const email = "AdminSRTB@srtb.com";
  const password = "AdminMalekNour8066!!";

  db.query(
    "SELECT * FROM users WHERE email=?",
    [email],
    async (err, results) => {

      if(err){
        console.error(err);
        return;
      }

      if(results.length > 0){
        console.log("Admin already exists");
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (email,password,role) VALUES (?,?,?)",
        [email, hashedPassword, "admin"],
        (err2)=>{
          if(err2){
            console.error(err2);
            return;
          }

          console.log("✅ Admin created successfully");
        }
      );

    }
  );

}

createAdmin();