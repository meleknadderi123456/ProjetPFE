import axios from "axios";

export default function AbsencesList({ absences, loading, fetchAbsences }) {
  const updateStatut = async (id, statut) => {
    await axios.put(
      `http://localhost:5000/api/admin/absences/${id}`,
      { statut },
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    fetchAbsences();
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <table className="absences-table">
      <thead>
        <tr>
          <th>Nom</th>
          <th>Prénom</th>
          <th>Matricule</th>
          <th>Date Début</th>
          <th>Date Fin</th>
          <th>Type</th>
          <th>Fichier</th>
          <th>Statut</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
  {absences && absences.length > 0
    ? absences.map((a) => (
        <tr key={a.id_absence}>
          <td>{a.nom}</td>
          <td>{a.prenom}</td>
          <td>{a.matricule}</td>
          <td>{new Date(a.date_debut).toLocaleDateString("fr-FR")}</td>
          <td>{new Date(a.date_fin).toLocaleDateString("fr-FR")}</td>
          <td>{a.type}</td>
          <td>
            {a.file_path && (
              <a
                href={`http://localhost:5000/${a.file_path}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Voir fichier
              </a>
            )}
          </td>
          <td
            style={{
              color:
                a.statut === "validée"
                  ? "green"
                  : a.statut === "refusée"
                  ? "red"
                  : "orange",
            }}
          >
            {a.statut}
          </td>
          <td>
            {a.statut === "en attente" && (
              <>
                <button onClick={() => updateStatut(a.id_absence, "validée")}>
                  Valider
                </button>
                <button
                  style={{ marginLeft: 10 }}
                  onClick={() => updateStatut(a.id_absence, "refusée")}
                >
                  Refuser
                </button>
              </>
            )}
          </td>
        </tr>
      ))
    : null}
</tbody>
    </table>
  );
}