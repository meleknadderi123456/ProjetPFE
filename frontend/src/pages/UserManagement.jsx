import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "../style/UserManagement.css";

function UserManagement() {

  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    nom: "",
    email: "",
    password: "",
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
      console.log(err);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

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
          `http://localhost:5000/api/users/${editId}`,
          form,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
      } else {
        await axios.post(
          "http://localhost:5000/api/users",
          form,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
      }

      setForm({
        nom: "",
        email: "",
        password: "",
        role: "",
        mat: ""
      });
      setEditId(null);
      fetchUsers();

    } catch (err) {
      console.log(err);
    }
  };

  /* ================= DELETE ================= */
  const deleteUser = async (id) => {
    if (!window.confirm("Delete user ?")) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/users/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      fetchUsers();

    } catch (err) {
      console.log(err);
    }
  };

  /* ================= EDIT ================= */
  const editUser = (user) => {
    setForm({
      nom: user.nom,
      email: user.email,
      password: "",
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

        <div className="password-box">

          <input
            name="password"
            placeholder="Password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={handleChange}
            required={!editId}
          />

          <button type="button"
            onClick={() => setShowPassword(!showPassword)}>
            👁
          </button>

        </div>

        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          required
        >
          <option value="">Role</option>
          <option value="admin">Admin</option>
          <option value="grh">GRH</option>
          <option value="agent">Agent</option>
        </select>

        <input
          name="mat"
          placeholder="Matricule Agent"
          value={form.mat}
          onChange={handleChange}
        />

        <button type="submit">
          {editId ? "Modifier" : "Ajouter"}
        </button>

      </form>

      <hr />

      {/* TABLE USERS */}
      <table className="user-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Role</th>
            <th>Mat</th>
            <th>Date Creation</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.nom}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.mat}</td>
              <td>
                {u.created_at ?
                  new Date(u.created_at).toLocaleDateString()
                  : "-"
                }
              </td>
              <td>
                <button onClick={() => editUser(u)}>Edit</button>
                <button onClick={() => deleteUser(u.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}

export default UserManagement;