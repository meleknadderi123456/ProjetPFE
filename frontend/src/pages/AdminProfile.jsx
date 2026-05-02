import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminProfile(){

  const token = localStorage.getItem("token");

  
  const [form, setForm] = useState({
  nom: "",
  email: "",
  oldPassword: "",
  newPassword: ""
});

  useEffect(()=>{
    fetchProfile();
  },[]);

  const fetchProfile = async () => {
  const res = await axios.get(
    "http://localhost:5000/api/admin/profile",
    {
      headers: { Authorization: `Bearer ${token}` }
    }
  );

  setForm({
  nom: res.data.nom,
  email: res.data.email,
  oldPassword: "",
  newPassword: ""
});
  
};

  const handleSubmit = async (e) => {
    e.preventDefault();

    await axios.put(
  "http://localhost:5000/api/admin/profile",
  {
    nom: form.nom,
    email: form.email,
    oldPassword: form.oldPassword,
    newPassword: form.newPassword
  },
  {
    headers: { Authorization: `Bearer ${token}` }
  }
);

    alert("Profil updated");
  };

  return(
    <div style={{padding:"20px"}}>
      <h2>Mon Profil</h2>

      <form onSubmit={handleSubmit}>

        <input
  value={form.nom}
  onChange={(e) => setForm({ ...form, nom: e.target.value })}
  placeholder="Nom"
/>

<input
  value={form.email}
  onChange={(e) => setForm({ ...form, email: e.target.value })}
  placeholder="Email"
/>

<input
  type="password"
  value={form.oldPassword}
  onChange={(e) => setForm({ ...form, oldPassword: e.target.value })}
  placeholder="Ancien mot de passe"
/>

<input
  type="password"
  value={form.newPassword}
  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
  placeholder="Nouveau mot de passe"
/>

        <button>Modifier</button>
      </form>
    </div>
  );
}