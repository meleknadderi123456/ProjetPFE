/* GRHLayout.jsx — Sidebar GRH avec react-icons */
import { useNavigate, useLocation } from "react-router-dom";
import {
  MdDashboard, MdPeople, MdEventBusy, MdDirectionsBus,
  MdReport, MdBeachAccess, MdAltRoute, MdSchedule,
  MdCalendarMonth, MdLogout
} from "react-icons/md";
import "../style/dashboard.css";

const menuItems = [
  { path: "/grh",                    label: "Dashboard",     Icon: MdDashboard    },
  { path: "/agents-management",      label: "Agents",        Icon: MdPeople       },
  { path: "/absences-management",    label: "Absences",      Icon: MdEventBusy    },
  { path: "/vehicules-management",   label: "Véhicules",     Icon: MdDirectionsBus},
  { path: "/reclamation-management", label: "Réclamations",  Icon: MdReport       },
  { path: "/conges-management",      label: "Congés",        Icon: MdBeachAccess  },
  { path: "/lignes-management",      label: "Lignes",        Icon: MdAltRoute     },
  { path: "/pointage-management",    label: "Pointage",      Icon: MdSchedule     },
  { path: "/planning-management",    label: "Planning",      Icon: MdCalendarMonth},
];

export default function GRHLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <h2>Espace GRH</h2>
        <ul>
          {menuItems.map(({ path, label, Icon }) => (
            <li key={path}
              className={location.pathname === path ? "active" : ""}
              onClick={() => navigate(path)}
              style={{ display:"flex", alignItems:"center", gap:10 }}>
              <Icon size={16}/> {label}
            </li>
          ))}
          <li onClick={() => { localStorage.removeItem("token"); navigate("/"); }}
            style={{ color:"#ef4444", marginTop:"20px", display:"flex", alignItems:"center", gap:10 }}>
            <MdLogout size={16}/> Déconnexion
          </li>
        </ul>
      </div>
      <div className="dashboard-content">{children}</div>
    </div>
  );
}
