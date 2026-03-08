import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "../style/UserManagement.css";

function VehiculesManagement() {

  const token = localStorage.getItem("token");

  const [vehicules, setVehicules] = useState([]);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    matricule_vehicule: "",
    modele: "",
    marque: "",
    status: "Disponible",
    date_mise_en_service: ""
  });

  /* ================= FETCH VEHICULES ================= */

  const fetchVehicules = async () => {
    try {

      const res = await axios.get(
        "http://localhost:5000/api/vehicules",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setVehicules(res.data || []);

    } catch (err) {
      toast.error("Erreur chargement véhicules");
    }
  };

  useEffect(() => {
    fetchVehicules();
  }, []);

  /* ================= HANDLE CHANGE ================= */

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      if (editId) {

        await axios.put(
          `http://localhost:5000/api/vehicules/${editId}`,
          form,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        toast.success("Véhicule modifié");

      } else {

        await axios.post(
          "http://localhost:5000/api/vehicules",
          form,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        toast.success("Véhicule ajouté");
      }

      setForm({
        matricule_vehicule: "",
        modele: "",
        marque: "",
        status: "Disponible",
        date_mise_en_service: ""
      });

      setEditId(null);
      fetchVehicules();

    } catch (err) {

      if (err.response?.data?.code === "ER_DUP_ENTRY") {
        toast.error("Matricule véhicule déjà existant");
      } else {
        toast.error("Erreur serveur");
      }

    }
  };

  /* ================= DELETE ================= */

  const deleteVehicule = async (id) => {

    if (!window.confirm("Supprimer ce véhicule ?")) return;

    try {

      await axios.delete(
        `http://localhost:5000/api/vehicules/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success("Véhicule supprimé");
      fetchVehicules();

    } catch (err) {
      toast.error("Erreur suppression");
    }
  };

  /* ================= EDIT ================= */

  const editVehicule = (v) => {

    setForm({
      matricule_vehicule: v.matricule_vehicule,
      modele: v.modele,
      marque: v.marque,
      status: v.status,
      date_mise_en_service: v.date_mise_en_service?.slice(0,10)
    });

    setEditId(v.id_vehicules);
  };

  return (

    <div className="container">

      <h2>🚗 Gestion des Véhicules</h2>

      {/* FORM */}

      <form onSubmit={handleSubmit} className="user-form">

        <input
          name="matricule_vehicule"
          placeholder="Matricule Véhicule"
          value={form.matricule_vehicule}
          onChange={handleChange}
          required
        />

        <input
          name="modele"
          placeholder="Modèle"
          value={form.modele}
          onChange={handleChange}
          required
        />

        <input
          name="marque"
          placeholder="Marque"
          value={form.marque}
          onChange={handleChange}
          required
        />

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
        >
          <option value="Disponible">Disponible</option>
          <option value="En mission">En mission</option>
          <option value="En maintenance">En maintenance</option>
        </select>

        <input
          type="date"
          name="date_mise_en_service"
          value={form.date_mise_en_service}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editId ? "Modifier" : "Ajouter"}
        </button>

      </form>

      <hr />

      {/* TABLE */}

      <table className="user-table">

        <thead>
          <tr>
            <th>Matricule</th>
            <th>Modèle</th>
            <th>Marque</th>
            <th>Status</th>
            <th>Date Service</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {vehicules.map((v) => (

            <tr key={v.id_vehicules}>

              <td>{v.matricule_vehicule}</td>
              <td>{v.modele}</td>
              <td>{v.marque}</td>
              <td>{v.status}</td>
              <td>
                {new Date(v.date_mise_en_service).toLocaleDateString()}
              </td>

              <td>

                <button onClick={() => editVehicule(v)}>
                  Edit
                </button>

                <button onClick={() => deleteVehicule(v.id_vehicules)}>
                  Delete
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}

export default VehiculesManagement;