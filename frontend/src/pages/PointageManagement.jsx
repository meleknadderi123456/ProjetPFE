import { useEffect, useState } from "react";
import axios from "axios";
import "../style/dashboard.css";

export default function PointageManagement() {

  const [result, setResult] = useState(null);
  const [pointages, setPointages] = useState([]);
  const [form, setForm] = useState({
    id_pointage: null, // id pour modifier
    mat: "",
    date_pointage: "",
    heure_entree: "",
    heure_sortie: ""
  });

  // ========================== FETCH ==========================
  const fetchPointage = async () => {
    const res = await axios.get("http://localhost:5000/api/pointage");
    setPointages(res.data);
  }

  useEffect(() => { fetchPointage(); }, []);

  // ========================== ADD / UPDATE ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if(form.id_pointage){ 
        // UPDATE
        await axios.put(`http://localhost:5000/api/pointage/${form.id_pointage}`, form);
        setResult({message:"Pointage modifié ✅"});
      } else { 
        // ADD
        const res = await axios.post("http://localhost:5000/api/pointage", form);
        setResult(res.data);
      }

      fetchPointage();

      // reset form
      setForm({ id_pointage:null, mat:"", date_pointage:"", heure_entree:"", heure_sortie:"" });
    } catch(err){ console.log(err); }
  }

  // ========================== DELETE ==========================
  const deletePointage = async (id) => {
    await axios.delete(`http://localhost:5000/api/pointage/${id}`);
    fetchPointage();
  }

  // ========================== EDIT ==========================
  const editPointage = (p) => {
    setForm({
      id_pointage: p.id_pointage,
      mat: p.mat,
      date_pointage: p.date_pointage.split("T")[0],
      heure_entree: p.heure_entree,
      heure_sortie: p.heure_sortie
    });
  }

  return (
    <div className="dashboard-content">
      <h2>Gestion Pointage Agents</h2>

      {/* FORM */}
      <form onSubmit={handleSubmit}>
        <input placeholder="Matricule Agent" value={form.mat}
          onChange={(e) => setForm({ ...form, mat: e.target.value })} required />
        <input type="date" value={form.date_pointage}
          onChange={(e) => setForm({ ...form, date_pointage: e.target.value })} required />
        <input type="time" value={form.heure_entree}
          onChange={(e) => setForm({ ...form, heure_entree: e.target.value })} />
        <input type="time" value={form.heure_sortie}
          onChange={(e) => setForm({ ...form, heure_sortie: e.target.value })} />
        <button type="submit">{form.id_pointage ? "Modifier" : "Ajouter"}</button>
      </form>

      {/* RESULTAT */}
      {result && (
        <div style={{ marginTop:"20px", background:"#f2f2f2", padding:"15px", borderRadius:"10px" }}>
          <h3>Résultat Pointage</h3>
          {result.totalHeures && <p><b>Total:</b> {result.totalHeures.toFixed(2)} h</p>}
          {result.normales && <p><b>Normales:</b> {result.normales.toFixed(2)} h</p>}
          {result.h25 && <p><b>+25%:</b> {result.h25.toFixed(2)} h</p>}
          {result.h50 && <p><b>+50%:</b> {result.h50.toFixed(2)} h</p>}
          {result.h100 && <p><b>+100%:</b> {result.h100.toFixed(2)} h</p>}
          {result.message && <p>{result.message}</p>}
        </div>
      )}

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>Mat</th>
            <th>Nom</th>
            <th>Date</th>
            <th>Entrée</th>
            <th>Sortie</th>
            <th>Heures normales</th>
            <th>Heures majorées 25%</th>
            <th>Heures majorées 50%</th>
            <th>Heures majorées 100%</th>
            <th>Total heures sup.</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pointages.map((p) => {
            const sup = (p.heures_25 || 0) + (p.heures_50 || 0) + (p.heures_100 || 0);
            return (
              <tr key={p.id_pointage}>
                <td>{p.mat}</td>
                <td>{p.nom}</td>
                <td>{p.date_pointage.split("T")[0]}</td>
                <td>{p.heure_entree}</td>
                <td>{p.heure_sortie}</td>
                <td>{p.heures_normales?.toFixed(2)}</td>
                <td>{p.heures_25?.toFixed(2)}</td>
                <td>{p.heures_50?.toFixed(2)}</td>
                <td>{p.heures_100?.toFixed(2)}</td>
                <td style={{color:"red"}}>{sup.toFixed(2)} h</td>
                <td>
                  <button onClick={() => editPointage(p)}>Modifier</button>{" "}
                  <button onClick={() => deletePointage(p.id_pointage)}>Supprimer</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}