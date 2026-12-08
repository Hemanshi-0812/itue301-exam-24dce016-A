import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, role: requiredRole }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    const destinations = {
      agent: "/agent",
      admin: "/admin",
      customer: "/my-parcels"
    };
    return <Navigate to={destinations[role] || "/"} replace />;
  }

  return children;
};

export default ProtectedRoute;