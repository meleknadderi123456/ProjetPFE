import { useEffect, useState } from "react";
import axios from "axios";
import GRHLayout from "../components/GRHLayout";

export default function LignesManagement() {
  const [lignes, setLignes] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios.get("http://localhost:5000/api/ligne",
      { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setLignes(r.data))
      .catch(console.error);
  }, []);

  return (
    <GRHLayout>
      <h1>Gestion des Lignes</h1>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#f9fafb" }}>
              {["ID","Nom ligne","Départ","Arrivée","Agence"].map(h => (
                <th key={h} style={{ padding:"10px 12px", textAlign:"left",
                  borderBottom:"2px solid #e4e4e7", fontSize:12, color:"#6b7280",
                  textTransform:"uppercase", fontWeight:700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map(l => (
              <tr key={l.id_ligne} style={{ borderBottom:"1px solid #f4f4f5" }}>
                <td style={{ padding:"10px 12px" }}>{l.id_ligne}</td>
                <td style={{ padding:"10px 12px", fontWeight:600 }}>{l.nom_ligne}</td>
                <td style={{ padding:"10px 12px" }}>{l.point_depart}</td>
                <td style={{ padding:"10px 12px" }}>{l.point_arrive}</td>
                <td style={{ padding:"10px 12px" }}>{l.code_agence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GRHLayout>
  );
}
