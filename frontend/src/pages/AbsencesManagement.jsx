import { useEffect, useState } from "react";
import axios from "axios";


import AbsencesList from "../components/AbsencesList";



export default function AbsencesManagement() {

  
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);


  // ===== Fetch Absences =====
  const fetchAbsences = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/admin/absences",
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    setAbsences(res.data);
    setLoading(false);
  };

  useEffect(() => {
    
    fetchAbsences();
  }, []);

  return (
    <div className="dashboard-content">
      <h1>Gestion Absences</h1>



      <AbsencesList
        absences={absences}
        loading={loading}
        fetchAbsences={fetchAbsences}
      />
    </div>
  );
}