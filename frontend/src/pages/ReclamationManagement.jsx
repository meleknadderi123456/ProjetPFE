import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function ReclamationManagement() {

 const [reclamations,setReclamations] = useState([]);
 const [loading,setLoading] = useState(true);

 // ================= FETCH =================
 const fetchReclamations = async () => {

  try{

   const res = await axios.get(
    "http://localhost:5000/api/reclamations/admin/all",
    {
     headers:{
      Authorization:`Bearer ${localStorage.getItem("token")}`
     }
    }
   );

   setReclamations(res.data);
   setLoading(false);

  }catch(err){
   console.log(err);
   toast.error("Erreur chargement");
  }

 };

 useEffect(()=>{
  fetchReclamations();
 },[]);

 // ================= UI =================
 return(

  <div className="dashboard-content">

   <h1>⚠ Gestion Réclamations</h1>

   {loading ? (
    <p>Loading...</p>
   ) : (

    <table className="table">

     <thead>
      <tr>
       <th>Agent</th>
       <th>Message</th>
       <th>Date</th>
       <th>Status</th>
      </tr>
     </thead>

     <tbody>

      {reclamations.map((rec)=>(
       <tr key={rec.id_reclamation}>

        <td>{rec.nom} {rec.prenom}</td>

        <td>{rec.message}</td>

        <td>
         {new Date(rec.date).toLocaleDateString()}
        </td>

        <td>
         <span
          style={{
           color: rec.status === "Traité" ? "green" : "orange"
          }}
         >
          {rec.status}
         </span>
        </td>

       </tr>
      ))}

     </tbody>

    </table>

   )}

  </div>
 );
}