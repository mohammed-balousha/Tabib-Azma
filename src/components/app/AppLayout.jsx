import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "../../authExtra.css";
import logo from "../../assets/logo.png";

const LINKS = {
  patient: [["doctors", "Doctors"], ["appointments", "My appointments"], ["notifications", "Notifications"], ["profile", "Profile"]],
  doctor: [["schedule", "Schedule"], ["appointments", "Appointments"], ["slots", "My slots"], ["notifications", "Notifications"]],
  admin: [["pending", "Pending doctors"], ["users", "Users"]],
};

export default function AppLayout({ role }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="pg">
      <header className="glass nav">
        <Link to={`/${role}`} aria-label="Home"><img src={logo} alt="Tabib Azama" height="44" /></Link>
        <nav>
          {LINKS[role].map(([to, label]) => (
            <NavLink key={to} to={`/${role}/${to}`} className={({ isActive }) => (isActive ? "on" : undefined)}>{label}</NavLink>
          ))}
          {role !== "patient" && <button className="out" onClick={async () => { await logout(); navigate("/sign-in"); }}>Log out</button>}
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
