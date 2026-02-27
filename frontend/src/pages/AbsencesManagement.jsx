import { useEffect, useState } from "react";
import axios from "axios";

import AbsenceForm from "../components/AbsenceForm";
import AbsencesList from "../components/AbsencesList";



export default function AbsencesManagement() {

  const [agents, setAgents] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);

  // ===== Fetch Agents =====
  const fetchAgents = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/admin/agents",
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    setAgents(res.data);
  };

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
    fetchAgents();
    fetchAbsences();
  }, []);

  return (
    <div className="dashboard-content">
      <h1>Gestion Absences</h1>

      <AbsenceForm
        agents={agents}
        fetchAbsences={fetchAbsences}
      />

      <AbsencesList
        absences={absences}
        loading={loading}
        fetchAbsences={fetchAbsences}
      />
    </div>
  );
}