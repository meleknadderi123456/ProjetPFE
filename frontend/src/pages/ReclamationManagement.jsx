import { useEffect, useState } from "react";
import axios from "axios";

export default function ReclamationManagement() {

  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState({});

  // ===== Fetch Reclamations =====
  const fetchReclamations = async () => {

    try {

      const res = await axios.get(
        "http://localhost:5000/api/reclamations/admin/all",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setReclamations(res.data);
      setLoading(false);

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchReclamations();
  }, []);

  // ===== Send Reply =====
  const sendReply = async (id) => {

    try {

      await axios.put(
        `http://localhost:5000/api/reclamations/reply/${id}`,
        { reponse: reply[id] },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      fetchReclamations();

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="dashboard-content">

      <h1>Gestion Réclamations</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (

        <table className="table">

          <thead>
            <tr>
              <th>Agent</th>
              <th>Réclamation</th>
              <th>Date</th>
              <th>Status</th>
              <th>Réponse GRH</th>
            </tr>
          </thead>

          <tbody>

            {reclamations.map((rec) => (

              <tr key={rec.id_reclamation}>

                <td>
                  {rec.nom} {rec.prenom}
                </td>

                <td>{rec.message}</td>

                <td>
                  {new Date(rec.date).toLocaleDateString()}
                </td>

                <td>{rec.status}</td>

                <td>

                  {rec.status === "Traité" ? (

                    rec.reponse

                  ) : (

                    <div style={{display:"flex",gap:"10px"}}>

                      <input
                        type="text"
                        placeholder="Répondre..."
                        value={reply[rec.id_reclamation] || ""}
                        onChange={(e)=>
                          setReply({
                            ...reply,
                            [rec.id_reclamation]: e.target.value
                          })
                        }
                      />

                      <button
                        onClick={() => sendReply(rec.id_reclamation)}
                      >
                        Envoyer
                      </button>

                    </div>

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