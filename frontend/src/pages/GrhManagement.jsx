import { useEffect, useState } from "react";
import axios from "axios";
import "../style/grhManagement.css";

export default function GrhManagement(){

 const [grh,setGrh] = useState([]);
 const [editId,setEditId] = useState(null);

 const [form,setForm] = useState({
  nom:"",
  prenom:"",
  email:"",
  telephone:""
 });

 const loadGrh = async()=>{
   const res = await axios.get(
     "http://localhost:5000/api/grh",
     {
      headers:{
       Authorization:`Bearer ${localStorage.getItem("token")}`
      }
     }
   );

   setGrh(res.data);
 }

 useEffect(()=>{
  loadGrh();
 },[]);

 /* ADD OR UPDATE */
 const addGrh = async()=>{

   if(editId){

     await axios.put(
      `http://localhost:5000/api/grh/${editId}`,
      form,
      {
       headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
       }
      }
     );

     setEditId(null);

   }else{

     await axios.post(
      "http://localhost:5000/api/grh",
      form,
      {
       headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
       }
      }
     );

   }

   setForm({
    nom:"",
    prenom:"",
    email:"",
    telephone:""
   });

   loadGrh();
 }

 const deleteGrh = async(id)=>{
   await axios.delete(
    `http://localhost:5000/api/grh/${id}`,
    {
     headers:{
      Authorization:`Bearer ${localStorage.getItem("token")}`
     }
    }
   );

   loadGrh();
 }

 const editGrh = (g)=>{
   setForm(g);
   setEditId(g.id_grh);
 }

 return(
 <div className="grh-page">

  <h1 className="grh-title">Gestion GRH</h1>

  <div className="grh-form">

   <input placeholder="Nom"
    value={form.nom}
    onChange={e=>setForm({...form,nom:e.target.value})}
   />

   <input placeholder="Prénom"
    value={form.prenom}
    onChange={e=>setForm({...form,prenom:e.target.value})}
   />

   <input placeholder="Email"
    value={form.email}
    onChange={e=>setForm({...form,email:e.target.value})}
   />

   <input placeholder="Téléphone"
    value={form.telephone}
    onChange={e=>setForm({...form,telephone:e.target.value})}
   />

   <button onClick={addGrh}>
    {editId ? "Modifier GRH" : "Ajouter GRH"}
   </button>

  </div>

  <table className="grh-table">
   <thead>
    <tr>
     <th>ID</th>
     <th>Nom</th>
     <th>Prénom</th>
     <th>Email</th>
     <th>Téléphone</th>
     <th></th>
    </tr>
   </thead>

   <tbody>
    {grh.map(g=>(
     <tr key={g.id_grh}>
      <td>{g.id_grh}</td>
      <td>{g.nom}</td>
      <td>{g.prenom}</td>
      <td>{g.email}</td>
      <td>{g.telephone}</td>

      <td>
       <button onClick={()=>editGrh(g)}>Modifier</button>

       <button
        className="delete-btn"
        onClick={()=>deleteGrh(g.id_grh)}
       >
        Supprimer
       </button>
      </td>

     </tr>
    ))}
   </tbody>

  </table>

 </div>
 )
}