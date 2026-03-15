import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import heroImage from "./assets/hero-image.jpg";
import "./auth.css";

const BACKEND = "http://localhost:5000";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (password !== confirm) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    if (password.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/auth/reset-password/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: data?.message || "Reset failed. Invalid or expired token." });
        setLoading(false);
        return;
      }

      setMessage({ type: "success", text: "Password reset successful! Redirecting to login..." });
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setMessage({ type: "error", text: "Network error — could not reach server." });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="hero-side">
        <img src={heroImage} alt="Hero" className="auth-hero-image" />
      </div>

      <div className="form-side">
        <div className="form-container">
          <h1 className="site-logo">TaskFlow</h1>
          <h2>Reset Password</h2>

          {message && <div className={`form-message ${message.type}`}>{message.text}</div>}

          <form onSubmit={handleSubmit}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New Password"
              required
            />
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm Password"
              required
            />

            <button type="submit" className="button-primary" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>

          <p className="redirect">
            Remember your password? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
