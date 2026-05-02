import { useState } from "react";
import axios from "axios";
import "../style/login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  const validateEmailLive = (value) => {
    if (!value) {
      setErrors(prev => ({ ...prev, email: "Email ne peut pas être vide" }));
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setErrors(prev => ({ ...prev, email: "Email invalide (ex: nom@gmail.com)" }));
    } else {
      setErrors(prev => ({ ...prev, email: "" }));
    }
  };

  const validatePasswordLive = (value) => {
    if (!value) {
      setErrors(prev => ({ ...prev, password: "Mot de passe ne peut pas être vide" }));
    } else if (value.length < 6) {
      setErrors(prev => ({ ...prev, password: "Min 6 caractères" }));
    } else {
      setErrors(prev => ({ ...prev, password: "" }));
    }
  };

  const validateAll = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = "Email ne peut pas être vide";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Email invalide (ex: nom@gmail.com)";
    }

    if (!password) {
      newErrors.password = "Mot de passe ne peut pas être vide";
    } else if (password.length < 6) {
      newErrors.password = "Min 6 caractères";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    setError("");
    if (!validateAll()) return;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("mat_agent", res.data.mat);
      localStorage.setItem("agentId", res.data.agentId);

      if (res.data.role === "admin") window.location = "/admin-space/users";
      else if (res.data.role === "grh") window.location = "/grh";
      else if (res.data.role === "agent") window.location = "/agent";
      else if (res.data.role === "assistant_saisie") window.location = "/assistant";

    } catch (err) {
      setError(err.response?.data?.message || "Login échoué");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>System Login</h2>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            validateEmailLive(e.target.value);
          }}
        />
        {errors.email && <p style={{ color: "red", fontSize: "12px" }}>{errors.email}</p>}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            validatePasswordLive(e.target.value);
          }}
        />
        {errors.password && <p style={{ color: "red", fontSize: "12px" }}>{errors.password}</p>}

        {error && <p style={{ color: "red", fontSize: "12px", textAlign: "center" }}>{error}</p>}

        <button onClick={handleLogin}>Login</button>

        <p
          style={{ cursor: "pointer", color: "blue" }}
          onClick={() => window.location = "/forgot-password"}
        >
          Mot de passe oublié ?
        </p>
      </div>
    </div>
  );
}