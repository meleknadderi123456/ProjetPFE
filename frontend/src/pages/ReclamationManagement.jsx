import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import GRHLayout from "../components/GRHLayout";

export default function ReclamationManagement() {
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReclamations = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/reclamations/admin/all",
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
      setReclamations(res.data);
      setLoading(false);
    } catch { toast.error("Erreur chargement"); }
  };

  useEffect(() => { fetchReclamations(); }, []);

  return (
    <GRHLayout>
      <h1>Réclamations</h1>
      {loading ? <p style={{ textAlign:"center", padding:30, color:"#71717a" }}>Chargement...</p> : (
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ background:"#f9fafb" }}>
                {["Agent","Message","Date","Statut"].map(h => (
                  <th key={h} style={{ padding:"10px 12px", textAlign:"left",
                    borderBottom:"2px solid #e4e4e7", fontSize:12, color:"#6b7280",
                    textTransform:"uppercase", fontWeight:700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reclamations.map(rec => (
                <tr key={rec.id_reclamation} style={{ borderBottom:"1px solid #f4f4f5" }}>
                  <td style={{ padding:"10px 12px" }}>{rec.nom} {rec.prenom}</td>
                  <td style={{ padding:"10px 12px" }}>{rec.message}</td>
                  <td style={{ padding:"10px 12px" }}>{new Date(rec.date).toLocaleDateString("fr-FR")}</td>
                  <td style={{ padding:"10px 12px" }}>
                    <span style={{ color: rec.status==="Traité"?"#16a34a":"#f97316", fontWeight:600 }}>
                      {rec.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </GRHLayout>
  );
}
