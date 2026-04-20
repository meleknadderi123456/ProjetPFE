import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function PointageManagement() {
  const navigate = useNavigate();

  const [pointages, setPointages] = useState([]);
  const [filterType, setFilterType] = useState("month");
  const [filterDate, setFilterDate] = useState("");

  // ================= FORMAT HEURES =================
  const formatHours = (value) => {
    if (value === null || value === undefined) return "0h00";

    const hours = Math.floor(value);
    const minutes = Math.round((value - hours) * 60);

    return `${hours}h${minutes.toString().padStart(2, "0")}`;
  };

  // ================= FETCH =================
  const fetchPointage = async () => {
  try {
    let url = `http://localhost:5000/api/pointage/grh`;

    if (filterType && filterDate) {
      url += `?type=${filterType}&date=${filterDate}`;
    }

    const res = await fetch(url);
    const data = await res.json();

    console.log("DATA:", data);

    setPointages(Array.isArray(data) ? data : []);
  } catch (err) {
    console.log(err);
  }
};

  // ================= USE EFFECT =================
  useEffect(() => {
  if (!filterDate) {
    fetchPointage(); // load all
    return;
  }

  fetchPointage();
}, [filterType, filterDate]);

  // ================= RESET FILTER =================
  const resetFilters = () => {
  setFilterType("month");
  setFilterDate("");
};
  // ================= UI =================
  return (
    <div className="dashboard-container">
      
      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>Espace GRH</h2>
        <ul>
          <li onClick={() => navigate("/dashboard")}>Dashboard</li>
          <li onClick={() => navigate("/agents-management")}>Agents</li>
          <li onClick={() => navigate("/pointage-management")}>Pointage</li>

          <li
            style={{ color: "red", marginTop: "20px" }}
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/");
            }}
          >
            Déconnexion
          </li>
        </ul>
      </div>

      {/* CONTENT */}
      <div className="dashboard-content">
        <h2>🕒 Pointage Agents</h2>

        {/* ================= FILTER ================= */}
        <div style={{ marginBottom: "15px", display: "flex", gap: "10px" }}>
          
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setFilterDate(""); // إعادة ضبط القيمة عند تغيير النوع
            }}
          >
            <option value="day">Jour</option>
            <option value="month">Mois</option>
            <option value="year">Année</option>
          </select>

          <input
            type={
              filterType === "day"
                ? "date"
                : filterType === "month"
                ? "month"
                : "number"
            }
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            placeholder={filterType === "year" ? "YYYY" : ""}
            min={filterType === "year" ? "2000" : undefined}
            max={filterType === "year" ? "2100" : undefined}
          />

          <button onClick={fetchPointage}>Filtrer</button>
          <button onClick={resetFilters} style={{ backgroundColor: "#ccc" }}>
            Réinitialiser
          </button>
        </div>

        {/* ================= TABLE ================= */}
        <table>
          <thead>
            <tr>
              <th>Mat</th>
              <th>Nom</th>
              <th>Date</th>
              <th>Entrée</th>
              <th>Sortie</th>
              <th>Normales</th>
              <th>+25%</th>
              <th>+50%</th>
              <th>+100%</th>
              <th>Total supp</th>
            </tr>
          </thead>

          <tbody>
            {pointages.length > 0 ? (
              pointages.map((p) => {
                const sup =
                  (p.heures_25 || 0) +
                  (p.heures_50 || 0) +
                  (p.heures_100 || 0);

                return (
                  <tr key={p.id_pointage}>
                    <td>{p.mat}</td>
                    <td>{p.nom} {p.prenom}</td>
                    <td>{p.date_pointage?.split("T")[0]}</td>
                    <td>{p.heure_entree}</td>
                    <td>{p.heure_sortie}</td>
                    <td>{formatHours(p.heures_normales)}</td>
                    <td>{formatHours(p.heures_25)}</td>
                    <td>{formatHours(p.heures_50)}</td>
                    <td>{formatHours(p.heures_100)}</td>
                    <td style={{ color: "red" }}>
                      {formatHours(sup)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="10" style={{ textAlign: "center" }}>
                  Aucun pointage trouvé
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}