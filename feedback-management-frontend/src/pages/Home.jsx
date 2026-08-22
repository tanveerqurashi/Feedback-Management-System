import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          Feedback<span>Hub</span>
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/login" className="login-btn">
            Login
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">

        <div className="hero-content">
          <p className="hero-tag">SMART FEEDBACK MANAGEMENT</p>

          <h1>
            Turn Feedback Into
            <span> Meaningful Insights</span>
          </h1>

          <p className="hero-description">
            A simple and powerful platform to collect feedback,
            understand user satisfaction, and make better decisions.
          </p>

          <div className="hero-buttons">
            <Link to="/login" className="primary-btn">
              Get Started →
            </Link>

            <a href="#features" className="secondary-btn">
              Explore Features
            </a>
          </div>
        </div>

        <div className="hero-card">

          <div className="card-header">
            <div>
              <p>Overall Satisfaction</p>
              <h2>4.6 / 5</h2>
            </div>

            <div className="rating">
              ★
            </div>
          </div>

          <div className="progress-item">
            <div>
              <span>Excellent</span>
              <span>82%</span>
            </div>

            <div className="progress">
              <div className="progress-fill excellent"></div>
            </div>
          </div>

          <div className="progress-item">
            <div>
              <span>Good</span>
              <span>12%</span>
            </div>

            <div className="progress">
              <div className="progress-fill good"></div>
            </div>
          </div>

          <div className="progress-item">
            <div>
              <span>Average</span>
              <span>6%</span>
            </div>

            <div className="progress">
              <div className="progress-fill average"></div>
            </div>
          </div>

        </div>

      </section>

      {/* Features */}
      <section id="features" className="features">

        <div className="section-heading">
          <p>FEATURES</p>
          <h2>Everything You Need to Manage Feedback</h2>
          <span>
            Collect responses, analyze results and generate useful reports
            from one centralized platform.
          </span>
        </div>

        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Easy Feedback Collection</h3>
            <p>
              Create customizable feedback forms with ratings,
              multiple-choice questions and comments.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Powerful Analytics</h3>
            <p>
              Understand feedback through statistics, charts and
              satisfaction metrics.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Anonymous Feedback</h3>
            <p>
              Allow users to submit honest feedback anonymously
              whenever required.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📄</div>
            <h3>Detailed Reports</h3>
            <p>
              Generate meaningful reports to support better
              organizational decisions.
            </p>
          </div>

        </div>

      </section>

      {/* About */}
      <section id="about" className="about">

        <div className="about-content">
          <p className="section-label">ABOUT THE SYSTEM</p>

          <h2>
            Feedback that helps organizations
            <span> improve.</span>
          </h2>

          <p>
            FeedbackHub provides a centralized platform for collecting
            and analyzing feedback from students, employees, customers
            and other users.
          </p>

          <p>
            Instead of relying on traditional paper-based feedback,
            administrators can create digital forms and monitor
            responses through an easy-to-use dashboard.
          </p>
        </div>

      </section>

      {/* CTA */}
      <section className="cta">

        <h2>Ready to start collecting feedback?</h2>

        <p>
          Create feedback forms and gain valuable insights from your users.
        </p>

        <Link to="/login" className="primary-btn">
          Get Started →
        </Link>

      </section>

      {/* Footer */}
      <footer>
        <div className="logo">
          Feedback<span>Hub</span>
        </div>

        <p>
          © 2026 FeedbackHub. Feedback made simple.
        </p>
      </footer>

    </div>
  );
}

export default Home;