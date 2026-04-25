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

  const [errors, setErrors] = useState({});

  const handleMatriculeChange = (value) => {
    // Chiffres uniquement, max 4
    const val = value.replace(/\D/g, "").slice(0, 4);

    const agentFound = agents.find((a) =>
      String(a?.matricule_agent || "")
        .toLowerCase()
        .includes(val.toLowerCase())
    );

    if (agentFound) {
      setFormData((prev) => ({
        ...prev,
        matricule: val,
        nomComplet: `${agentFound.nom} ${agentFound.prenom}`,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        matricule: val,
        nomComplet: "",
      }));
    }

    if (errors.matricule) setErrors((prev) => ({ ...prev, matricule: "" }));
  };

  // ================= VALIDATION =================
  const validate = () => {
    const newErrors = {};

    if (!formData.matricule) {
      newErrors.matricule = "Le matricule est obligatoire.";
    } else if (!/^\d{1,4}$/.test(formData.matricule)) {
      newErrors.matricule = "Le matricule doit contenir entre 1 et 4 chiffres.";
    }

    if (!formData.date_debut) {
      newErrors.date_debut = "La date de début est obligatoire.";
    }

    if (!formData.date_fin) {
      newErrors.date_fin = "La date de fin est obligatoire.";
    }

    if (formData.date_debut && formData.date_fin && formData.date_fin < formData.date_debut) {
      newErrors.date_fin = "La date de fin doit être après la date de début.";
    }

    if (!formData.type) {
      newErrors.type = "Le type d'absence est obligatoire.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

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
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="abs-form">

      <input
        placeholder="Matricule"
        value={formData.matricule}
        maxLength={4}
        style={{ border: errors.matricule ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => handleMatriculeChange(e.target.value)}
      />
      {errors.matricule && (
        <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>
          {errors.matricule}
        </p>
      )}

      <input placeholder="Nom Prénom" value={formData.nomComplet} readOnly />

      <input
        type="date"
        value={formData.date_debut}
        style={{ border: errors.date_debut ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => {
          setFormData({ ...formData, date_debut: e.target.value });
          if (errors.date_debut) setErrors({ ...errors, date_debut: "" });
          if (errors.date_fin) setErrors({ ...errors, date_fin: "" });
        }}
      />
      {errors.date_debut && (
        <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>
          {errors.date_debut}
        </p>
      )}

      <input
        type="date"
        value={formData.date_fin}
        style={{ border: errors.date_fin ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => {
          setFormData({ ...formData, date_fin: e.target.value });
          if (errors.date_fin) setErrors({ ...errors, date_fin: "" });
        }}
      />
      {errors.date_fin && (
        <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>
          {errors.date_fin}
        </p>
      )}

      <input
        placeholder="Type"
        value={formData.type}
        style={{ border: errors.type ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => {
          setFormData({ ...formData, type: e.target.value });
          if (errors.type) setErrors({ ...errors, type: "" });
        }}
      />
      {errors.type && (
        <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>
          {errors.type}
        </p>
      )}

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
