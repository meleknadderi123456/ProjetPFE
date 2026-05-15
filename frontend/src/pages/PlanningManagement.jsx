/* PlanningManagement.jsx — GRH: planning avec matricule, filtrage matricule + ligne */
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import GRHLayout from "../components/GRHLayout";
import { FaSearch, FaRedo } from "react-icons/fa";
import { MdCalendarMonth } from "react-icons/md";

export default function PlanningManagement() {
  const navigate = useNavigate();

  const [planning,    setPlanning]   = useState([]);
  const [lignes,      setLignes]     = useState([]);
  const [page,        setPage]       = useState(1);
  const [totalPages,  setTotalPages] = useState(1);
  const [total,       setTotal]      = useState(0);
  const [filterMat,   setFilterMat]  = useState("");
  const [filterLigne, setFilterLigne]= useState("");
  const [loading,     setLoading]    = useState(false);
  const PER_PAGE = 50;

  const fetchPlanning = useCallback(async (p=1, mat="", ligne="") => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/"); return; }
      const res = await axios.get("http://localhost:5000/api/planning", {
        headers: { Authorization: `Bearer ${token}` },
        params:  { page: p, limit: PER_PAGE, search: mat, ligne }
      });
      setPlanning(res.data.data);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
      setPage(p);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [navigate]);

  const fetchLignes = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/ligne",
        { headers: { Authorization: `Bearer ${token}` } });
      setLignes(res.data);
    } catch {}
  }, []);

  useEffect(() => { fetchPlanning(1,"",""); fetchLignes(); }, [fetchPlanning, fetchLignes]);

  const handleFilter = () => fetchPlanning(1, filterMat, filterLigne);
  const handleReset  = () => { setFilterMat(""); setFilterLigne(""); fetchPlanning(1,"",""); };

  return (
    <GRHLayout>
      <h1 style={{display:"flex",alignItems:"center",gap:8}}><MdCalendarMonth style={{color:"#f97316"}}/> Planning des Agents</h1>

      {/* FILTRES */}
      <div style={{ display:"flex", gap:12, alignItems:"center", margin:"16px 0",
        flexWrap:"wrap", background:"#f9fafb", padding:14, borderRadius:10,
        border:"1px solid #f4f4f5" }}>
        <input
          placeholder="Matricule agent"
          value={filterMat}
          maxLength={4}
          onChange={e => setFilterMat(e.target.value.replace(/\D/g,""))}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:140 }}
        />
        <select value={filterLigne} onChange={e => setFilterLigne(e.target.value)}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}>
          <option value="">-- Toutes les lignes --</option>
          {lignes.map(l => <option key={l.id_ligne} value={l.id_ligne}>{l.nom_ligne}</option>)}
        </select>
        <button onClick={handleFilter} style={{ background:"#27272a", color:"#fb923c",
          border:"none", padding:"8px 20px", borderRadius:8, fontWeight:700, cursor:"pointer",
          display:"flex", alignItems:"center", gap:6 }}>
          <FaSearch/> Filtrer
        </button>
        <button onClick={handleReset} style={{ background:"#f4f4f5", border:"none",
          padding:"8px 16px", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
        <span style={{ fontSize:13, color:"#71717a" }}>
          {total.toLocaleString()} résultat(s) — page {page}/{totalPages||1}
        </span>
      </div>

      {/* TABLE */}
      {loading ? (
        <p style={{ textAlign:"center", padding:40, color:"#71717a" }}>Chargement...</p>
      ) : (
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ background:"#f9fafb" }}>
                {["Matricule","Agent","Ligne","Véhicule","Date","Heure début","Heure fin"].map(h => (
                  <th key={h} style={{ padding:"10px 12px", textAlign:"left",
                    borderBottom:"2px solid #e4e4e7", fontSize:12, color:"#6b7280",
                    textTransform:"uppercase", fontWeight:700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {planning.length > 0 ? planning.map(p => (
                <tr key={p.id_planning} style={{ borderBottom:"1px solid #f4f4f5" }}>
                  <td style={{ padding:"10px 12px", fontWeight:600 }}>{p.mat_agent}</td>
                  <td style={{ padding:"10px 12px" }}>{p.nom||""} {p.prenom||""}</td>
                  <td style={{ padding:"10px 12px" }}>{p.nom_ligne||p.code_ligne}</td>
                  <td style={{ padding:"10px 12px" }}>{p.matricule_vehicule||p.id_vehicule}</td>
                  <td style={{ padding:"10px 12px" }}>{p.date_service?.slice(0,10)}</td>
                  <td style={{ padding:"10px 12px" }}>{p.heure_debut?.slice(0,5)}</td>
                  <td style={{ padding:"10px 12px" }}>{p.heure_fin?.slice(0,5)}</td>
                </tr>
              )) : (
                <tr><td colSpan="7" style={{ textAlign:"center", padding:30, color:"#9ca3af" }}>Aucun résultat</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center", alignItems:"center" }}>
          <button onClick={() => fetchPlanning(1, filterMat, filterLigne)} disabled={page===1}
            style={{ padding:"6px 12px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>«</button>
          <button onClick={() => fetchPlanning(page-1, filterMat, filterLigne)} disabled={page===1}
            style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>← Précédent</button>
          <span style={{ padding:"6px 16px", fontSize:13, background:"#27272a",
            color:"#fb923c", borderRadius:6, fontWeight:700 }}>{page} / {totalPages}</span>
          <button onClick={() => fetchPlanning(page+1, filterMat, filterLigne)} disabled={page===totalPages}
            style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>Suivant →</button>
          <button onClick={() => fetchPlanning(totalPages, filterMat, filterLigne)} disabled={page===totalPages}
            style={{ padding:"6px 12px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>»</button>
        </div>
      )}
    </GRHLayout>
  );
}
