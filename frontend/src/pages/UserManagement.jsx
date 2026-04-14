import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "../style/UserManagement.css";

function UserManagement() {
  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [editId, setEditId] = useState(null);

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
    if (!token) {
      window.location = "/";
      return;
    }
    fetchUsers();
  }, [fetchUsers, token]);

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "role" && value !== "agent") {
      setForm((prev) => ({
        ...prev,
        role: value,
        mat: ""
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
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

    try {
      const payload = {
        nom: form.nom,
        email: form.email,
        role: form.role,
        mat: form.role === "agent" ? form.mat : null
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
    } catch (err) {
      handleError(err);
    }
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
    } catch (err) {
      handleError(err);
    }
  };

  /* ================= EDIT ================= */
  const editUser = (u) => {
    setForm({
      nom: u.nom,
      email: u.email,
      role: u.role,
      mat: u.mat || ""
    });
    setEditId(u.id);
  };

  /* ================= RESET REQUEST CHECK ================= */
  const hasRequests = users.some((u) => Number(u.reset_request) === 1);

  return (
    <div className="container">

      <h2>👤 Gestion Utilisateurs</h2>

      {/* ALERT GLOBAL */}
      {hasRequests && (
        <div className="alert-reset">
          
        </div>
      )}

      {/* FORM */}
      <form onSubmit={handleSubmit} className="user-form">

        <input
          name="nom"
          placeholder="Nom"
          value={form.nom}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          required
        >
          <option value="">Choisir Role</option>
          <option value="admin">Admin</option>
          <option value="grh">GRH</option>
          <option value="agent">Agent</option>
          <option value="assistant_saisie">Assistant</option>
        </select>

        <input
          name="mat"
          placeholder="Matricule (Agent seulement)"
          value={form.mat}
          onChange={handleChange}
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
            <th>Nom</th>
            <th>Email</th>
            <th>Role</th>
            <th>Matricule</th>
            <th>Date</th>
            <th>Mot de passe oublié</th>
            <th>Actions</th>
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

              <td>
                {u.created_at
                  ? new Date(u.created_at).toLocaleDateString()
                  : "-"}
              </td>

              <td>
                {Number(u.reset_request) === 1 ? (
                  <span className="badge-danger">Le mot de passe est oublié</span>
                ) : (
                  <span className="badge-ok">-</span>
                )}
              </td>

              <td className="actions">

                <button onClick={() => editUser(u)}>Edit</button>

                <button onClick={() => deleteUser(u.id)}>
                  Delete
                </button>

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