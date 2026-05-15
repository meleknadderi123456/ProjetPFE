import { useEffect, useState } from "react";
import GRHLayout from "../components/GRHLayout";
import "../style/dashboard.css";

export default function PointageManagement() {
  const [pointages,   setPointages]   = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [page,        setPage]        = useState(1);
  const [filterType,  setFilterType]  = useState("");
  const [filterDate,  setFilterDate]  = useState("");
  const [filterMat,   setFilterMat]   = useState("");
  const PER_PAGE = 20;
  const token = localStorage.getItem("token");

  const formatTime  = (t) => (t ? t.slice(0,5) : "—");
  const formatHours = (d) => {
    if (!d) return "0h00";
    const h = Math.floor(d);
    const m = Math.round((d-h)*60);
    return `${h}h${m.toString().padStart(2,"0")}`;
  };

  const fetchPointage = async (type="", date="", mat="") => {
    setLoading(true);
    try {
      let url = "http://localhost:5000/api/pointage/grh?";
      if (type && date) url += `type=${type}&date=${date}&`;
      if (mat)          url += `mat=${mat}`;
      const res  = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setPointages(Array.isArray(data) ? data : []);
      setPage(1);
    } catch { setPointages([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPointage(); }, []);

  const handleFilter = () => fetchPointage(filterType, filterDate, filterMat);
  const handleReset  = () => { setFilterType(""); setFilterDate(""); setFilterMat(""); fetchPointage(); };

  const totalPages = Math.ceil(pointages.length / PER_PAGE);
  const paginated  = pointages.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <GRHLayout>
      <h2>🕒 Pointage Agents</h2>

      {/* FILTRES */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20,
        background:"#f9fafb", padding:16, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input placeholder="Matricule" value={filterMat} maxLength={4}
          onChange={e => setFilterMat(e.target.value.replace(/\D/g,""))}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:130 }}/>
        <select value={filterType} onChange={e => { setFilterType(e.target.value); setFilterDate(""); }}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}>
          <option value="">-- Période --</option>
          <option value="day">Jour</option>
          <option value="month">Mois</option>
          <option value="year">Année</option>
        </select>
        {filterType && (
          <input type={filterType==="day"?"date":filterType==="month"?"month":"number"}
            value={filterDate} onChange={e => setFilterDate(e.target.value)}
            placeholder={filterType==="year"?"YYYY":""}
            style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}/>
        )}
        <button onClick={handleFilter} style={{ background:"#27272a", color:"#fb923c",
          border:"none", padding:"8px 20px", borderRadius:8, fontWeight:700, cursor:"pointer" }}>
          Filtrer
        </button>
        <button onClick={handleReset} style={{ background:"#f4f4f5", border:"none",
          padding:"8px 16px", borderRadius:8, cursor:"pointer" }}>Reset</button>
      </div>

      {loading ? <p style={{ textAlign:"center", padding:30, color:"#71717a" }}>Chargement...</p> : (
        <>
          <p style={{ fontSize:13, color:"#71717a", margin:"8px 0" }}>
            {pointages.length} résultat(s) — page {page}/{totalPages||1}
          </p>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:"#f9fafb" }}>
                  {["Mat","Nom","Date","Entrée","Sortie","Normales","+25%","+50%","+100%","Total sup"].map(h => (
                    <th key={h} style={{ padding:"10px 8px", textAlign:"left",
                      borderBottom:"2px solid #e4e4e7", fontSize:11, color:"#6b7280",
                      textTransform:"uppercase", fontWeight:700 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.length > 0 ? paginated.map(p => {
                  const sup = (p.heures_25||0)+(p.heures_50||0)+(p.heures_100||0);
                  return (
                    <tr key={p.id_pointage} style={{ borderBottom:"1px solid #f4f4f5" }}>
                      <td style={{ padding:"9px 8px" }}>{p.mat}</td>
                      <td style={{ padding:"9px 8px" }}>{p.nom} {p.prenom}</td>
                      <td style={{ padding:"9px 8px" }}>{p.date_pointage?.split("T")[0]}</td>
                      <td style={{ padding:"9px 8px" }}>{formatTime(p.heure_entree)}</td>
                      <td style={{ padding:"9px 8px" }}>{formatTime(p.heure_sortie)}</td>
                      <td style={{ padding:"9px 8px" }}>{formatHours(p.heures_normales)}</td>
                      <td style={{ padding:"9px 8px" }}>{formatHours(p.heures_25)}</td>
                      <td style={{ padding:"9px 8px" }}>{formatHours(p.heures_50)}</td>
                      <td style={{ padding:"9px 8px" }}>{formatHours(p.heures_100)}</td>
                      <td style={{ padding:"9px 8px", color:sup>0?"#f97316":"#a1a1aa", fontWeight:600 }}>
                        {formatHours(sup)}
                      </td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan="10" style={{ textAlign:"center", padding:20 }}>Aucun résultat</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center" }}>
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>← Précédent</button>
              <span style={{ padding:"6px 14px", fontSize:13 }}>{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
                style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>Suivant →</button>
            </div>
          )}
        </>
      )}
    </GRHLayout>
  );
}
