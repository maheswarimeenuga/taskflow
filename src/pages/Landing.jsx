import { Link } from "react-router-dom";
import { CheckCircle, Calendar, Target, ArrowRight, Sparkles, Users, TrendingUp, Shield, Zap, BarChart } from "lucide-react";
import heroImage from "./assets/hero-image.jpg";
import "./styles.css";

const Landing = () => {
  const features = [
    {
      icon: CheckCircle,
      title: "Smart Task Management",
      description: "Create, organize, and track tasks with intelligent prioritization and deadline management.",
      color: "#4f46e5"
    },
    {
      icon: Calendar,
      title: "Timeline Planning",
      description: "Visualize project timelines and dependencies with our intuitive calendar view.",
      color: "#3b82f6"
    },
    {
      icon: Target,
      title: "Goal Tracking",
      description: "Set objectives, monitor progress, and celebrate achievements with detailed analytics.",
      color: "#10b981"
    },
    {
      icon: Sparkles,
      title: "AI-Powered Insights",
      description: "Get smart suggestions to optimize your workflow and boost productivity.",
      color: "#8b5cf6"
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Share tasks, assign responsibilities, and collaborate seamlessly with your team.",
      color: "#f59e0b"
    },
    {
      icon: BarChart,
      title: "Progress Analytics",
      description: "Track your performance with detailed reports and visual progress charts.",
      color: "#ef4444"
    }
  ];

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="nav">
        <div className="nav-container">
          <div className="logo-container">
            <div className="logo-icon">🚀</div>
            <div className="logo">TaskFlow</div>
          </div>
          <div className="nav-links">
            <Link to="/login">
              <button className="button-outline">
                Sign In
              </button>
            </Link>
            <Link to="/signup">
              <button className="button-primary">
                Get Started
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-icon">⚡</span>
            <span className="badge-text">No credit card required</span>
          </div>
          <h1>
            Streamline Your Work,{" "}
            <span className="highlight">Achieve More</span>
          </h1>
          <p className="hero-subtitle">
            TaskFlow is the all-in-one productivity platform that helps teams and individuals organize work, 
            track progress, and achieve goals faster. Free forever for personal use.
          </p>
          <div className="hero-buttons">
            <Link to="/signup">
              <button className="button-hero">
                Get Started <ArrowRight className="arrow-icon" />
              </button>
            </Link>
            <Link to="/login">
              <button className="button-outline">
                View Dashboard
              </button>
            </Link>
          </div>
          <div className="hero-trust">
            <div className="trust-item">
              <Shield size={20} />
              <span>Secure & Private</span>
            </div>
            <div className="trust-item">
              <Zap size={20} />
              <span>Lightning Fast</span>
            </div>
            <div className="trust-item">
              <CheckCircle size={20} />
              <span>No Setup Required</span>
            </div>
          </div>
        </div>
        <div className="hero-image-container">
          <img src={heroImage} alt="Dashboard interface showing task management" className="hero-image" />
          <div className="hero-image-overlay"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <div className="section-badge">
            Features
          </div>
          <h2>Everything You Need to Succeed</h2>
          <p className="section-subtitle">
            Powerful features designed to streamline your workflow and maximize efficiency
          </p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div 
                className="feature-icon-container"
                style={{ backgroundColor: `${feature.color}15` }}
              >
                <feature.icon 
                  className="feature-icon" 
                  style={{ color: feature.color }} 
                />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <div className="cta-content">
            <h2>Ready to Transform Your Productivity?</h2>
            <p>
              Join professionals who use TaskFlow to revolutionize their workflow.
              Start free today — upgrade anytime.
            </p>
            <div className="cta-buttons">
              <Link to="/signup">
                <button className="button-hero">
                  Get Started Free <ArrowRight size={20} />
                </button>
              </Link>
              <Link to="/login">
                <button className="button-outline-light">
                  Sign In
                </button>
              </Link>
            </div>
            <div className="cta-note">
              <Shield size={16} />
              <span>Your data is always secure. No credit card required.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="logo-container">
              <div className="logo-icon">🚀</div>
              <div className="logo">TaskFlow</div>
            </div>
            <p className="footer-tagline">Productivity made simple, success made inevitable.</p>
          </div>
          <div className="footer-links">
            <div className="link-group">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#demo">Demo</a>
            </div>
            <div className="link-group">
              <h4>Company</h4>
              <a href="#about">About</a>
              <a href="#blog">Blog</a>
              <a href="#careers">Careers</a>
            </div>
            <div className="link-group">
              <h4>Support</h4>
              <a href="#help">Help Center</a>
              <a href="#contact">Contact</a>
              <a href="#privacy">Privacy Policy</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 TaskFlow. All rights reserved.</p>
          <div className="social-links">
            <a href="#twitter">Twitter</a>
            <a href="#linkedin">LinkedIn</a>
            <a href="#github">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;