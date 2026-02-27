import { useEffect, useState } from "react";
import axios from "axios";

export default function AgentsManagement() {

  const [agents, setAgents] = useState([]);

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    fonction: "",
    code_agence: ""
  });

  const [editId, setEditId] = useState(null);

  // =============================
  // Fetch Agents
  // =============================
  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {

      const res = await axios.get(
        "http://localhost:5000/api/admin/agents",
        {
          headers:{
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      setAgents(res.data);

    } catch (err) {
      console.log(err);
    }
  };

  // =============================
  // Submit (Add / Update)
  // =============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      if(editId){

        // 🔥 Update Agent
        await axios.put(
          `http://localhost:5000/api/admin/agents/${editId}`,
          formData,
          {
            headers:{
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

      } else {

        // ➕ Add Agent
        await axios.post(
          "http://localhost:5000/api/admin/agents",
          formData,
          {
            headers:{
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

      }

      // Reset form
      setFormData({
        nom:"",
        prenom:"",
        fonction:"",
        code_agence:""
      });

      setEditId(null);
      fetchAgents();

    } catch(err){
      console.log(err);
    }
  };

  // =============================
  // Delete Agent
  // =============================
  const deleteAgent = async (id) => {
    try {

      await axios.delete(
        `http://localhost:5000/api/admin/agents/${id}`,
        {
          headers:{
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      fetchAgents();

    } catch(err){
      console.log(err);
    }
  };

  // =============================
  // Edit Agent
  // =============================
  const handleEdit = (agent) => {
    setFormData({
      nom: agent.nom,
      prenom: agent.prenom,
      fonction: agent.fonction,
      code_agence: agent.code_agence
    });

    setEditId(agent.id_agent);
  };

  // =============================
  return (
    <div style={{ padding:"20px" }}>

      <h1>Gestion des Agents</h1>

      {/* FORM */}
      <form onSubmit={handleSubmit} style={{ marginBottom:"20px" }}>

        <input
          type="text"
          placeholder="Nom"
          value={formData.nom}
          onChange={(e)=>setFormData({...formData, nom:e.target.value})}
        />

        <input
          type="text"
          placeholder="Prenom"
          value={formData.prenom}
          onChange={(e)=>setFormData({...formData, prenom:e.target.value})}
        />

        <input
          type="text"
          placeholder="Fonction"
          value={formData.fonction}
          onChange={(e)=>setFormData({...formData, fonction:e.target.value})}
        />

        <input
          type="text"
          placeholder="Code Agence"
          value={formData.code_agence}
          onChange={(e)=>setFormData({...formData, code_agence:e.target.value})}
        />

        <button type="submit">
          {editId ? "Update Agent" : "Ajouter Agent"}
        </button>

      </form>

      {/* TABLE */}
      <table border="1" width="100%">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Prenom</th>
            <th>Fonction</th>
            <th>Agence</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {agents.map(agent=>(
            <tr key={agent.id_agent}>
              <td>{agent.id_agent}</td>
              <td>{agent.nom}</td>
              <td>{agent.prenom}</td>
              <td>{agent.fonction}</td>
              <td>{agent.code_agence}</td>
              <td>

                <button onClick={()=>handleEdit(agent)}>
                  Modifier
                </button>

                <button
                  style={{ marginLeft:"10px", color:"red" }}
                  onClick={()=>deleteAgent(agent.id_agent)}
                >
                  Supprimer
                </button>

              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}