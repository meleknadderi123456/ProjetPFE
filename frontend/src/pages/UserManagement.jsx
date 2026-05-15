/* UserManagement.jsx — Admin : CRUD utilisateurs avec prénom + unicité email/matricule */
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FaUserPlus, FaEdit, FaTrash, FaKey, FaUserCircle,
         FaExclamationTriangle, FaCheckCircle } from "react-icons/fa";
import "../style/UserManagement.css";

function UserManagement() {
  const token = localStorage.getItem("token");
  const [users,  setUsers]  = useState([]);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    nom: "", prenom: "", email: "", role: "", mat: ""
  });

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data || []);
    } catch { toast.error("Erreur chargement utilisateurs"); }
  }, [token]);

  useEffect(() => {
    if (!token) { window.location = "/"; return; }
    fetchUsers();
  }, [fetchUsers, token]);

  const validateAll = (data) => {
    const e = {};
    if (!data.nom.trim())    e.nom    = "Nom obligatoire";
    if (!data.prenom.trim()) e.prenom = "Prénom obligatoire";
    if (!data.email.trim())  e.email  = "Email obligatoire";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "Email invalide";
    if (!data.role)          e.role   = "Veuillez choisir un rôle";
    if (data.role === "agent") {
      if (!data.mat.trim())              e.mat = "Matricule obligatoire";
      else if (!/^\d{4}$/.test(data.mat.trim())) e.mat = "Matricule doit être 4 chiffres";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = name === "role" && value !== "agent"
      ? { ...form, role: value, mat: "" }
      : { ...form, [name]: value };
    setForm(updatedForm);
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll(form)) return;
    try {
      const payload = {
        nom   : form.nom.trim(),
        prenom: form.prenom.trim(),
        email : form.email.trim(),
        role  : form.role,
        mat   : form.role === "agent" ? form.mat.trim() : null
      };
      if (editId) {
        await axios.put(`http://localhost:5000/api/users/${editId}`, payload,
          { headers: { Authorization: `Bearer ${token}` } });
        toast.success("Utilisateur modifié");
      } else {
        await axios.post("http://localhost:5000/api/users", payload,
          { headers: { Authorization: `Bearer ${token}` } });
        toast.success("Utilisateur ajouté");
      }
      setForm({ nom: "", prenom: "", email: "", role: "", mat: "" });
      setErrors({});
      setEditId(null);
      fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur serveur";
      toast.error(msg);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/users/${id}`,
        { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Utilisateur supprimé");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur suppression");
    }
  };

  const resetPassword = async (id) => {
    if (!window.confirm("Réinitialiser mot de passe ?")) return;
    try {
      await axios.put(`http://localhost:5000/api/users/reset/${id}`, {},
        { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Mot de passe réinitialisé");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur réinitialisation");
    }
  };

  const editUser = (u) => {
    setForm({ nom: u.nom || "", prenom: u.prenom || "", email: u.email, role: u.role, mat: u.mat || "" });
    setErrors({});
    setEditId(u.id);
  };

  const hasRequests = users.some((u) => Number(u.reset_request) === 1);
  const errStyle = { color: "#dc2626", fontSize: "12px", marginTop: "3px" };

  const roleBadge = (role) => {
    const styles = {
      admin:            { background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" },
      grh:              { background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe" },
      agent:            { background: "#f0fdf4", color: "#16a34a", border: "1px solid #bbf7d0" },
      assistant_saisie: { background: "#fff7ed", color: "#f97316", border: "1px solid #fed7aa" },
    };
    return { ...(styles[role] || { background: "#f4f4f5", color: "#52525b" }),
      padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 };
  };

  return (
    <div className="container">
      <h2 style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <FaUserCircle style={{ color: "#f97316" }}/> Gestion Utilisateurs
      </h2>

      {hasRequests && (
        <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 8,
          padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center",
          gap: 10, color: "#f97316", fontSize: 13, fontWeight: 500 }}>
          <FaExclamationTriangle/>
          Des utilisateurs ont demandé une réinitialisation de mot de passe.
        </div>
      )}

      {/* FORMULAIRE */}
      <form onSubmit={handleSubmit} className="user-form" noValidate>
        <div>
          <input name="nom" placeholder="Nom" value={form.nom} onChange={handleChange}/>
          {errors.nom && <p style={errStyle}>{errors.nom}</p>}
        </div>
        <div>
          <input name="prenom" placeholder="Prénom" value={form.prenom} onChange={handleChange}/>
          {errors.prenom && <p style={errStyle}>{errors.prenom}</p>}
        </div>
        <div>
          <input name="email" placeholder="Email" type="email" value={form.email} onChange={handleChange}/>
          {errors.email && <p style={errStyle}>{errors.email}</p>}
        </div>
        <div>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="">Choisir un rôle</option>
            <option value="admin">Admin</option>
            <option value="grh">GRH</option>
            <option value="agent">Agent</option>
            <option value="assistant_saisie">Assistant</option>
          </select>
          {errors.role && <p style={errStyle}>{errors.role}</p>}
        </div>
        <div>
          <input name="mat" placeholder="Matricule (4 chiffres — Agent seulement)"
            value={form.mat} onChange={handleChange}
            disabled={form.role !== "agent"} maxLength={4}/>
          {errors.mat && <p style={errStyle}>{errors.mat}</p>}
        </div>
        <button type="submit" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {editId ? <><FaEdit/> Modifier</> : <><FaUserPlus/> Ajouter</>}
        </button>
        {editId && (
          <button type="button" onClick={() => {
            setForm({ nom: "", prenom: "", email: "", role: "", mat: "" });
            setErrors({}); setEditId(null);
          }}>Annuler</button>
        )}
      </form>

      <hr/>

      {/* TABLE */}
      <table className="user-table">
        <thead>
          <tr>
            <th>Nom</th><th>Prénom</th><th>Email</th><th>Rôle</th>
            <th>Matricule</th><th>Date création</th><th>Mdp oublié</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {[...users]
            .sort((a, b) => Number(b.reset_request) - Number(a.reset_request))
            .map((u) => (
              <tr key={u.id} className={u.reset_request ? "row-alert" : ""}>
                <td>{u.nom}</td>
                <td>{u.prenom || "—"}</td>
                <td>{u.email}</td>
                <td><span style={roleBadge(u.role)}>{u.role}</span></td>
                <td>{u.mat || "—"}</td>
                <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}</td>
                <td>
                  {Number(u.reset_request) === 1
                    ? <span className="badge-danger" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <FaExclamationTriangle/> Oublié
                      </span>
                    : <span className="badge-ok" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <FaCheckCircle/> OK
                      </span>
                  }
                </td>
                <td className="actions">
                  <button onClick={() => editUser(u)} title="Modifier"><FaEdit/></button>
                  <button onClick={() => deleteUser(u.id)} title="Supprimer"><FaTrash/></button>
                  <button onClick={() => resetPassword(u.id)}
                    disabled={Number(u.reset_request) !== 1} title="Réinitialiser mot de passe">
                    <FaKey/>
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
