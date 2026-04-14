import { useState } from "react";
import axios from "axios";

export default function ForgotPassword(){

 const [email,setEmail] = useState("");

 const sendRequest = async ()=>{

  if(!email){
    alert("Entrer votre email");
    return;
  }

  try{

    await axios.post("http://localhost:5000/api/auth/forgot-password",{
      email
    });

    alert("Demande envoyée à l'admin ✅");

  }catch(err){
    alert(err.response?.data?.message || "Erreur");
  }

 }

 return(
  <div className="login-container">
   <div className="login-box">

    <h2>Mot de passe oublié</h2>

    <input
     placeholder="Votre email"
     onChange={(e)=>setEmail(e.target.value)}
    />

    <button onClick={sendRequest}>
     Envoyer demande
    </button>

   </div>
  </div>
 );
}