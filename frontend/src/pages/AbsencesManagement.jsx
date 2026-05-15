/* AbsencesManagement.jsx — GRH: absences avec filtrage + pagination */
import { useEffect, useState } from "react";
import axios from "axios";
import GRHLayout from "../components/GRHLayout";
import { MdEventBusy } from "react-icons/md";
import { FaSearch, FaRedo } from "react-icons/fa";

const PER_PAGE = 10;

export default function AbsencesManagement() {
  const [absences,   setAbsences]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [filterMat,  setFilterMat]  = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [page,       setPage]       = useState(1);
  const token = localStorage.getItem("token");

  const fetchAbsences = async (mat="", type="", date="") => {
    setLoading(true);
    try {
      let url = "http://localhost:5000/api/admin/absences?";
      if (mat)        url += `mat=${mat}&`;
      if (type && date) url += `type=${type}&date=${date}`;
      const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setAbsences(Array.isArray(res.data) ? res.data : []);
      setPage(1);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAbsences(); }, []);

  const handleFilter = () => fetchAbsences(filterMat, filterType, filterDate);
  const handleReset  = () => { setFilterMat(""); setFilterType(""); setFilterDate(""); setPage(1); fetchAbsences(); };

  const fmtDate = (d) => d ? String(d).slice(0,10).split("-").reverse().join("/") : "—";

  const totalPages = Math.ceil(absences.length / PER_PAGE);
  const paginated  = absences.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <GRHLayout>
      <h1 style={{display:"flex",alignItems:"center",gap:8}}><MdEventBusy style={{color:"#f97316"}}/> Gestion Absences</h1>

      {/* FILTRES */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20,
        background:"#f9fafb", padding:14, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input placeholder="Matricule" value={filterMat} maxLength={4}
          onChange={e => setFilterMat(e.target.value.replace(/\D/g,""))}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:120 }}/>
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
          border:"none", padding:"8px 20px", borderRadius:8, fontWeight:700, cursor:"pointer",
          display:"flex", alignItems:"center", gap:6 }}>
          <FaSearch/> Filtrer
        </button>
        <button onClick={handleReset} style={{ background:"#f4f4f5", border:"none",
          padding:"8px 16px", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
        <span style={{ fontSize:13, color:"#71717a", alignSelf:"center" }}>
          {absences.length} absence(s) — page {page}/{totalPages||1}
        </span>
      </div>

      {/* TABLE */}
      {loading ? <p style={{ textAlign:"center", padding:30, color:"#71717a" }}>Chargement...</p> : (
        <>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:"#f9fafb" }}>
                  {["Mat","Nom","Prénom","Début","Fin","Type","Statut","Fichier"].map(h => (
                    <th key={h} style={{ padding:"10px 12px", textAlign:"left",
                      borderBottom:"2px solid #e4e4e7", fontSize:12, color:"#6b7280",
                      textTransform:"uppercase", fontWeight:700 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.length > 0 ? paginated.map(a => (
                  <tr key={a.id_absence} style={{ borderBottom:"1px solid #f4f4f5" }}>
                    <td style={{ padding:"10px 12px", fontWeight:600 }}>{a.matricule}</td>
                    <td style={{ padding:"10px 12px" }}>{a.nom}</td>
                    <td style={{ padding:"10px 12px" }}>{a.prenom}</td>
                    <td style={{ padding:"10px 12px" }}>{fmtDate(a.date_debut)}</td>
                    <td style={{ padding:"10px 12px" }}>{fmtDate(a.date_fin)}</td>
                    <td style={{ padding:"10px 12px" }}>{a.type}</td>
                    <td style={{ padding:"10px 12px" }}>
                      <span style={{ padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:600,
                        background: a.statut==="en attente"?"#fff7ed":"#f0fdf4",
                        color: a.statut==="en attente"?"#f97316":"#16a34a",
                        border: `1px solid ${a.statut==="en attente"?"#fed7aa":"#bbf7d0"}` }}>
                        {a.statut}
                      </span>
                    </td>
                    <td style={{ padding:"10px 12px" }}>
                      {a.file_path && (
                        <a href={`http://localhost:5000/${a.file_path}`} target="_blank" rel="noreferrer"
                          style={{ color:"#2563eb", fontSize:12 }}>📎 Voir</a>
                      )}
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="8" style={{ textAlign:"center", padding:30, color:"#9ca3af" }}>Aucun résultat</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center", alignItems:"center" }}>
              <button onClick={() => setPage(1)} disabled={page===1}
                style={{ padding:"6px 12px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>«</button>
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>← Préc.</button>
              <span style={{ padding:"6px 16px", fontSize:13, background:"#27272a",
                color:"#fb923c", borderRadius:6, fontWeight:700 }}>{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
                style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>Suiv. →</button>
              <button onClick={() => setPage(totalPages)} disabled={page===totalPages}
                style={{ padding:"6px 12px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>»</button>
            </div>
          )}
        </>
      )}
    </GRHLayout>
  );
}
