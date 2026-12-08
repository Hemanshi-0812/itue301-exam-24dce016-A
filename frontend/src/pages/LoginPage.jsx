import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      if (isRegistering) {
        await apiFetch("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password })
        });
        setIsRegistering(false);
        setMessage("Account created. Please log in.");
        setPassword("");
        return;
      }

      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      login(data);
      navigate(data.customer.role === "agent" ? "/agent" : "/book");
    } catch (requestError) {
      setError(requestError.message || "Unable to complete the request.");
    }
  };

  return (
    <main className="form-page">
      <section className="form-container">
        <h1>{isRegistering ? "Create an account" : "SwiftParcel Login"}</h1>
        <form onSubmit={handleSubmit}>
          {isRegistering && (
            <label>
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="button" type="submit">{isRegistering ? "Register" : "Login"}</button>
        </form>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button
          className="text-button"
          type="button"
          onClick={() => {
            setIsRegistering((current) => !current);
            setMessage("");
            setError("");
          }}
        >
          {isRegistering ? "Back to login" : "Create an account"}
        </button>
      </section>
    </main>
  );
};

export default LoginPage;
