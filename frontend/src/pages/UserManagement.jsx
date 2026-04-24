import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "../style/UserManagement.css";

function UserManagement() {
  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    nom: "",
    email: "",
    role: "",
    mat: ""
  });

  /* ================= FETCH USERS ================= */
  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data || []);
    } catch (err) {
      toast.error("Erreur chargement utilisateurs");
    }
  }, [token]);

  useEffect(() => {
    if (!token) { window.location = "/"; return; }
    fetchUsers();
  }, [fetchUsers, token]);

  /* ================= VALIDATION (synchrone) ================= */
  const validateAll = (data) => {
    const e = {};

    if (!data.nom.trim()) {
      e.nom = "Nom ne peut pas être vide";
    }

    if (!data.email.trim()) {
      e.email = "Email ne peut pas être vide";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      e.email = "Email invalide (ex: nom@domaine.com)";
    }

    if (!data.role) {
      e.role = "Veuillez choisir un rôle";
    }

    if (data.role === "agent") {
      if (!data.mat.trim()) {
        e.mat = "Matricule ne peut pas être vide";
      } else if (!/^\d{4}$/.test(data.mat.trim())) {
        e.mat = "Matricule doit être exactement 4 chiffres";
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ================= LIVE VALIDATION ================= */
  const validateField = (name, value, currentForm) => {
    const updated = { ...currentForm, [name]: value };
    const e = { ...errors };

    if (name === "nom") {
      e.nom = value.trim() ? "" : "Nom ne peut pas être vide";
    }

    if (name === "email") {
      if (!value.trim()) e.email = "Email ne peut pas être vide";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) e.email = "Email invalide (ex: nom@domaine.com)";
      else e.email = "";
    }

    if (name === "role") {
      e.role = value ? "" : "Veuillez choisir un rôle";
      if (value !== "agent") e.mat = "";
      else if (!updated.mat.trim()) e.mat = "Matricule ne peut pas être vide";
      else if (!/^\d{4}$/.test(updated.mat.trim())) e.mat = "Matricule doit être exactement 4 chiffres";
    }

    if (name === "mat" && currentForm.role === "agent") {
      if (!value.trim()) e.mat = "Matricule ne peut pas être vide";
      else if (!/^\d{4}$/.test(value.trim())) e.mat = "Matricule doit être exactement 4 chiffres";
      else e.mat = "";
    }

    setErrors(e);
  };

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;

    const updatedForm = name === "role" && value !== "agent"
      ? { ...form, role: value, mat: "" }
      : { ...form, [name]: value };

    setForm(updatedForm);
    validateField(name, value, form);
  };

  /* ================= HANDLE ERROR ================= */
  const handleError = (err) => {
    const msg =
      err.response?.data?.message ||
      err.response?.data?.sqlMessage ||
      "Erreur serveur";
    toast.error(msg);
  };

  /* ================= ADD / UPDATE ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateAll(form)) return;

    try {
      const payload = {
        nom: form.nom.trim(),
        email: form.email.trim(),
        role: form.role,
        mat: form.role === "agent" ? form.mat.trim() : null
      };

      if (editId) {
        await axios.put(
          `http://localhost:5000/api/users/${editId}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Utilisateur modifié");
      } else {
        await axios.post(
          "http://localhost:5000/api/users",
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Utilisateur ajouté");
      }

      setForm({ nom: "", email: "", role: "", mat: "" });
      setErrors({});
      setEditId(null);
      fetchUsers();
    } catch (err) {
      handleError(err);
    }
  };

  /* ================= DELETE ================= */
  const deleteUser = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await axios.delete(
        `http://localhost:5000/api/users/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Utilisateur supprimé");
      fetchUsers();
    } catch (err) { handleError(err); }
  };

  /* ================= RESET PASSWORD ================= */
  const resetPassword = async (id) => {
    if (!window.confirm("Réinitialiser mot de passe ?")) return;
    try {
      await axios.put(
        `http://localhost:5000/api/users/reset/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Mot de passe envoyé");
      fetchUsers();
    } catch (err) { handleError(err); }
  };

  /* ================= EDIT ================= */
  const editUser = (u) => {
    const data = { nom: u.nom, email: u.email, role: u.role, mat: u.mat || "" };
    setForm(data);
    setErrors({});
    setEditId(u.id);
  };

  const hasRequests = users.some((u) => Number(u.reset_request) === 1);

  const errStyle = { color: "red", fontSize: "12px", marginTop: "2px" };

  return (
    <div className="container">
      <h2>👤 Gestion Utilisateurs</h2>

      {hasRequests && <div className="alert-reset"></div>}

      {/* FORM */}
      <form onSubmit={handleSubmit} className="user-form" noValidate>

        <div>
          <input
            name="nom"
            placeholder="Nom"
            value={form.nom}
            onChange={handleChange}
          />
          {errors.nom && <p style={errStyle}>{errors.nom}</p>}
        </div>

        <div>
          <input
            name="email"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <p style={errStyle}>{errors.email}</p>}
        </div>

        <div>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="">Choisir Role</option>
            <option value="admin">Admin</option>
            <option value="grh">GRH</option>
            <option value="agent">Agent</option>
            <option value="assistant_saisie">Assistant</option>
          </select>
          {errors.role && <p style={errStyle}>{errors.role}</p>}
        </div>

        <div>
          <input
            name="mat"
            placeholder="Matricule (4 chiffres — Agent seulement)"
            value={form.mat}
            onChange={handleChange}
            disabled={form.role !== "agent"}
            maxLength={4}
          />
          {errors.mat && <p style={errStyle}>{errors.mat}</p>}
        </div>

        <button type="submit">
          {editId ? "Modifier" : "Ajouter"}
        </button>

        {editId && (
          <button
            type="button"
            onClick={() => {
              setForm({ nom: "", email: "", role: "", mat: "" });
              setErrors({});
              setEditId(null);
            }}
          >
            Annuler
          </button>
        )}
      </form>

      <hr />

      {/* TABLE */}
      <table className="user-table">
        <thead>
          <tr>
            <th>Nom</th><th>Email</th><th>Role</th>
            <th>Matricule</th><th>Date</th>
            <th>Mot de passe oublié</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {[...users]
            .sort((a, b) => Number(b.reset_request) - Number(a.reset_request))
            .map((u) => (
              <tr key={u.id} className={u.reset_request ? "row-alert" : ""}>
                <td>{u.nom}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.mat || "-"}</td>
                <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : "-"}</td>
                <td>
                  {Number(u.reset_request) === 1
                    ? <span className="badge-danger">Le mot de passe est oublié</span>
                    : <span className="badge-ok">-</span>}
                </td>
                <td className="actions">
                  <button onClick={() => editUser(u)}>Edit</button>
                  <button onClick={() => deleteUser(u.id)}>Delete</button>
                  <button
                    onClick={() => resetPassword(u.id)}
                    disabled={Number(u.reset_request) !== 1}
                  >
                    Reset
                  </button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserManagement;