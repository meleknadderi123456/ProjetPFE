import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify"; 
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/Login";
import AdminDashboard from "./pages/UserManagement";
import GRHDashboard from "./pages/GRHDashboard";
import AgentDashboard from "./pages/AgentDashboard";

import UserManagement from "./pages/UserManagement";
import AgentsManagement from "./pages/AgentsManagement";
import AbsencesManagement from "./pages/AbsencesManagement";
import ReclamationManagement from "./pages/ReclamationManagement"; 
import VehiculesManagement from "./pages/VehiculesManagement";
import CongesManagement from "./pages/CongesManagement";
import PlanningManagement from "./pages/PlanningManagement";
import LignesManagement from "./pages/LignesManagement";
import PointageManagement from "./pages/PointageManagement";
import AssistantDashboard from "./pages/AssistantDashboard";
import ForgetPassword from "./pages/ForgetPassword";

function App() {
  return (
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

        
        <Route path="/dashboard" element={<GRHDashboard />} />

        <Route path="/agent" element={<AgentDashboard />} />

        <Route path="/users-management" element={<UserManagement />} />

        <Route path="/agents-management" element={<AgentsManagement />} />

        <Route path="/absences-management" element={<AbsencesManagement />} />

        <Route path="/reclamation-management" element={<ReclamationManagement />} />

        <Route path="/vehicules-management" element={<VehiculesManagement />} />

        <Route path="/conges-management" element={<CongesManagement />} />

        <Route path="/planning-management" element={<PlanningManagement />} />

        <Route path="/lignes-management" element={<LignesManagement />} />

        <Route path="/pointage-management" element={<PointageManagement />} />

        <Route path="/assistant" element={<AssistantDashboard />} />

        <Route path="/forgot-password" element={<ForgetPassword />} />

      </Routes>

    </BrowserRouter>
  );
}

export default App;