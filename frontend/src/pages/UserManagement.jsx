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

      if (!token) {
        window.location = "/";
        return;
      }

      const res = await axios.get(
        "http://localhost:5000/api/users",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setUsers(res.data || []);

    } catch (err) {
      toast.error("Erreur chargement utilisateurs");
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /* ================= HANDLE CHANGE ================= */

  const handleChange = (e) => {

    const { name, value } = e.target;

    
    if (name === "role" && value !== "agent") {
      setForm({
        ...form,
        role: value,
        mat: ""
      });
      return;
    }

    setForm({
      ...form,
      [name]: value
    });
  };

  /* ================= HANDLE ERROR ================= */

  const handleError = (err) => {

    const errorData = err.response?.data;

    let msg = "Erreur serveur";

    if (errorData?.message) msg = errorData.message;
    else if (errorData?.sqlMessage) msg = errorData.sqlMessage;
    else if (errorData?.code === "ER_DUP_ENTRY") msg = "Email déjà utilisé";
    else if (errorData?.code === "ER_NO_REFERENCED_ROW_2") msg = "Matricule invalide";

    toast.error(msg);
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      if (form.role === "agent" && !form.mat) {
        toast.error("Matricule obligatoire pour Agent");
        return;
      }

      const dataToSend = {
        nom: form.nom,
        email: form.email,
        role: form.role,
        mat: form.role === "agent" ? form.mat : null
      };

      if (editId) {

        await axios.put(
          `http://localhost:5000/api/users/${editId}`,
          dataToSend,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        toast.success("Utilisateur modifié");

      } else {

        await axios.post(
          "http://localhost:5000/api/users",
          dataToSend,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        toast.success("Utilisateur ajouté");
      }

      setForm({
        nom: "",
        email: "",
        role: "",
        mat: ""
      });

      setEditId(null);
      fetchUsers();

    } catch (err) {
      handleError(err);
    }
  };

  /* ================= DELETE ================= */

  const deleteUser = async (id) => {

    if (!window.confirm("Supprimer cet utilisateur ?"))
      return;

    try {

      await axios.delete(
        `http://localhost:5000/api/users/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success("Utilisateur supprimé");
      fetchUsers();

    } catch (err) {
      handleError(err);
    }
  };

  /* ================= RESET PASSWORD ================= */

  const resetPassword = async (id) => {

    if (!window.confirm("Reset password ?"))
      return;

    try {

      await axios.put(
        `http://localhost:5000/api/users/reset/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success("Nouveau mot de passe envoyé");

    } catch (err) {
      handleError(err);
    }
  };

  /* ================= EDIT ================= */

  const editUser = (user) => {

    setForm({
      nom: user.nom,
      email: user.email,
      role: user.role,
      mat: user.mat || ""
    });

    setEditId(user.id);
  };

  /* ================= UI ================= */

  return (
    <div className="container">

      <h2>👤 Gestion Utilisateurs</h2>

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
          <option value="assistant_saisie">Assistant de saisie</option> 
        </select>

        <input
          name="mat"
          placeholder="Matricule (si Agent)"
          value={form.mat}
          onChange={handleChange}
        />

        <button type="submit">
          {editId ? "Modifier" : "Ajouter"}
        </button>

      </form>

      <hr />

      <table className="user-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Role</th>
            <th>Mat</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.nom}</td>
              <td>{u.email}</td>

              {/* 👇 display role propre */}
              <td>
                {u.role === "assistant_saisie"
                  ? "Assistant de saisie"
                  : u.role}
              </td>

              <td>{u.mat || "-"}</td>

              <td>
                {u.created_at
                  ? new Date(u.created_at).toLocaleDateString()
                  : "-"}
              </td>

              <td>
                <button onClick={() => editUser(u)}>Edit</button>
                <button onClick={() => deleteUser(u.id)}>Delete</button>
                <button onClick={() => resetPassword(u.id)}>
                  Reset Password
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