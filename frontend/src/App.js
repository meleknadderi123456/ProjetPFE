import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify"; 
import "react-toastify/dist/ReactToastify.css";

import { useState, useEffect, createContext } from "react";
import axios from "axios";

import Login from "./pages/Login";
import AdminDashboard from "./pages/UserManagement";
import GRHDashboard from "./pages/GRHDashboard";
import AgentDashboard from "./pages/AgentDashboard";

import UserManagement from "./pages/UserManagement";
import AgentsManagement from "./pages/AgentsManagement";
import AbsencesManagement from "./pages/AbsencesManagement";
import ReclamationManagement from "./pages/ReclamationManagement"; 
import VehiculesManagement from "./pages/VehiculesManagement";

// ========================
// CONTEXT POUR NOTIFICATIONS
// ========================
export const NotificationsContext = createContext();

function App() {

  const [notificationsCount, setNotificationsCount] = useState(0);

  // ========================
  // FETCH NOTIFICATIONS POUR L'AGENT
  // ========================
  useEffect(()=>{
    const fetchNotifications = async () => {
      const agentId = localStorage.getItem("agentId");
      if(!agentId) return;

      try{
        const res = await axios.get(`http://localhost:5000/api/notifications/${agentId}`);
        if(Array.isArray(res.data)){
          setNotificationsCount(res.data.length);
        }
      }catch(err){
        console.log("Erreur fetch notifications:", err);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // toutes les 10s
    return ()=> clearInterval(interval);
  },[]);

  return (
    <NotificationsContext.Provider value={{ notificationsCount, setNotificationsCount }}>
      <BrowserRouter>
        <ToastContainer 
          position="top-right" 
          autoClose={3000} 
          hideProgressBar={false} 
          newestOnTop={false} 
          closeOnClick 
          rtl={false} 
          pauseOnFocusLoss 
          draggable 
          pauseOnHover 
          theme="colored"
        />

        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/grh" element={<GRHDashboard />} />
          <Route path="/agent" element={<AgentDashboard />} />
          <Route path="/users-management" element={<UserManagement />} />
          <Route path="/agents-management" element={<AgentsManagement />} />
          <Route path="/absences-management" element={<AbsencesManagement />} />
          <Route path="/reclamation-management" element={<ReclamationManagement />} /> 
          <Route path="/vehicules-management" element={<VehiculesManagement />} />
        </Routes>
      </BrowserRouter>
    </NotificationsContext.Provider>
  );
}

export default App;