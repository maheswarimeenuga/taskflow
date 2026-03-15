// src/pages/Signup.jsx - COMPLETE FIXED VERSION
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "../context/AuthContext";
import heroImage from "./assets/hero-image.jpg";
import "./styles.css";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    // Test backend connection
    const testBackend = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/health`);
        if (res.ok) {
          console.log('✅ Backend connection verified for signup');
        }
      } catch (err) {
        console.log('⚠️ Backend might be slow');
      }
    };
    
    testBackend();
    
    const storedUser = localStorage.getItem("taskflow_user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user && user.email) {
          navigate("/dashboard");
        }
      } catch (err) {
        console.error("Error parsing stored user:", err);
      }
    }
  }, [navigate]);

  useEffect(() => {
    // Calculate password strength
    if (formData.password) {
      let strength = 0;
      if (formData.password.length >= 8) strength += 1;
      if (/[A-Z]/.test(formData.password)) strength += 1;
      if (/[0-9]/.test(formData.password)) strength += 1;
      if (/[^A-Za-z0-9]/.test(formData.password)) strength += 1;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [formData.password]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      setMessage({ type: "error", text: "Please fill in all required fields" });
      return false;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setMessage({ type: "error", text: "Please enter a valid email address" });
      return false;
    }
    
    if (formData.password.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters" });
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match" });
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setMessage(null);

    try {
      console.log("📤 Sending signup request...");
      
      const res = await fetch(`${BACKEND}/api/auth/signup`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ 
          name: formData.name,
          email: formData.email,
          password: formData.password 
        }),
      });
      
      const data = await res.json();
      console.log("📥 Signup response:", data);

      if (!res.ok) {
        setMessage({ 
          type: "error", 
          text: data.message || `Signup failed (Status: ${res.status})` 
        });
        setLoading(false);
        return;
      }

      // Successful signup
      const userData = {
        id: data._id || data.id,
        name: data.name,
        email: data.email,
        token: data.token
      };

      login(userData);
      localStorage.setItem("taskflow_user", JSON.stringify(userData));
      localStorage.setItem("token", data.token);
      
      setMessage({ 
        type: "success", 
        text: "Account created successfully! Redirecting..." 
      });
      
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (err) {
      console.error("Signup error:", err);
      setMessage({ 
        type: "error", 
        text: `Network error: ${err.message}. Creating local account...` 
      });
      
      // Fallback: Create local account
      const userData = {
        id: `local_${Date.now()}`,
        name: formData.name,
        email: formData.email,
        token: `local_token_${Date.now()}`,
        isLocal: true
      };

      login(userData);
      localStorage.setItem("taskflow_user", JSON.stringify(userData));
      localStorage.setItem('taskflow_signup_date', new Date().toISOString());
      
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setMessage(null);

    try {
      console.log("✅ Google signup token received");
      
      // Create timeout for Google auth
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      
      try {
        const res = await fetch(`${BACKEND}/api/auth/google`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify({ 
            tokenId: credentialResponse.credential 
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (res.ok) {
          const data = await res.json();
          console.log("✅ Backend Google signup response:", data);

          const userData = {
            id: data._id || data.id,
            name: data.name,
            email: data.email,
            picture: data.picture || '',
            token: data.token,
            isGoogleUser: true
          };

          login(userData);
          localStorage.setItem("taskflow_user", JSON.stringify(userData));
          localStorage.setItem("token", data.token);
          
          setMessage({ 
            type: "success", 
            text: "Google signup successful! Redirecting..." 
          });
          
          setTimeout(() => {
            navigate("/dashboard");
          }, 1000);
          return;
        }
      } catch (fetchError) {
        if (fetchError.name === 'AbortError') {
          console.log("⏰ Google auth timeout");
        } else {
          console.error("❌ Google auth fetch error:", fetchError);
        }
      }

      // Fallback: Create local user from Google data
      console.log("🔄 Using Google token directly (backend failed)");
      const decoded = jwtDecode(credentialResponse.credential);
      const userData = {
        id: decoded.sub || `google_${Date.now()}`,
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture || '',
        isGoogleUser: true
      };

      login(userData);
      localStorage.setItem("taskflow_user", JSON.stringify(userData));
      localStorage.setItem('taskflow_signup_date', new Date().toISOString());
      
      setMessage({ 
        type: "info", 
        text: "Google signup successful (local mode)" 
      });
      
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);

    } catch (err) {
      console.error("❌ Google signup error:", err);
      setMessage({ 
        type: "error", 
        text: "Google signup failed. Please try email/password." 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    console.error("Google signup error");
    setMessage({ 
      type: "error", 
      text: "Google signup failed. Please try again or use email/password." 
    });
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength === 0) return "#e5e7eb";
    if (passwordStrength === 1) return "#ef4444";
    if (passwordStrength === 2) return "#f59e0b";
    if (passwordStrength === 3) return "#3b82f6";
    return "#10b981";
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength === 0) return "Enter a password";
    if (passwordStrength === 1) return "Weak";
    if (passwordStrength === 2) return "Fair";
    if (passwordStrength === 3) return "Good";
    return "Strong";
  };

  return (
    <div className="auth-page">
      <div className="hero-side">
        <img 
          src={heroImage} 
          alt="TaskFlow Dashboard Preview" 
          className="auth-hero-image" 
        />
        <div className="hero-overlay">
          <h3>Start Your Journey!</h3>
          <p>Join thousands of users who have transformed their productivity with TaskFlow.</p>
        </div>
      </div>

      <div className="form-side">
        <div className="form-container">
          <div className="logo-header">
            <h1 className="site-logo">TaskFlow</h1>
            <p className="logo-subtitle">Create your free account</p>
          </div>
          
          <h2>Sign Up</h2>
          <p className="form-subtitle">
            Get started with your free account today
          </p>

          {message && (
            <div className={`form-message ${message.type}`}>
              <div className="message-content">
                {message.type === "error" && "⚠️ "}
                {message.type === "success" && "✅ "}
                {message.type === "info" && "ℹ️ "}
                {message.text}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="signup-form">
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Full Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
                className="form-input"
                autoComplete="name"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                className="form-input"
                autoComplete="email"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                className="form-input"
                autoComplete="new-password"
              />
              {formData.password && (
                <div className="password-strength">
                  <div className="strength-meter">
                    <div 
                      className="strength-bar"
                      style={{
                        width: `${passwordStrength * 25}%`,
                        backgroundColor: getPasswordStrengthColor()
                      }}
                    ></div>
                  </div>
                  <span className="strength-text" style={{ color: getPasswordStrengthColor() }}>
                    {getPasswordStrengthText()}
                  </span>
                </div>
              )}
              <div className="form-hint">
                Minimum 6 characters
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password *
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={loading}
                className="form-input"
                autoComplete="new-password"
              />
              {formData.confirmPassword && formData.password === formData.confirmPassword && (
                <div className="form-hint success">
                  ✅ Passwords match
                </div>
              )}
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <div className="form-hint error">
                  ❌ Passwords don't match
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`button-primary ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="divider">
            <span className="divider-text">Or sign up with</span>
          </div>

          <div className="google-login-container">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              size="large"
              width="100%"
              theme="filled_blue"
              shape="rectangular"
              logo_alignment="left"
              text="signup_with"
              locale="en_US"
              ux_mode="popup"
            />
          </div>

          <div className="auth-footer">
            <p className="redirect">
              Already have an account?{" "}
              <Link to="/login" className="auth-link">
                Sign in here
              </Link>
            </p>
            
            <p className="terms-notice">
              By creating an account, you agree to our{" "}
              <a href="/terms" className="auth-link">Terms of Service</a> and{" "}
              <a href="/privacy" className="auth-link">Privacy Policy</a>.
            </p>
            
            <div className="debug-info">
              <p style={{ fontSize: "12px", color: "#666", marginTop: "1rem" }}>
                Backend: {BACKEND}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;