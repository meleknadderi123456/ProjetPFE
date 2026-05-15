/* VehiculesManagement.jsx — GRH: liste véhicules avec filtrage par matricule */
import React, { useEffect, useState } from "react";
import axios from "axios";
import GRHLayout from "../components/GRHLayout";
import { MdDirectionsBus } from "react-icons/md";
import { FaSearch, FaRedo } from "react-icons/fa";

function VehiculesManagement() {
  const [vehicules,  setVehicules]  = useState([]);
  const [filterMat,  setFilterMat]  = useState("");
  const token = localStorage.getItem("token");

  const fetchVehicules = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/vehicules",
        { headers: { Authorization: `Bearer ${token}` } });
      setVehicules(res.data || []);
    } catch { }
  };

  useEffect(() => { fetchVehicules(); }, []);

  const filtered = vehicules.filter(v =>
    !filterMat || v.matricule_vehicule?.toLowerCase().includes(filterMat.toLowerCase())
  );

  const statusBadge = (s) => ({
    background: s==="Disponible"?"#f0fdf4":s==="En maintenance"?"#fef2f2":"#fff7ed",
    color:      s==="Disponible"?"#16a34a":s==="En maintenance"?"#dc2626":"#f97316",
    border:    `1px solid ${s==="Disponible"?"#bbf7d0":s==="En maintenance"?"#fecaca":"#fed7aa"}`,
    padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:600
  });

  return (
    <GRHLayout>
      <h1 style={{display:"flex",alignItems:"center",gap:8}}><MdDirectionsBus style={{color:"#f97316"}}/> Gestion Véhicules</h1>

      {/* FILTRE */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20,
        background:"#f9fafb", padding:14, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input
          placeholder="Matricule véhicule"
          value={filterMat}
          onChange={e => setFilterMat(e.target.value)}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:200 }}
        />
        <button onClick={() => setFilterMat("")} style={{ background:"#f4f4f5", border:"none",
          padding:"8px 16px", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
        <span style={{ fontSize:13, color:"#71717a", alignSelf:"center" }}>
          {filtered.length} véhicule(s)
        </span>
      </div>

      {/* TABLE */}
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#f9fafb" }}>
              {["Matricule","Modèle","Marque","Statut","Mise en service"].map(h => (
                <th key={h} style={{ padding:"10px 12px", textAlign:"left",
                  borderBottom:"2px solid #e4e4e7", fontSize:12, color:"#6b7280",
                  textTransform:"uppercase", fontWeight:700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(v => (
              <tr key={v.id_vehicules} style={{ borderBottom:"1px solid #f4f4f5" }}>
                <td style={{ padding:"10px 12px", fontWeight:600 }}>{v.matricule_vehicule}</td>
                <td style={{ padding:"10px 12px" }}>{v.modele}</td>
                <td style={{ padding:"10px 12px" }}>{v.marque}</td>
                <td style={{ padding:"10px 12px" }}><span style={statusBadge(v.status)}>{v.status}</span></td>
                <td style={{ padding:"10px 12px" }}>
                  {v.date_mise_en_service ? v.date_mise_en_service ? String(v.date_mise_en_service).slice(0,10).split("-").reverse().join("/") : "—" : "—"}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign:"center", padding:30, color:"#9ca3af" }}>Aucun résultat</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </GRHLayout>
  );
}

export default VehiculesManagement;
