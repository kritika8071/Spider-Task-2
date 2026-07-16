import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({
    username: "",
    fullName: "",
    email: "",
    password: "",
    crSecretCode: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signup(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">ClassRoom</div>
        <div className="auth-tagline">Create your account</div>
        {error && <div className="error-banner">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Full name</label>
            <input value={form.fullName} onChange={update("fullName")} required autoFocus />
          </div>
          <div className="form-field">
            <label>Username</label>
            <input value={form.username} onChange={update("username")} required />
          </div>
          <div className="form-field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={update("email")} required />
          </div>
          <div className="form-field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={update("password")} required />
          </div>
          <div className="form-field">
            <label>CR secret code (optional)</label>
            <input value={form.crSecretCode} onChange={update("crSecretCode")} />
          </div>
          <div className="auth-hint">
            Leave the secret code blank to sign up as a Student. Only the predefined
            CR username and correct secret code together grant CR access.
          </div>
          <button
            className="btn btn-primary"
            type="submit"
            disabled={submitting}
            style={{ width: "100%", justifyContent: "center" }}
          >
            {submitting ? "Creating account..." : "Sign up"}
          </button>
        </form>
        <div className="auth-toggle">
          <span>Already have an account?</span>
          <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
