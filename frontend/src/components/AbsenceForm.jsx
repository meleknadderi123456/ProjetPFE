import { useState } from "react";
import axios from "axios";

export default function AbsenceForm({ agents, fetchAbsences }) {
  const [formData, setFormData] = useState({
    matricule: "",
    nomComplet: "",
    date_debut: "",
    date_fin: "",
    type: "",
    justification: "",
    file: null,
  });

  const handleMatriculeChange = (value) => {
    const agentFound = agents.find((a) =>
  String(a?.matricule_agent || "")
    .toLowerCase()
    .includes(value.toLowerCase())
);

    if (agentFound) {
      setFormData((prev) => ({
        ...prev,
        matricule: value,
        nomComplet: `${agentFound.nom} ${agentFound.prenom}`,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        matricule: value,
        nomComplet: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = new FormData();
    form.append("mat", formData.matricule);
    form.append("date_debut", formData.date_debut);
    form.append("date_fin", formData.date_fin);
    form.append("type", formData.type);
    form.append("statut", "en attente");
    form.append("justification", formData.justification);
    if (formData.file) form.append("file", formData.file);

    await axios.post("http://localhost:5000/api/admin/absences", form, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "multipart/form-data",
      },
    });

    fetchAbsences();

    setFormData({
      matricule: "",
      nomComplet: "",
      date_debut: "",
      date_fin: "",
      type: "",
      justification: "",
      file: null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="abs-form">
      <input
        placeholder="Matricule"
        value={formData.matricule}
        onChange={(e) => handleMatriculeChange(e.target.value)}
      />

      <input placeholder="Nom Prénom" value={formData.nomComplet} readOnly />

      <input
        type="date"
        value={formData.date_debut}
        onChange={(e) =>
          setFormData({ ...formData, date_debut: e.target.value })
        }
      />

      <input
        type="date"
        value={formData.date_fin}
        onChange={(e) => setFormData({ ...formData, date_fin: e.target.value })}
      />

      <input
        placeholder="Type"
        value={formData.type}
        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
      />

      <textarea
        placeholder="Justification"
        value={formData.justification}
        onChange={(e) =>
          setFormData({ ...formData, justification: e.target.value })
        }
      />

      <input
        type="file"
        onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
      />

      <button>Ajouter</button>
    </form>
  );
}