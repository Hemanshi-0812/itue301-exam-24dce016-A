import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };
  const homePath = {
    agent: "/agent",
    admin: "/admin",
    customer: "/book"
  }[role] || "/";

  return (
    <header className="navbar">
      <Link className="brand" to={token ? homePath : "/"}>
        <span className="brand-mark">S</span>
        <span>SwiftParcel</span>
      </Link>
      <nav className="nav-links" aria-label="Main navigation">
        {token && role === "customer" && <>
          <Link to="/book">Book a parcel</Link>
          <Link to="/my-parcels">My parcels</Link>
        </>}
        {token && role === "agent" && <Link to="/agent">Agent tools</Link>}
        {token && role === "admin" && <Link to="/admin">Admin tools</Link>}
      </nav>
      <div className="nav-account">
        {token ? (
          <>
            <span className="welcome-text">{customer?.name}</span>
            <button className="button button-outline" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link className="button button-outline" to="/">Login</Link>
        )}
      </div>
    </header>
  );
};

export default NavBar;
