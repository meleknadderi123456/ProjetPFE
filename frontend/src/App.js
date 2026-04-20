import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/Login";
import AdminSpace from "./pages/AdminSpace";
import UserManagement from "./pages/UserManagement";
import AdminProfile from "./pages/AdminProfile";

function App() {
  return (
    <BrowserRouter>

      <ToastContainer />

      <Routes>

        {/* LOGIN */}
        <Route path="/" element={<Login />} />

        {/* ADMIN SPACE (LAYOUT) */}
        <Route path="/admin-space" element={<AdminSpace />}>

          {/* default page */}
          <Route index element={<UserManagement />} />

          <Route path="users" element={<UserManagement />} />
          <Route path="profile" element={<AdminProfile />} />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}

export default App;