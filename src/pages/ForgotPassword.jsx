import { useState } from "react";
import { Link } from "react-router-dom";
import heroImage from "./assets/hero-image.jpg";
import "./auth.css";

const BACKEND = "http://localhost:5000";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const errMsg = data?.message || `Request failed (status ${res.status})`;
        setMessage({ type: "error", text: errMsg });
      } else {
        setMessage({ type: "success", text: data.message || "Email sent if account exists" });
      }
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
          <h2>Forgot Password</h2>

          {message && <div className={`form-message ${message.type}`}>{message.text}</div>}

          <form onSubmit={handleSubmit}>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Enter your email"
              required
            />

            <button type="submit" className="button-primary" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="redirect">
            Remembered your password? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
