import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function ReclamationManagement() {

  const [reclamations,setReclamations] = useState([]);
  const [loading,setLoading] = useState(true);
  const [reply,setReply] = useState({});

  // ===========================
  // FETCH RECLAMATIONS
  // ===========================
  const fetchReclamations = async () => {
    try{
      const res = await axios.get(
        "http://localhost:5000/api/reclamations/admin/all",
        {
          headers:{
            Authorization:`Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      setReclamations(res.data);
      setLoading(false);

    }catch(err){
      console.log(err);
      toast.error("Erreur chargement");
    }
  };

  useEffect(()=>{
    fetchReclamations();
  },[]);

  // ===========================
  // SEND REPLY
  // ===========================
  const sendReply = async (id) => {

    if(!reply[id]){
      toast.warning("Ecrire une réponse");
      return;
    }

    try{

      // 1️⃣ Envoi de la réponse à la réclamation
      await axios.put(
        `http://localhost:5000/api/reclamations/reply/${id}`,
        { reponse: reply[id] },
        {
          headers:{
            Authorization:`Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      // 2️⃣ Créer une notification pour l'agent
      const rec = reclamations.find(r => r.id_reclamation === id);
      if(rec){
        await axios.post(
          `http://localhost:5000/api/notifications`,
          {
            agentId: rec.id_agent, // l'id de l'agent
            type: "Réponse Réclamation",
            message: `Votre réclamation a été traitée : "${reply[id]}"`
          },
          {
            headers:{
              Authorization:`Bearer ${localStorage.getItem("token")}`
            }
          }
        );
      }

      toast.success("Réponse envoyée ✅");

      setReply({
        ...reply,
        [id]:""
      });

      fetchReclamations();

    }catch(err){
      console.log(err);
      toast.error("Erreur réponse ❌");
    }

  };

  // ===========================
  // UI
  // ===========================
  return(

    <div className="dashboard-content">

      <h1>⚠ Gestion Réclamations</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (

        <table className="table">

          <thead>
            <tr>
              <th>Agent</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
              <th>Réponse</th>
            </tr>
          </thead>

          <tbody>

            {reclamations.map((rec)=>(
              <tr key={rec.id_reclamation}>

                <td>{rec.nom} {rec.prenom}</td>

                <td>{rec.message}</td>

                <td>
                  {new Date(rec.date).toLocaleDateString()}
                </td>

                <td>
                  <span
                    style={{
                      color: rec.status === "Traité" ? "green" : "orange"
                    }}
                  >
                    {rec.status}
                  </span>
                </td>

                <td>

                  {rec.status === "Traité" ? (

                    rec.reponse

                  ) : (

                    <div style={{display:"flex",gap:10}}>

                      <input
                        placeholder="Répondre..."
                        value={reply[rec.id_reclamation] || ""}
                        onChange={(e)=>setReply({
                          ...reply,
                          [rec.id_reclamation]:e.target.value
                        })}
                      />

                      <button onClick={()=>sendReply(rec.id_reclamation)}>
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