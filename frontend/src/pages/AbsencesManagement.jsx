import { useEffect, useState } from "react";
import axios from "axios";
import "../style/dashboard.css";

export default function AbsencesManagement() {
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAbsences = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/admin/absences", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });
        setAbsences(res.data);
        setLoading(false);
      } catch (err) {
        console.log(err);
        setLoading(false);
      }
    };

    fetchAbsences();
  }, []);

  return (
    <div className="dashboard-content">
      <h1>Gestion des Absences</h1>

      {loading ? (
        <p>Chargement...</p>
      ) : (
        <table className="absences-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Matricule</th>
              <th>Fonction</th>
              <th>Date Début</th>
              <th>Date Fin</th>
              <th>Type</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {absences.map((a) => (
              <tr key={a.id}>
                <td>{a.nom}</td>
                <td>{a.prenom}</td>
                <td>{a.matricule}</td>
                <td>{a.fonction}</td>
                <td>{a.date_debut}</td>
                <td>{a.date_fin}</td>
                <td>{a.type}</td>
                <td>{a.statut}</td>
                <td>
                  {/* Buttons pour Valider / Refuser */}
                  {a.statut === "en attente" && (
                    <>
                      <button
                        onClick={async () => {
                          await axios.put(
                            `http://localhost:5000/api/admin/absences/${a.id}/validate`,
                            {},
                            {
                              headers: {
                                Authorization: `Bearer ${localStorage.getItem("token")}`
                              }
                            }
                          );
                          setAbsences(
                            absences.map((abs) =>
                              abs.id === a.id ? { ...abs, statut: "validée" } : abs
                            )
                          );
                        }}
                      >
                        Valider
                      </button>
                      <button
                        onClick={async () => {
                          await axios.put(
                            `http://localhost:5000/api/admin/absences/${a.id}/reject`,
                            {},
                            {
                              headers: {
                                Authorization: `Bearer ${localStorage.getItem("token")}`
                              }
                            }
                          );
                          setAbsences(
                            absences.map((abs) =>
                              abs.id === a.id ? { ...abs, statut: "refusée" } : abs
                            )
                          );
                        }}
                      >
                        Refuser
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}