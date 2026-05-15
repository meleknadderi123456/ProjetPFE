import { useEffect, useState } from "react";
import axios from "axios";
import GRHLayout from "../components/GRHLayout";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

export default function CongesManagement() {
  const [conges, setConges] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => { fetchConges(); }, []);

  const fetchConges = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/conges/admin/all",
        { headers: { Authorization: `Bearer ${token}` } });
      setConges(res.data);
    } catch (e) { console.log(e); }
  };

  const accept = async (id) => {
    await axios.put(`http://localhost:5000/api/conges/accept/${id}`, {},
      { headers: { Authorization: `Bearer ${token}` } });
    fetchConges();
  };
  const refuse = async (id) => {
    await axios.put(`http://localhost:5000/api/conges/refuse/${id}`, {},
      { headers: { Authorization: `Bearer ${token}` } });
    fetchConges();
  };

  return (
    <GRHLayout>
      <h1>Congés Agents</h1>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#f9fafb" }}>
              {["Nom","Prénom","Début","Fin","Raison","Statut","Actions"].map(h => (
                <th key={h} style={{ padding:"10px 12px", textAlign:"left",
                  borderBottom:"2px solid #e4e4e7", fontSize:12, color:"#6b7280",
                  textTransform:"uppercase", fontWeight:700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {conges.map(c => (
              <tr key={c.id_conge} style={{ borderBottom:"1px solid #f4f4f5" }}>
                <td style={{ padding:"10px 12px" }}>{c.nom}</td>
                <td style={{ padding:"10px 12px" }}>{c.prenom}</td>
                <td style={{ padding:"10px 12px" }}>{c.date_debut?.slice(0,10)}</td>
                <td style={{ padding:"10px 12px" }}>{c.date_fin?.slice(0,10)}</td>
                <td style={{ padding:"10px 12px" }}>{c.raison}</td>
                <td style={{ padding:"10px 12px" }}>
                  <span style={{ color: c.status==="Accepté"?"#16a34a":c.status==="Refusé"?"#dc2626":"#f97316", fontWeight:600 }}>
                    {c.status}
                  </span>
                </td>
                <td style={{ padding:"10px 12px" }}>
                  {c.status === "En attente" && (
                    <>
                      <button onClick={() => accept(c.id_conge)}
                        style={{ background:"#16a34a", color:"#fff", border:"none",
                          borderRadius:6, padding:"5px 10px", cursor:"pointer", marginRight:6 }}>
                        <FaCheckCircle/>
                      </button>
                      <button onClick={() => refuse(c.id_conge)}
                        style={{ background:"#dc2626", color:"#fff", border:"none",
                          borderRadius:6, padding:"5px 10px", cursor:"pointer" }}>
                        <FaTimesCircle/>
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GRHLayout>
  );
}
