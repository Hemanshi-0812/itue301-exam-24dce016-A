import { useState } from "react";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";

const AdminPanel = () => {
  const { token } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("agent");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const data = await apiFetch("/admin/users", {
        method: "POST",
        token,
        body: JSON.stringify({ name, email, password, phone, role })
      });
      setMessage(`Created ${data.role} account: ${data.email}`);
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setRole("agent");
    } catch (requestError) {
      setError(requestError.message || "Unable to create account.");
    }
  };

  return (
    <main className="form-page">
      <section className="form-container">
        <h1>Admin Panel</h1>
        <p>Create an agent or another administrator account.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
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
          <label>
            Phone (optional)
            <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <label>
            Role
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <button className="button" type="submit">Create account</button>
        </form>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
      </section>
    </main>
  );
};

export default AdminPanel;
