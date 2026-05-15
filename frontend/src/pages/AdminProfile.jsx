/* ============================================================
   AdminProfile.jsx — Page profil de l'administrateur
   BUG CORRIGÉ : suppression du state loading qui bloquait
   l'affichage du formulaire au premier render
   ============================================================ */

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { FaUserCircle, FaSave, FaLock, FaEnvelope, FaUser } from "react-icons/fa";
import "../style/adminProfile.css";

export default function AdminProfile() {
  const token = localStorage.getItem("token");

  /* State du formulaire — initialisé directement vide */
  const [form, setForm] = useState({
    nom: "", email: "", oldPassword: "", newPassword: ""
  });
  const [errors,  setErrors]  = useState({});
  const [success, setSuccess] = useState("");
  const [errMsg,  setErrMsg]  = useState("");

  /* Chargement du profil depuis l'API */
  const fetchProfile = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      /* Remplir uniquement nom et email — laisser les mots de passe vides */
      setForm(prev => ({
        ...prev,
        nom  : res.data.nom   || "",
        email: res.data.email || ""
      }));
    } catch (err) {
      setErrMsg("Impossible de charger le profil.");
      console.error("fetchProfile error:", err);
    }
  }, [token]);

  useEffect(() => {
    if (!token) { window.location.href = "/"; return; }
    fetchProfile();
  }, [fetchProfile, token]);

  /* Validation du formulaire */
  const validate = () => {
    const e = {};
    if (!form.nom.trim())   e.nom   = "Le nom est obligatoire.";
    if (!form.email.trim()) e.email = "L'email est obligatoire.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Email invalide.";
    if (form.newPassword && !form.oldPassword)
      e.oldPassword = "Entrez l'ancien mot de passe pour le modifier.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* Soumission du formulaire */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(""); setErrMsg("");
    if (!validate()) return;
    try {
      await axios.put("http://localhost:5000/api/admin/profile", {
        nom        : form.nom.trim(),
        email      : form.email.trim(),
        oldPassword: form.oldPassword || undefined,
        newPassword: form.newPassword || undefined
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSuccess("Profil mis à jour avec succès !");
      setForm(prev => ({ ...prev, oldPassword: "", newPassword: "" }));
      setErrors({});
    } catch (err) {
      setErrMsg(err.response?.data?.message || "Erreur lors de la mise à jour.");
    }
  };

  return (
    <div className="profile-wrapper">

      {/* En-tête */}
      <div className="profile-header">
        <FaUserCircle className="profile-avatar-icon"/>
        <div>
          <h2 className="profile-title">Mon Profil</h2>
          <p className="profile-subtitle">Modifier vos informations personnelles</p>
        </div>
      </div>

      {/* Messages */}
      {errMsg  && <div className="profile-alert-error">{errMsg}</div>}
      {success && <div className="profile-alert-success">{success}</div>}

      <form onSubmit={handleSubmit} noValidate>

        {/* Nom */}
        <div className="profile-field">
          <label className="profile-label">
            <FaUser className="profile-label-icon"/> Nom
          </label>
          <input
            value={form.nom}
            className={`profile-input${errors.nom ? " profile-input-error" : ""}`}
            placeholder="Votre nom"
            onChange={(e) => { setForm({...form, nom: e.target.value}); if(errors.nom) setErrors({...errors, nom:""}); }}
          />
          {errors.nom && <p className="profile-err">{errors.nom}</p>}
        </div>

        {/* Email */}
        <div className="profile-field">
          <label className="profile-label">
            <FaEnvelope className="profile-label-icon"/> Email
          </label>
          <input
            type="email"
            value={form.email}
            className={`profile-input${errors.email ? " profile-input-error" : ""}`}
            placeholder="votre@email.com"
            onChange={(e) => { setForm({...form, email: e.target.value}); if(errors.email) setErrors({...errors, email:""}); }}
          />
          {errors.email && <p className="profile-err">{errors.email}</p>}
        </div>

        {/* Séparateur mot de passe */}
        <div className="profile-divider">
          <FaLock className="profile-divider-icon"/>
          <span>Modifier le mot de passe (optionnel)</span>
        </div>

        {/* Ancien mot de passe */}
        <div className="profile-field">
          <label className="profile-label">Ancien mot de passe</label>
          <input
            type="password"
            value={form.oldPassword}
            className={`profile-input${errors.oldPassword ? " profile-input-error" : ""}`}
            placeholder="Laisser vide si inchangé"
            onChange={(e) => { setForm({...form, oldPassword: e.target.value}); if(errors.oldPassword) setErrors({...errors, oldPassword:""}); }}
          />
          {errors.oldPassword && <p className="profile-err">{errors.oldPassword}</p>}
        </div>

        {/* Nouveau mot de passe */}
        <div className="profile-field">
          <label className="profile-label">Nouveau mot de passe</label>
          <input
            type="password"
            value={form.newPassword}
            className="profile-input"
            placeholder="Minimum 6 caractères"
            onChange={(e) => setForm({...form, newPassword: e.target.value})}
          />
        </div>

        {/* Bouton */}
        <button type="submit" className="profile-btn">
          <FaSave/> Enregistrer les modifications
        </button>

      </form>
    </div>
  );
}
