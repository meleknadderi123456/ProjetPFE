import { useState } from "react";
import axios from "axios";
import "../style/login.css";

export default function Login(){

 const [email,setEmail] = useState("");
 const [password,setPassword] = useState("");

 const handleLogin = async () => {

  try{

   //  Validation frontend
   if(!email || !password){
     alert("Please fill all fields");
     return;
   }

   const res = await axios.post(
     "http://localhost:5000/api/auth/login",
     { email,password }
   );

   localStorage.setItem("token",res.data.token);
   localStorage.setItem("role",res.data.role);
   localStorage.setItem("mat_agent", res.data.mat);
   
   localStorage.setItem("agentId",res.data.agentId);

   // Redirect by role
if(res.data.role === "admin"){
  window.location="/admin-space/users";
}
else if(res.data.role === "grh"){
  window.location="/grh";
}
else if(res.data.role === "agent"){
  window.location="/agent";
}
else if(res.data.role === "assistant_saisie"){   // 👈 جديد
  window.location="/assistant";                  // 👈 route متاع dashboard
}

  }catch(err){
   alert(
     err.response?.data?.message ||
     "Login failed"
   );
  }
 }

 return(
  <div className="login-container">
   <div className="login-box">

    <h2>System Login</h2>

    <input
     placeholder="Email"
     onChange={(e)=>setEmail(e.target.value)}
    />

    <input
     type="password"
     placeholder="Password"
     onChange={(e)=>setPassword(e.target.value)}
    />

    <button onClick={handleLogin}>
     Login
    </button>
    <p 
  style={{ cursor: "pointer", color: "blue" }}
  onClick={() => window.location="/forgot-password"}
>
  Mot de passe oublié ?
</p>

   </div>
  </div>
 );
}