import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "../style/UserManagement.css";

function VehiculesManagement() {

  const token = localStorage.getItem("token");

  const [vehicules, setVehicules] = useState([]);

  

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

  


  return (

    <div className="container">

      <h2>🚗 Les Véhicules</h2>


      {/* TABLE */}

      <table className="user-table">

        <thead>
          <tr>
            <th>Matricule</th>
            <th>Modèle</th>
            <th>Marque</th>
            <th>Status</th>
            <th>Date Service</th>
            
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

              

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}

export default VehiculesManagement;