import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/Login";
import AdminSpace from "./pages/AdminSpace";
import UserManagement from "./pages/UserManagement";
import AdminProfile from "./pages/AdminProfile";
import GRHDashboard from "./pages/GRHDashboard";
import AgentDashboard from "./pages/AgentDashboard";
import AssistantDashboard from "./pages/AssistantDashboard";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./components/ProtectedRoute";

import AbsencesManagement from "./pages/AbsencesManagement";
import AgentsManagement from "./pages/AgentsManagement";
import CongesManagement from "./pages/CongesManagement";
import LignesManagement from "./pages/LignesManagement";
import PlanningManagement from "./pages/PlanningManagement";
import PointageManagement from "./pages/PointageManagement";
import ReclamationManagement from "./pages/ReclamationManagement";
import VehiculesManagemement from "./pages/VehiculesManagement";
import ForgetPassword from "./pages/ForgetPassword";

function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* ADMIN */}
        <Route path="/admin-space" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminSpace />
          </ProtectedRoute>
        }>
          <Route index element={<UserManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>

        {/* GRH */}
        <Route path="/grh" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <GRHDashboard />
          </ProtectedRoute>
        }/>
        <Route path="/agents-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <AgentsManagement />
          </ProtectedRoute>
        }/>
        <Route path="/absences-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <AbsencesManagement />
          </ProtectedRoute>
        }/>
        <Route path="/conges-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <CongesManagement />
          </ProtectedRoute>
        }/>
        <Route path="/lignes-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <LignesManagement />
          </ProtectedRoute>
        }/>
        <Route path="/planning-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <PlanningManagement />
          </ProtectedRoute>
        }/>
        <Route path="/pointage-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <PointageManagement />
          </ProtectedRoute>
        }/>
        <Route path="/reclamation-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <ReclamationManagement />
          </ProtectedRoute>
        }/>
        <Route path="/vehicules-management" element={
          <ProtectedRoute allowedRoles={["grh"]}>
            <VehiculesManagemement />
          </ProtectedRoute>
        }/>

        {/* AGENT */}
        <Route path="/agent" element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentDashboard />
          </ProtectedRoute>
        }/>

        {/* ASSISTANT */}
        <Route path="/assistant" element={
          <ProtectedRoute allowedRoles={["assistant_saisie"]}>
            <AssistantDashboard />
          </ProtectedRoute>
        }/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;