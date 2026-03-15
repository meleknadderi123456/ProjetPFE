import { useEffect, useState } from "react";
import axios from "axios";
import "../style/dashboard.css";

export default function PointageManagement() {

  const [pointages,setPointages] = useState([]);
  const [form,setForm] = useState({
    mat:"",
    date_pointage:"",
    code_entree:"",
    heure_entree:"",
    heure_sortie:""
  });

  // ==========================
  // FETCH POINTAGE
  // ==========================

  const fetchPointage = async () => {

    const res = await axios.get("http://localhost:5000/api/pointage");

    setPointages(res.data);
  }

  useEffect(()=>{
    fetchPointage();
  },[]);

  // ==========================
  // ADD POINTAGE
  // ==========================

  const handleSubmit = async (e) => {

    e.preventDefault();

    await axios.post("http://localhost:5000/api/pointage",form);

    fetchPointage();

    setForm({
      mat:"",
      date_pointage:"",
      code_entree:"",
      heure_entree:"",
      heure_sortie:""
    });

  }

  // ==========================
  // DELETE
  // ==========================

  const deletePointage = async (id) => {

    await axios.delete(`http://localhost:5000/api/pointage/${id}`);

    fetchPointage();

  }

  return (

    <div className="dashboard-content">

      <h2>Gestion Pointage Agents</h2>

      {/* FORM */}

      <form onSubmit={handleSubmit}>

        <input
        placeholder="Matricule Agent"
        value={form.mat}
        onChange={(e)=>setForm({...form,mat:e.target.value})}
        required
        />

        <input
        type="date"
        value={form.date_pointage}
        onChange={(e)=>setForm({...form,date_pointage:e.target.value})}
        required
        />

        <input
        placeholder="Code Entrée"
        value={form.code_entree}
        onChange={(e)=>setForm({...form,code_entree:e.target.value})}
        />

        <input
        type="time"
        value={form.heure_entree}
        onChange={(e)=>setForm({...form,heure_entree:e.target.value})}
        />

        <input
        type="time"
        value={form.heure_sortie}
        onChange={(e)=>setForm({...form,heure_sortie:e.target.value})}
        />

        <button type="submit">Ajouter</button>

      </form>

      {/* TABLE */}

      <table>

        <thead>
          <tr>
            <th>Mat</th>
            <th>Nom</th>
            <th>Date</th>
            <th>Entrée</th>
            <th>Sortie</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>

          {pointages.map((p)=>(
            <tr key={p.id_pointage}>

              <td>{p.mat}</td>
              <td>{p.nom}</td>
              <td>{p.date_pointage.split("T")[0]}</td>
              <td>{p.heure_entree}</td>
              <td>{p.heure_sortie}</td>

              <td>
                <button onClick={()=>deletePointage(p.id_pointage)}>
                  Supprimer
                </button>
              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>

  );

}