import { useEffect, useState } from "react";
import axios from "axios";
import "../style/AbsencesManagement.css";

export default function AbsencesManagement(){

const [absences,setAbsences] = useState([]);
const [agents,setAgents] = useState([]);
const [loading,setLoading] = useState(true);

const [formData,setFormData] = useState({
 matricule:"",
 nomComplet:"",
 date_debut:"",
 date_fin:"",
 type:"",
 justification:"",
 file:null
});


// =====================
// FETCH DATA
// =====================
const fetchAbsences = async()=>{
 try{
   const res = await axios.get(
     "http://localhost:5000/api/admin/absences",
     {
       headers:{
         Authorization:`Bearer ${localStorage.getItem("token")}`
       }
     }
   );

   setAbsences(res.data || []);
   setLoading(false);

 }catch(err){
   console.log(err);
 }
};

const fetchAgents = async()=>{
 try{
   const res = await axios.get("http://localhost:5000/api/agents");
   setAgents(res.data || []);
 }catch(err){
   console.log(err);
 }
};

useEffect(()=>{
 fetchAbsences();
 fetchAgents();
},[]);


// =====================
// SEARCH MATRICULE
// =====================
const handleMatriculeChange = (value)=>{

 const agentFound = agents.find(
   a => a.mat.toLowerCase().includes(value.toLowerCase())
 );

 if(agentFound){
   setFormData(prev=>({
     ...prev,
     matricule:value,
     nomComplet:`${agentFound.nom} ${agentFound.prenom}`
   }));
 }else{
   setFormData(prev=>({
     ...prev,
     matricule:value,
     nomComplet:""
   }));
 }
};


// =====================
// SUBMIT
// =====================
const handleSubmit = async(e)=>{
 e.preventDefault();

 const form = new FormData();

 form.append("mat",formData.matricule);
 form.append("date_debut",formData.date_debut);
 form.append("date_fin",formData.date_fin);
 form.append("type",formData.type);
 form.append("statut","en attente");
 form.append("justification",formData.justification);

 if(formData.file){
   form.append("file",formData.file);
 }

 await axios.post(
   "http://localhost:5000/api/admin/absences",
   form,
   {
     headers:{
       Authorization:`Bearer ${localStorage.getItem("token")}`,
       "Content-Type":"multipart/form-data"
     }
   }
 );

 fetchAbsences();

 setFormData({
   matricule:"",
   nomComplet:"",
   date_debut:"",
   date_fin:"",
   type:"",
   justification:"",
   file:null
 });

};


// =====================
// UPDATE STATUT
// =====================
const updateStatut = async(id,statut)=>{
 await axios.put(
   `http://localhost:5000/api/admin/absences/${id}`,
   {statut},
   {
     headers:{
       Authorization:`Bearer ${localStorage.getItem("token")}`
     }
   }
 );

 fetchAbsences();
};


// =====================
// RENDER
// =====================
return(
<div className="dashboard-content">

<h1>Gestion Absences</h1>

<form onSubmit={handleSubmit} className="abs-form">

<input
 placeholder="Matricule"
 value={formData.matricule}
 onChange={(e)=>handleMatriculeChange(e.target.value)}
/>

<input
 placeholder="Nom Prénom"
 value={formData.nomComplet}
 readOnly
/>

<input
 type="date"
 value={formData.date_debut}
 onChange={(e)=>setFormData({...formData,date_debut:e.target.value})}
/>

<input
 type="date"
 value={formData.date_fin}
 onChange={(e)=>setFormData({...formData,date_fin:e.target.value})}
/>

<input
 placeholder="Type"
 value={formData.type}
 onChange={(e)=>setFormData({...formData,type:e.target.value})}
/>

<textarea
 placeholder="Justification"
 value={formData.justification}
 onChange={(e)=>setFormData({...formData,justification:e.target.value})}
/>

<input
 type="file"
 onChange={(e)=>setFormData({...formData,file:e.target.files[0]})}
/>

<button>Ajouter</button>

</form>


{/* LISTE */}

{loading ? (
<p>Chargement...</p>
):(

<table className="absences-table">

<thead>
<tr>
<th>Nom</th>
<th>Prénom</th>
<th>Matricule</th>
<th>Date Début</th>
<th>Date Fin</th>
<th>Type</th>

<th>Fichier</th>
<th>Statut</th>
<th>Actions</th>
</tr>
</thead>

<tbody>

{absences.map(a=>(
<tr key={a.id_absence}>

<td>{a.nom}</td>
<td>{a.prenom}</td>
<td>{a.matricule}</td>

<td>{new Date(a.date_debut).toLocaleDateString("fr-FR")}</td>
<td>{new Date(a.date_fin).toLocaleDateString("fr-FR")}</td>

<td>{a.type}</td>


<td>
{a.file_path && (
<a
 href={`http://localhost:5000/${a.file_path}`}
 target="_blank"
 rel="noopener noreferrer"
>
Voir fichier
</a>
)}
</td>

<td style={{
 color:
 a.statut==="validée" ? "green" :
 a.statut==="refusée" ? "red" : "orange"
}}>
{a.statut}
</td>

<td>
{a.statut==="en attente" && (
<>
<button onClick={()=>updateStatut(a.id_absence,"validée")}>
Valider
</button>

<button
 style={{marginLeft:10}}
 onClick={()=>updateStatut(a.id_absence,"refusée")}
>
Refuser
</button>
</>
)}
</td>

</tr>
))}

</tbody>

</table>

)}

</div>
);
}