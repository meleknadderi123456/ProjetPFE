import { useState } from "react";
import axios from "axios";
import "../style/login.css";

export default function Login(){

 const [email,setEmail] = useState("");
 const [password,setPassword] = useState("");

 const handleLogin = async () => {

  try{

   if(!email || !password){
     alert("Please fill all fields");
     return;
   }

   const res = await axios.post(
     "http://localhost:5000/api/auth/login",
     { email,password }
   );

   // ✅ STORAGE صحيح
   localStorage.setItem("token", res.data.token);
   localStorage.setItem("role", res.data.role);
   localStorage.setItem("mat", res.data.mat); // 
   localStorage.setItem("employeeId", res.data.employeeId); // 

   // ✅ REDIRECT صحيح
   if(res.data.role === "directeurExploitation"){
     window.location="/directeurExploitation";
   }
   else if(res.data.role === "employee"){
     window.location="/employee";
   }
   else{
     alert("Role inconnu");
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

   </div>
  </div>
 );
}