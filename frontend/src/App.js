import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";

import AdminDashboard from "./pages/AdminDashboard";
import GRHDashboard from "./pages/GRHDashboard";
import AgentDashboard from "./pages/AgentDashboard";

import UserManagement from "./pages/UserManagement";
import GrhManagement from "./pages/GrhManagement";
import AgentsManagement from "./pages/AgentsManagement";
import AbsencesManagement from "./pages/AbsencesManagement";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/grh" element={<GRHDashboard />} />

        <Route path="/agent" element={<AgentDashboard />} />

        <Route path="/users-management" element={<UserManagement />} />
        <Route path="/grh-management" element={<GrhManagement />} />
        <Route path="/agents-management" element={<AgentsManagement />} />
        <Route path="/absences-management" element={<AbsencesManagement />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;