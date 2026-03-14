import { useEffect, useState } from "react";
import axios from "axios";

export default function CongesManagement(){

 const [conges,setConges] = useState([]);

 useEffect(()=>{
  fetchConges();
 },[]);

 const fetchConges = async()=>{

  const res = await axios.get(
   "http://localhost:5000/api/conges/admin/all"
  );

  setConges(res.data);

 };

 const accept = async(id)=>{

  await axios.put(
   `http://localhost:5000/api/conges/accept/${id}`
  );

  fetchConges();

 };

 const refuse = async(id)=>{

  await axios.put(
   `http://localhost:5000/api/conges/refuse/${id}`
  );

  fetchConges();

 };

 return(

  <div className="table-section">

   <h2>Gestion Congés Agents</h2>

   <table>

    <thead>
     <tr>
      <th>Nom</th>
      <th>Prénom</th>
      <th>Date début</th>
      <th>Date fin</th>
      <th>Raison</th>
      <th>Status</th>
      <th>Actions</th>
     </tr>
    </thead>

    <tbody>

     {conges.map((c)=>(
      <tr key={c.id_conge}>

       <td>{c.nom}</td>
       <td>{c.prenom}</td>
       <td>{c.date_debut?.slice(0,10)}</td>  {/* sans secondes */}
       <td>{c.date_fin?.slice(0,10)}</td>    {/* sans secondes */}
       <td>{c.raison}</td>
       <td>{c.status}</td>

       <td>

        {c.status==="En attente" && (
         <>
          <button onClick={()=>accept(c.id_conge)}>
           Accepter
          </button>

          <button onClick={()=>refuse(c.id_conge)}>
           Refuser
          </button>
         </>
        )}

       </td>

      </tr>
     ))}

    </tbody>

   </table>

  </div>

 )

}