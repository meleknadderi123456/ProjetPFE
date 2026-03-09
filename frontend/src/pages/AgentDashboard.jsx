import { useState ,useEffect} from "react";

export default function AgentDashboard(){

 const [page,setPage] = useState("planning");

 return(
  <div className="dashboard-container">

   {/* Sidebar */}
   <div className="sidebar">

    <h2>Agent Panel</h2>

    <ul>
     <li onClick={()=>setPage("planning")}>📅 Planning</li>
     <li onClick={()=>setPage("heures")}>⏱ Heures</li>
     <li onClick={()=>setPage("conge")}>🌴 Congé</li>
     <li onClick={()=>setPage("reclamation")}>⚠ Réclamation</li>
     <li onClick={()=>setPage("notifications")}>🔔 Notifications</li>
     <li onClick={()=>setPage("historique")}>📜 Historique</li>
    </ul>

   </div>


   {/* Content */}
   <div className="dashboard-content">

    {page==="planning" && <Planning/>}
    {page==="heures" && <Heures/>}
    {page==="conge" && <Conge/>}
    {page==="reclamation" && <Reclamation/>}
    {page==="notifications" && <Notifications/>}
    {page==="historique" && <Historique/>}

   </div>

  </div>
 )
}



function Planning(){

 const [planning,setPlanning] = useState([]);

 useEffect(()=>{
  fetchPlanning();
 },[]);

 const fetchPlanning = async()=>{

 const agentMat = localStorage.getItem("mat_agent");

if(!agentMat){
  console.error("mat_agent not found in localStorage");
  return null;
}


 const res = await fetch(
  `http://localhost:5000/api/planning/agent/${agentMat}`
 );

 const data = await res.json();

 if(Array.isArray(data)){
  setPlanning(data);
 }else{
  setPlanning([]);
 }

};

 return(
  <div className="table-section">

   <h2>📅 Mon Planning</h2>

   <table>
    <thead>
     <tr>
      <th>Date</th>
      <th>Ligne</th>
      <th>Vehicule</th>
      <th>Heure Debut</th>
      <th>Heure Fin</th>
     </tr>
    </thead>

    <tbody>
     {planning.map((p,i)=>(
      <tr key={i}>
       <td>{p.date_service}</td>
       <td>{p.lib_ligne}</td>
       <td>{p.matricule_vehicule}</td>
       <td>{p.heure_debut}</td>
       <td>{p.heure_fin}</td>
      </tr>
     ))}
    </tbody>

   </table>

  </div>
 )
}



function Heures(){
 return(
  <div className="cards">

   <div className="card">
    <h3>Heures travaillées</h3>
    
   </div>

   <div className="card">
    <h3>Heures supplémentaires</h3>
    
   </div>

   <div className="card">
    <h3>Heures absentes</h3>
   
   </div>

  </div>
 )
}



function Conge(){

 const [dateDebut,setDateDebut] = useState("");
 const [dateFin,setDateFin] = useState("");
 const [raison,setRaison] = useState("");

 const send = async()=>{

  const agentId = localStorage.getItem("agentId");

  await fetch("http://localhost:5000/api/conges",{

   method:"POST",

   headers:{
    "Content-Type":"application/json"
   },

   body:JSON.stringify({
    agentId,
    date_debut:dateDebut,
    date_fin:dateFin,
    raison
   })

  });

  alert("Demande envoyée ✅");

 }

 return(

  <form className="abs-form">

   <h2>🌴 Demande de Congé</h2>

   <input
    type="date"
    onChange={(e)=>setDateDebut(e.target.value)}
   />

   <input
    type="date"
    onChange={(e)=>setDateFin(e.target.value)}
   />

   <textarea
    placeholder="Raison"
    onChange={(e)=>setRaison(e.target.value)}
   />

   <button type="button" onClick={send}>
    Envoyer
   </button>

  </form>

 )

}



function Reclamation(){

 const [msg,setMsg] = useState("");

 const send = async () => {

  if(!msg){
   alert("Ecrire votre réclamation");
   return;
  }

  try{

   const agentId = localStorage.getItem("agentId");

await fetch("http://localhost:5000/api/reclamations",{
 method:"POST",
 headers:{
  "Content-Type":"application/json"
 },
 body:JSON.stringify({
  agentId,
  message:msg
 })
});

   alert("Réclamation envoyée ✅");
   setMsg("");

  }catch(err){
   console.log(err);
   alert("Erreur envoi ❌");
  }

 }

 return(
  <form className="abs-form">

   <h2>⚠ Réclamation</h2>

   <textarea
    placeholder="Votre réclamation"
    value={msg}
    onChange={(e)=>setMsg(e.target.value)}
   />

   <button type="button" onClick={send}>
    Envoyer
   </button>

  </form>
 )
}



function Notifications(){

 const [notifications,setNotifications] = useState([]);
 const [conges,setConges] = useState([]);

 useEffect(()=>{
  fetchNotifications();
  fetchConges();
 },[]);


 // RECLAMATIONS
 const fetchNotifications = async()=>{

  try{

   const agentId = localStorage.getItem("agentId");

   const res = await fetch(
    `http://localhost:5000/api/reclamations/agent/${agentId}`
   );

   const data = await res.json();

   const filtered = data.filter(r => r.reponse);

   setNotifications(filtered);

  }catch(err){
   console.log(err);
  }

 };


 // CONGES
 const fetchConges = async()=>{

  try{

   const agentId = localStorage.getItem("agentId");

   const res = await fetch(
    `http://localhost:5000/api/conges/agent/${agentId}`
   );

   const data = await res.json();

   const filtered = data.filter(c => c.status !== "En attente");

   setConges(filtered);

  }catch(err){
   console.log(err);
  }

 };


 return(
  <div className="table-section">

   <h2>🔔 Notifications</h2>


   {/* RECLAMATIONS */}

   <h3>Réclamations</h3>

   <table>

    <thead>
     <tr>
      <th>Date</th>
      <th>Réclamation</th>
      <th>Réponse GRH</th>
     </tr>
    </thead>

    <tbody>

     {notifications.map((n)=>(
      <tr key={n.id_reclamation}>
       <td>{n.date}</td>
       <td>{n.message}</td>
       <td>{n.reponse}</td>
      </tr>
     ))}

    </tbody>

   </table>


   {/* CONGES */}

   <h3 style={{marginTop:"40px"}}>Congés</h3>

   <table>

    <thead>
     <tr>
      <th>Date début</th>
      <th>Date fin</th>
      <th>Status</th>
     </tr>
    </thead>

    <tbody>

     {conges.map((c)=>(
      <tr key={c.id_conge}>

       <td>{c.date_debut}</td>
       <td>{c.date_fin}</td>

       <td>

        {c.status==="Accepté" && (
         <span style={{color:"green"}}>
          Congé accepté ✅
         </span>
        )}

        {c.status==="Refusé" && (
         <span style={{color:"red"}}>
          Congé refusé ❌
         </span>
        )}

       </td>

      </tr>
     ))}

    </tbody>

   </table>

  </div>
 )

}



function Historique(){
 return(
  <div className="table-section">

   <h2>📜 Historique</h2>

   
  </div>
 )
}